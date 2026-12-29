import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

export const STRAPI_URL = process.env.STRAPI_URL ?? "http://localhost:1337";

/** One tag for everything: a save refreshes all content, so related entries never go out of step. */
export const CONTENT_TAG = "strapi";

const ONE_YEAR = 31_536_000;

/** The long expiry keeps the site running on cached content while Strapi is down. */
export const CONTENT_LIFE = { stale: 300, revalidate: 3600, expire: ONE_YEAR };
const RETRY_LIFE = { stale: 30, revalidate: 10, expire: ONE_YEAR };

const lastGood = new Map<string, unknown>();

async function request<T>(path: string): Promise<T | null> {
  const response = await fetch(new URL(`/api/${path}`, STRAPI_URL), {
    signal: AbortSignal.timeout(8000),
  });
  // Strapi answers 404 for a single type that has not been filled in yet.
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Strapi returned HTTP ${response.status} for /api/${path}`);
  }
  const body = (await response.json()) as { data: T };
  return body.data;
}

/**
 * Cached read. Strapi calls /api/revalidate on every change; the hourly refresh only covers a
 * missed call. Returns null when there is no content yet, or no Strapi to ask during a build.
 */
export async function getContent<T>(path: string): Promise<T | null> {
  "use cache";
  cacheTag(CONTENT_TAG);

  try {
    const data = await request<T>(path);
    cacheLife(CONTENT_LIFE);
    lastGood.set(path, data);
    return data;
  } catch (error) {
    const [name] = path.split("?");
    const reason = error instanceof Error ? error.message : String(error);

    // A save expires the cached copy, so it is gone if Strapi stops before the next visit.
    if (lastGood.has(path)) {
      console.warn(`Strapi is unreachable, using the last copy of ${name}: ${reason}`);
      cacheLife(RETRY_LIFE);
      return lastGood.get(path) as T | null;
    }

    // At runtime, throw so Next.js keeps the cached page instead of replacing it with an empty one.
    const canBeEmpty =
      process.env.NODE_ENV !== "production" ||
      process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD;
    if (!canBeEmpty) throw error;

    console.warn(`Strapi is unreachable, ${name} is empty for now: ${reason}`);
    cacheLife(RETRY_LIFE);
    return null;
  }
}
