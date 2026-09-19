import type { ContactErrors, ContactInput } from "@/lib/contactValidation";

/** Browser-side client for POST /api/contact (see app/api/contact/route.ts). */

const REQUEST_TIMEOUT_MS = 15_000;

/** Anti-bot signals sent alongside the visitor's fields. The server checks both. */
export interface SubmissionSignals {
  /** Value of the hidden honeypot input. Humans never see it, so it must be empty. */
  honeypot: string;
  /** Milliseconds the form has been open. Bots submit instantly. */
  elapsedMs: number;
}

/**
 * What the UI needs to know, with no transport details:
 * - `sent`: the message was accepted for delivery
 * - `invalid`: the server rejected specific fields (defence in depth; client checks run first)
 * - `failed`: anything else (network, timeout, rate limit, provider or config error). Deliberately
 *   one bucket so no backend detail ever reaches the visitor.
 */
export type SendResult =
  | { outcome: "sent" }
  | { outcome: "invalid"; errors: ContactErrors }
  | { outcome: "failed" };

export async function sendContactMessage(
  input: ContactInput,
  signals: SubmissionSignals,
): Promise<SendResult> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...input, website: signals.honeypot, elapsedMs: signals.elapsedMs }),
      signal: controller.signal,
    });
    if (response.ok) return { outcome: "sent" };

    if (response.status === 400) {
      const body = (await response.json().catch(() => null)) as { errors?: ContactErrors } | null;
      if (body?.errors) return { outcome: "invalid", errors: body.errors };
    }
    return { outcome: "failed" };
  } catch {
    return { outcome: "failed" };
  } finally {
    window.clearTimeout(timeout);
  }
}
