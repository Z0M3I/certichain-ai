import { beforeEach, describe, expect, it } from "vitest";
import { checkRateLimit, resetRateLimits } from "@/lib/rate-limit";

describe("rate limiter", () => {
  beforeEach(() => resetRateLimits());

  it("allows requests up to the limit", () => {
    expect(checkRateLimit("ip-a", 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit("ip-a", 2, 60_000).allowed).toBe(true);
    const blocked = checkRateLimit("ip-a", 2, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });

  it("keeps buckets isolated per key", () => {
    checkRateLimit("ip-a", 1, 60_000);
    expect(checkRateLimit("ip-a", 1, 60_000).allowed).toBe(false);
    expect(checkRateLimit("ip-b", 1, 60_000).allowed).toBe(true);
  });

  it("reports remaining quota", () => {
    expect(checkRateLimit("ip-c", 3, 60_000).remaining).toBe(2);
    expect(checkRateLimit("ip-c", 3, 60_000).remaining).toBe(1);
  });
});
