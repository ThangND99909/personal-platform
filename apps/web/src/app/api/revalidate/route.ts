import { timingSafeEqual } from "node:crypto";

import { revalidateTag } from "next/cache";
import { after } from "next/server";

import { CONTENT_TAG } from "@/lib/strapi/client";

/** Longer than the Strapi request timeout in lib/strapi/client.ts. */
const SLOWEST_RENDER_MS = 9000;

function isAuthorized(request: Request) {
  const expected = process.env.REVALIDATE_SECRET;
  const received = request.headers.get("x-revalidate-secret");
  if (!expected || !received) return false;

  const a = Buffer.from(expected);
  const b = Buffer.from(received);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Called by Strapi after content is saved. */
export async function POST(request: Request) {
  if (!isAuthorized(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  revalidateTag(CONTENT_TAG, { expire: 0 });
  // A page that was already rendering can still cache the old content, so expire it once more.
  after(async () => {
    await new Promise((resolve) => setTimeout(resolve, SLOWEST_RENDER_MS));
    revalidateTag(CONTENT_TAG, { expire: 0 });
  });
  return Response.json({ revalidated: true });
}
