/**
 * Small in-memory sliding-window limiter. On serverless hosting each warm instance keeps its own
 * counters, so this is best-effort abuse protection (it stops floods and casual scripts) rather
 * than a hard global quota. For a strict quota, back it with a shared store (e.g. Upstash Redis).
 */
const hits = new Map<string, number[]>();
let lastSweep = 0;

/**
 * Record one hit for `key` and report whether it is within `limit` hits per `windowMs`.
 * Returns `retryAfter` (seconds until the oldest hit expires) when blocked. `now` is injectable for tests.
 */
export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()) {
  // Drop keys with no recent hits at most once per window, so the map cannot grow without bound.
  if (now - lastSweep > windowMs) {
    lastSweep = now;
    for (const [k, times] of hits) {
      if (times.every((t) => now - t > windowMs)) hits.delete(k);
    }
  }
  const recent = (hits.get(key) ?? []).filter((t) => now - t <= windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return { ok: false, retryAfter: Math.ceil((recent[0] + windowMs - now) / 1000) };
  }
  recent.push(now);
  hits.set(key, recent);
  return { ok: true, retryAfter: 0 };
}
