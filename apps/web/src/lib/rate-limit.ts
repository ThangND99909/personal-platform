type Options = { limit: number; windowMs: number };

/**
 * Counts calls per key in memory. This is enough for one web container; counts restart with it.
 * Running several containers would need a shared store such as Redis.
 */
export function createRateLimiter({ limit, windowMs }: Options) {
  const windows = new Map<string, { count: number; resetAt: number }>();

  return function allow(key: string): boolean {
    const now = Date.now();
    if (windows.size > 5000) {
      for (const [name, { resetAt }] of windows) if (resetAt <= now) windows.delete(name);
    }

    const current = windows.get(key);
    if (!current || current.resetAt <= now) {
      windows.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }
    current.count += 1;
    return current.count <= limit;
  };
}

/** The address added by the nearest proxy. Earlier entries come from the visitor and can be faked. */
export const getClientIp = (headers: Headers) =>
  headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
