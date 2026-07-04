/**
 * Basic in-memory rate limiter for sensitive endpoints (auth, contact forms, lead capture).
 *
 * Honest limitation: this state lives in the Node process memory, so it resets on every
 * deploy/restart and does NOT work correctly across multiple server instances (e.g. a
 * multi-region or auto-scaled deployment) — each instance would track its own counts. For
 * real production rate limiting across multiple instances, swap this for Upstash Redis
 * (`@upstash/ratelimit`) or similar. This is still meaningfully better than no rate
 * limiting at all for a single-instance deployment.
 */

const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(
  key: string,
  { limit = 5, windowMs = 60_000 }: { limit?: number; windowMs?: number } = {}
): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now > bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1 };
  }

  if (bucket.count >= limit) {
    return { allowed: false, remaining: 0 };
  }

  bucket.count += 1;
  return { allowed: true, remaining: limit - bucket.count };
}

/** Extracts a best-effort client identifier from standard proxy headers. */
export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}
