import { STRAPI_URL } from "@/lib/strapi/client";

/**
 * Serves Strapi's images from the website's own domain, so next/image can resize them and
 * Strapi does not have to be reachable from the internet.
 */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/uploads/[...path]">,
) {
  const { path } = await params;
  // A dot segment would climb out of /uploads and reach other Strapi routes.
  if (path.some((segment) => /^\.+$/.test(segment))) {
    return new Response(null, { status: 404 });
  }

  const file = path.map(encodeURIComponent).join("/");
  const upstream = await fetch(new URL(`/uploads/${file}`, STRAPI_URL), {
    signal: AbortSignal.timeout(15_000),
  }).catch(() => null);

  if (!upstream) return new Response(null, { status: 502 });
  const type = upstream.headers.get("content-type") ?? "";
  if (!upstream.ok || !type.startsWith("image/") || type.includes("svg")) {
    return new Response(null, { status: 404 });
  }

  return new Response(upstream.body, {
    headers: {
      "content-type": type,
      // Strapi adds a hash to every file name, so a changed image gets a new address.
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
    },
  });
}
