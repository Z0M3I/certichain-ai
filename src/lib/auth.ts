import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getEnv } from "./env";

export const SESSION_COOKIE = "certichain_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

export type AuthState = "disabled" | "misconfigured" | "enabled";

export function getAuthState(): AuthState {
  const env = getEnv();
  if (!env.ADMIN_PASSWORD) return "disabled";
  if (!env.AUTH_SECRET || env.AUTH_SECRET.length < 32) return "misconfigured";
  return "enabled";
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createSessionToken(now = Date.now()): string {
  const env = getEnv();
  if (!env.AUTH_SECRET || env.AUTH_SECRET.length < 32) {
    throw new Error("AUTH_SECRET is missing or too short (min 32 characters)");
  }
  const payload = Buffer.from(
    JSON.stringify({ sub: "issuer", iat: now, exp: now + SESSION_TTL_SECONDS * 1000 }),
  ).toString("base64url");
  return `${payload}.${sign(payload, env.AUTH_SECRET)}`;
}

export function verifySessionToken(token: string | undefined | null, now = Date.now()): boolean {
  if (!token) return false;
  const env = getEnv();
  if (!env.AUTH_SECRET) return false;

  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;

  const expected = sign(payload, env.AUTH_SECRET);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      sub?: string;
      exp?: number;
    };
    return data.sub === "issuer" && typeof data.exp === "number" && data.exp > now;
  } catch {
    return false;
  }
}

export async function getSession(): Promise<boolean> {
  const store = await cookies();
  return verifySessionToken(store.get(SESSION_COOKIE)?.value);
}

/** True when the caller may perform issuer actions. */
export async function isIssuerAuthorized(): Promise<boolean> {
  const state = getAuthState();
  if (state === "enabled") return getSession();
  // Demo mode: writes are allowed locally, but never in production.
  return state === "disabled" && getEnv().NODE_ENV !== "production";
}

export function sessionCookieOptions() {
  return {
    name: SESSION_COOKIE,
    httpOnly: true,
    secure: getEnv().NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}
