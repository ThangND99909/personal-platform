import { revalidateTag } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { POST } from "./route";

vi.mock("next/cache");
vi.mock("next/server", () => ({ after: vi.fn() }));

const call = (secret?: string) =>
  POST(
    new Request("http://localhost/api/revalidate", {
      method: "POST",
      headers: secret ? { "x-revalidate-secret": secret } : {},
    }),
  );

describe("POST /api/revalidate", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("REVALIDATE_SECRET", "right-secret");
  });

  it("refreshes the content when Strapi sends the secret", async () => {
    expect((await call("right-secret")).status).toBe(200);
    expect(revalidateTag).toHaveBeenCalledOnce();
  });

  it.each([undefined, "wrong", "wrong-secret"])("refuses the secret %s", async (secret) => {
    expect((await call(secret)).status).toBe(401);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("refuses everyone when no secret is configured", async () => {
    vi.stubEnv("REVALIDATE_SECRET", "");
    expect((await call("right-secret")).status).toBe(401);
  });
});
