import { afterEach, describe, expect, it, vi } from "vitest";

const SECRET = "unit-test-secret-with-at-least-32-characters";

async function loadAuth() {
  vi.resetModules();
  return import("@/lib/auth");
}

describe("issuer sessions", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("round-trips a valid session token", async () => {
    vi.stubEnv("ADMIN_PASSWORD", "test-password");
    vi.stubEnv("AUTH_SECRET", SECRET);
    const auth = await loadAuth();

    expect(auth.getAuthState()).toBe("enabled");
    const token = auth.createSessionToken();
    expect(auth.verifySessionToken(token)).toBe(true);
  });

  it("rejects tampered tokens", async () => {
    vi.stubEnv("ADMIN_PASSWORD", "test-password");
    vi.stubEnv("AUTH_SECRET", SECRET);
    const auth = await loadAuth();

    const token = auth.createSessionToken();
    const [payload, signature] = token.split(".");
    expect(auth.verifySessionToken(`${payload}.${signature!.slice(0, -1)}x`)).toBe(false);
    expect(auth.verifySessionToken(`${payload}x.${signature}`)).toBe(false);
    expect(auth.verifySessionToken("garbage")).toBe(false);
    expect(auth.verifySessionToken(undefined)).toBe(false);
  });

  it("expires tokens after eight hours", async () => {
    vi.stubEnv("ADMIN_PASSWORD", "test-password");
    vi.stubEnv("AUTH_SECRET", SECRET);
    const auth = await loadAuth();

    const now = Date.now();
    const token = auth.createSessionToken("issuer", now);
    expect(auth.verifySessionToken(token, now + 7 * 60 * 60 * 1000)).toBe(true);
    expect(auth.verifySessionToken(token, now + 9 * 60 * 60 * 1000)).toBe(false);
  });

  it("issues and reads role-scoped tokens", async () => {
    vi.stubEnv("ADMIN_PASSWORD", "test-password");
    vi.stubEnv("DEMO_PASSWORD", "jury-password");
    vi.stubEnv("AUTH_SECRET", SECRET);
    const auth = await loadAuth();

    expect(auth.getSessionRoleFromToken(auth.createSessionToken("issuer"))).toBe("issuer");
    expect(auth.getSessionRoleFromToken(auth.createSessionToken("reviewer"))).toBe("reviewer");
    expect(auth.verifySessionToken(auth.createSessionToken("reviewer"))).toBe(true);
  });

  it("detects a missing password (demo mode)", async () => {
    vi.stubEnv("ADMIN_PASSWORD", "");
    vi.stubEnv("AUTH_SECRET", SECRET);
    const auth = await loadAuth();
    expect(auth.getAuthState()).toBe("disabled");
  });

  it("detects a weak or missing signing secret", async () => {
    vi.stubEnv("ADMIN_PASSWORD", "test-password");
    vi.stubEnv("AUTH_SECRET", "too-short");
    const auth = await loadAuth();
    expect(auth.getAuthState()).toBe("misconfigured");
    expect(() => auth.createSessionToken()).toThrow(/AUTH_SECRET/);
  });
});
