import { contact } from "@/data/contact";
import type { ContactInput } from "@/lib/contactValidation";

/**
 * Delivery for the MESSAGE form. The site is static (GitHub Pages), so there is no backend:
 * - with `contact.web3formsKey` set, the message is posted to Web3Forms, which emails the owner
 * - without it, the visitor's own email app opens with the message filled in
 */

const ENDPOINT = "https://api.web3forms.com/submit";
const REQUEST_TIMEOUT_MS = 15_000;
/** A human cannot fill in and submit the form faster than this. */
const MIN_FILL_MS = 800;

/** Anti-bot signals collected by the form. */
export interface SubmissionSignals {
  /** Value of the hidden honeypot input. Humans never see it, so it must be empty. */
  honeypot: string;
  /** Milliseconds the form has been open. Bots submit instantly. */
  elapsedMs: number;
}

/**
 * - `sent`: the message was accepted for delivery
 * - `handoff`: the visitor's email app was asked to open; they still have to press send there
 * - `failed`: anything else (network, timeout, quota, provider error)
 */
export type SendResult = { outcome: "sent" } | { outcome: "handoff" } | { outcome: "failed" };

function mailtoUrl(input: ContactInput): string {
  const subject = `[Portfolio] New message from ${input.name}`;
  const body = [
    `Name: ${input.name}`,
    `Email: ${input.email}`,
    `Company: ${input.company || "-"}`,
    "",
    input.message,
  ].join("\r\n");
  return `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export async function sendContactMessage(
  input: ContactInput,
  signals: SubmissionSignals,
): Promise<SendResult> {
  // Bots get the same "sent" result as people, so they learn nothing about why they were dropped.
  if (signals.honeypot.trim() !== "" || signals.elapsedMs < MIN_FILL_MS) return { outcome: "sent" };

  if (!contact.web3formsKey) {
    window.location.href = mailtoUrl(input);
    return { outcome: "handoff" };
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: contact.web3formsKey,
        subject: `[Portfolio] New message from ${input.name}`,
        name: input.name,
        email: input.email,
        company: input.company || "-",
        message: input.message,
      }),
      signal: controller.signal,
    });
    const body = (await response.json().catch(() => null)) as { success?: boolean } | null;
    return { outcome: response.ok && body?.success ? "sent" : "failed" };
  } catch {
    return { outcome: "failed" };
  } finally {
    window.clearTimeout(timeout);
  }
}
