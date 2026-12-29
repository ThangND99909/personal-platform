import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createRateLimiter, getClientIp } from "./rate-limit";

describe("createRateLimiter", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("blocks calls over the limit until the window has passed", () => {
    const allow = createRateLimiter({ limit: 2, windowMs: 1000 });
    expect([allow("a"), allow("a"), allow("a")]).toEqual([true, true, false]);

    vi.advanceTimersByTime(999);
    expect(allow("a")).toBe(false);
    vi.advanceTimersByTime(1);
    expect(allow("a")).toBe(true);
  });

  it("counts every visitor separately", () => {
    const allow = createRateLimiter({ limit: 1, windowMs: 1000 });
    expect([allow("a"), allow("b"), allow("a")]).toEqual([true, true, false]);
  });
});

describe("getClientIp", () => {
  it("uses the address added by the proxy, not the one a visitor can fake", () => {
    expect(getClientIp(new Headers({ "x-forwarded-for": "1.1.1.1, 203.0.113.7" }))).toBe(
      "203.0.113.7",
    );
  });

  it("falls back to a shared key", () => {
    expect(getClientIp(new Headers())).toBe("unknown");
  });
});
