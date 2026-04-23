const buckets = new Map<string, number[]>();

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; retryAfter: number };

export function rateLimit(
  ip: string,
  endpoint: string,
  limit = 20,
  windowMs = 60_000,
): RateLimitResult {
  const key = `${endpoint}:${ip}`;
  const now = Date.now();
  const cutoff = now - windowMs;

  const arr = buckets.get(key) ?? [];
  const fresh = arr.filter((t) => t > cutoff);

  if (fresh.length >= limit) {
    const oldest = fresh[0];
    const retryAfter = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, fresh);
    return { allowed: false, retryAfter };
  }

  fresh.push(now);
  buckets.set(key, fresh);
  return { allowed: true };
}

export function getClientIp(req: Request): string {
  const xff = req.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  const real = req.headers.get('x-real-ip');
  if (real) return real.trim();
  return 'unknown';
}
