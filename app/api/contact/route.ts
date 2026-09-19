import { normalizeContact, validateContact } from "@/lib/contactValidation";
import { EmailConfigError, sendContactEmail } from "@/lib/server/contactEmail";
import { rateLimit } from "@/lib/server/rateLimit";
import { clientIp, isSameOrigin } from "@/lib/server/requestGuards";

/**
 * POST /api/contact: the endpoint behind the MESSAGE form. It emails the visitor's message to the
 * site owner (see lib/server/contactEmail.ts for the required environment variables).
 *
 * Because it delivers to a personal inbox, requests pass several gates before any mail is sent:
 * same-origin check -> JSON content type -> rate limit -> body size -> bot traps -> validation.
 * Responses never include provider details; failures are a bare `{ ok: false }` with a status code.
 */

const MAX_BODY_BYTES = 16 * 1024;
const PER_IP_LIMIT = { count: 5, windowMs: 10 * 60_000 };
const OVERALL_LIMIT = { count: 60, windowMs: 60 * 60_000 };
/** A human cannot fill in and submit the form faster than this. */
const MIN_FILL_MS = 800;

const json = (body: Record<string, unknown>, status: number, headers?: HeadersInit) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

/** Bots get the same "sent" response as people, so they learn nothing about why they were dropped. */
const silentSuccess = () => json({ ok: true }, 200);

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ ok: false }, 403);
  if (!(request.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) {
    return json({ ok: false }, 415);
  }

  // Every attempt counts (even invalid ones), which also throttles validation probing.
  const perIp = rateLimit(`ip:${clientIp(request)}`, PER_IP_LIMIT.count, PER_IP_LIMIT.windowMs);
  const overall = rateLimit("overall", OVERALL_LIMIT.count, OVERALL_LIMIT.windowMs);
  if (!perIp.ok || !overall.ok) {
    return json({ ok: false }, 429, {
      "Retry-After": String(Math.max(perIp.retryAfter, overall.retryAfter)),
    });
  }

  let payload: Record<string, unknown>;
  try {
    // Read as text so the size cap applies before any parsing work.
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) return json({ ok: false }, 413);
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) throw new Error();
    payload = parsed as Record<string, unknown>;
  } catch {
    return json({ ok: false }, 400);
  }

  // Bot traps: the hidden "website" field must stay empty, and the form must have been open a moment.
  if (typeof payload.website === "string" && payload.website.trim() !== "") return silentSuccess();
  const elapsed = typeof payload.elapsedMs === "number" ? payload.elapsedMs : Number.NaN;
  if (!Number.isFinite(elapsed) || elapsed < MIN_FILL_MS) return silentSuccess();

  // The client validates too, but it is never trusted: re-run the same rules here.
  const data = normalizeContact(payload);
  const errors = validateContact(data);
  if (Object.keys(errors).length > 0) return json({ ok: false, errors }, 400);

  try {
    await sendContactEmail(data);
  } catch (error) {
    // Details go to the server log only; the visitor sees a generic failure.
    console.error("[contact]", error);
    return json({ ok: false }, error instanceof EmailConfigError ? 500 : 502);
  }
  return json({ ok: true }, 200);
}
