/** Small request-inspection helpers for API routes. Server-only (Route Handlers). */

/**
 * Best-effort client IP for rate limiting. On Vercel `x-forwarded-for` is set by the platform (its
 * first entry is the real client); elsewhere it can be spoofed, which is one reason the limiter is
 * only a best-effort defence.
 */
export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

/**
 * Basic CSRF/abuse guard: a browser always sends `Origin` on cross-site POSTs, so a request whose
 * Origin is a different host is rejected. Requests with no Origin (curl, server-to-server) pass
 * here and are covered by validation and rate limiting instead.
 */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
