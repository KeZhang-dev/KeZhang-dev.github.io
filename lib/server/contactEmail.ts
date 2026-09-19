import { contact } from "@/data/contact";
import type { ContactInput } from "@/lib/contactValidation";

/**
 * Composing and delivering the portfolio-message email through the Resend HTTP API (plain `fetch`,
 * no SDK). Server-only: it reads secrets from environment variables and must never be imported by
 * client components.
 *
 * SECURITY: the API key is read only here, on the server, from `process.env.RESEND_API_KEY`. It is
 * never hardcoded, never sent to the browser, and scrubbed from anything that gets logged.
 *
 * Environment variables:
 *   RESEND_API_KEY      required  Resend API key
 *   CONTACT_TO_EMAIL    optional  recipient (defaults to the public address in data/contact.ts)
 *   CONTACT_FROM_EMAIL  optional  sender; must be on a domain verified in Resend. The default is
 *                                 Resend's shared test sender, which only delivers to the account owner.
 *   RESEND_API_URL      optional  API endpoint override, used to point tests at a local mock
 */

const DEFAULT_API_URL = "https://api.resend.com/emails";
const DEFAULT_FROM = "Portfolio Contact <onboarding@resend.dev>";
const SEND_TIMEOUT_MS = 10_000;

/** Thrown when the server is not configured to send mail (missing API key). */
export class EmailConfigError extends Error {}

/** Thrown when the provider is unreachable, times out or rejects the message. */
export class EmailDeliveryError extends Error {}

export interface ComposedEmail {
  subject: string;
  text: string;
}

/** Remove every occurrence of a secret from text that may be logged. */
function redact(text: string, secret: string): string {
  return secret ? text.split(secret).join("[redacted]") : text;
}

/** Replace control characters with spaces so user input can never break a header/subject line. */
function toSingleLine(value: string): string {
  return Array.from(value, (ch) => (ch.charCodeAt(0) < 32 || ch.charCodeAt(0) === 127 ? " " : ch))
    .join("")
    .replace(/ +/g, " ")
    .trim();
}

/** Human-friendly Auckland time plus the unambiguous UTC instant. */
function formatTimestamp(date: Date): string {
  const auckland = new Intl.DateTimeFormat("en-NZ", {
    timeZone: "Pacific/Auckland",
    dateStyle: "medium",
    timeStyle: "medium",
    hourCycle: "h23",
  }).format(date);
  return `${auckland} (Pacific/Auckland) | ${date.toISOString()}`;
}

/**
 * Build the notification email. Plain text only: visitor input is never interpreted as HTML, which
 * rules out markup injection into the owner's mail client.
 */
export function composeContactEmail(data: ContactInput, receivedAt = new Date()): ComposedEmail {
  return {
    subject: `[Portfolio] New message from ${toSingleLine(data.name)}`,
    text: [
      "New Portfolio Message",
      "",
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Company: ${data.company || "-"}`,
      `Received: ${formatTimestamp(receivedAt)}`,
      "",
      "Message:",
      data.message,
      "",
    ].join("\n"),
  };
}

/**
 * Send the message to the site owner. The visitor's address is set as Reply-To so replying goes
 * straight to them. Provider responses are logged server-side only.
 *
 * @throws EmailConfigError if RESEND_API_KEY is missing
 * @throws EmailDeliveryError if the provider fails or times out
 */
export async function sendContactEmail(data: ContactInput): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new EmailConfigError("RESEND_API_KEY is not configured");

  const { subject, text } = composeContactEmail(data);

  try {
    const response = await fetch(process.env.RESEND_API_URL || DEFAULT_API_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || DEFAULT_FROM,
        to: [process.env.CONTACT_TO_EMAIL || contact.email],
        reply_to: data.email,
        subject,
        text,
      }),
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
    });
    if (!response.ok) {
      // The response body is logged for debugging, so scrub the key in case a provider echoes it.
      throw new EmailDeliveryError(
        redact(`provider responded ${response.status}: ${await response.text()}`, apiKey),
      );
    }
  } catch (error) {
    if (error instanceof EmailDeliveryError) throw error;
    // Only a redacted message is kept: the original error object is never logged or rethrown.
    throw new EmailDeliveryError(redact(error instanceof Error ? error.message : "send failed", apiKey));
  }
}
