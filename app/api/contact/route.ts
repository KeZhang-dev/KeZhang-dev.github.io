import { contact } from "@/data/contact";
import { normalizeContact, validateContact } from "@/lib/contactValidation";
import { rateLimit } from "@/lib/rateLimit";

/**
 * POST /api/contact: validates a portfolio message and emails it to the site owner through the
 * Resend HTTP API. All secrets stay in server-side environment variables:
 *
 *   RESEND_API_KEY      required  (Resend API key)
 *   CONTACT_TO_EMAIL    optional  (defaults to the address in data/contact.ts)
 *   CONTACT_FROM_EMAIL  optional  (defaults to Resend's shared onboarding sender)
 *   RESEND_API_URL      optional  (override, used only for local testing against a mock)
 */

const MAX_BODY_BYTES = 16 * 1024;
const PER_IP_LIMIT = { count: 5, windowMs: 10 * 60_000 };
const GLOBAL_LIMIT = { count: 60, windowMs: 60 * 60_000 };
/** A human cannot fill in and submit the form faster than this. */
const MIN_FILL_MS = 800;
const SEND_TIMEOUT_MS = 10_000;

const json = (body: Record<string, unknown>, status: number, headers?: HeadersInit) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

/** Bots get the same "sent" response as people, so they learn nothing about why they were dropped. */
const silentSuccess = () => json({ ok: true }, 200);

function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

/** Browsers always send Origin on cross-site POSTs; reject any that does not match this host. */
function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true; // non-browser client: covered by validation + rate limiting
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Strip anything that could break a header/subject line. */
const oneLine = (value: string) =>
  Array.from(value, (ch) => (ch.charCodeAt(0) < 32 || ch.charCodeAt(0) === 127 ? " " : ch))
    .join("")
    .replace(/ +/g, " ")
    .trim();

function formatTimestamp(date: Date) {
  const nz = new Intl.DateTimeFormat("en-NZ", {
    timeZone: "Pacific/Auckland",
    dateStyle: "medium",
    timeStyle: "medium",
    hourCycle: "h23",
  }).format(date);
  return `${nz} (Pacific/Auckland) | ${date.toISOString()}`;
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ ok: false }, 403);
  if (!(request.headers.get("content-type") ?? "").toLowerCase().startsWith("application/json")) {
    return json({ ok: false }, 415);
  }

  const ip = clientIp(request);
  const perIp = rateLimit(`ip:${ip}`, PER_IP_LIMIT.count, PER_IP_LIMIT.windowMs);
  const overall = rateLimit("global", GLOBAL_LIMIT.count, GLOBAL_LIMIT.windowMs);
  if (!perIp.ok || !overall.ok) {
    return json({ ok: false }, 429, { "Retry-After": String(Math.max(perIp.retryAfter, overall.retryAfter)) });
  }

  let payload: Record<string, unknown>;
  try {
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

  const data = normalizeContact(payload);
  const errors = validateContact(data);
  if (Object.keys(errors).length > 0) return json({ ok: false, errors }, 400);

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("[contact] RESEND_API_KEY is not configured");
    return json({ ok: false }, 500);
  }

  const to = process.env.CONTACT_TO_EMAIL || contact.email;
  const from = process.env.CONTACT_FROM_EMAIL || "Portfolio Contact <onboarding@resend.dev>";
  const apiUrl = process.env.RESEND_API_URL || "https://api.resend.com/emails";

  const text = [
    "New Portfolio Message",
    "",
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Company: ${data.company || "-"}`,
    `Received: ${formatTimestamp(new Date())}`,
    "",
    "Message:",
    data.message,
    "",
  ].join("\n");

  try {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: data.email,
        subject: `[Portfolio] New message from ${oneLine(data.name)}`,
        text,
      }),
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
    });
    if (!response.ok) {
      // Provider details stay in the server log; the visitor only ever sees a generic failure.
      console.error("[contact] email provider rejected the request", response.status, await response.text());
      return json({ ok: false }, 502);
    }
  } catch (error) {
    console.error("[contact] email send failed", error);
    return json({ ok: false }, 502);
  }

  return json({ ok: true }, 200);
}
