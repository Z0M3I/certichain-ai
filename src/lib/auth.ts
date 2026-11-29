import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getEnv } from "./env";

export const SESSION_COOKIE = "certichain_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

export type AuthState = "disabled" | "misconfigured" | "enabled";
export type SessionRole = "issuer" | "reviewer";

export function getAuthState(): AuthState {
  const env = getEnv();
  if (!env.ADMIN_PASSWORD) return "disabled";
  if (!env.AUTH_SECRET || env.AUTH_SECRET.length < 32) return "misconfigured";
  return "enabled";
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createSessionToken(role: SessionRole = "issuer", now = Date.now()): string {
  const env = getEnv();
  if (!env.AUTH_SECRET || env.AUTH_SECRET.length < 32) {
    throw new Error("AUTH_SECRET is missing or too short (min 32 characters)");
  }
  const payload = Buffer.from(
    JSON.stringify({ sub: role, iat: now, exp: now + SESSION_TTL_SECONDS * 1000 }),
  ).toString("base64url");
  return `${payload}.${sign(payload, env.AUTH_SECRET)}`;
}

export function getSessionRoleFromToken(
  token: string | undefined | null,
  now = Date.now(),
): SessionRole | null {
  if (!token) return null;
  const env = getEnv();
  if (!env.AUTH_SECRET) return null;

  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;

  const expected = sign(payload, env.AUTH_SECRET);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      sub?: string;
      exp?: number;
    };
    if (typeof data.exp !== "number" || data.exp <= now) return null;
    if (data.sub === "issuer" || data.sub === "reviewer") return data.sub;
    return null;
  } catch {
    return null;
  }
}

export function verifySessionToken(token: string | undefined | null, now = Date.now()): boolean {
  return getSessionRoleFromToken(token, now) !== null;
}

export async function getSessionRole(): Promise<SessionRole | null> {
  const store = await cookies();
  return getSessionRoleFromToken(store.get(SESSION_COOKIE)?.value);
}

export async function getSession(): Promise<boolean> {
  return (await getSessionRole()) !== null;
}

/** True when the caller may perform issuer actions (issue, revoke). */
export async function isIssuerAuthorized(): Promise<boolean> {
  const state = getAuthState();
  if (state === "enabled") return (await getSessionRole()) === "issuer";
  // Local demo: writes are allowed locally, but never in production.
  return state === "disabled" && getEnv().NODE_ENV !== "production";
}

/** True when the caller may read the issuer console (issuer or reviewer). */
export async function isReviewerAuthorized(): Promise<boolean> {
  const state = getAuthState();
  if (state === "enabled") return (await getSessionRole()) !== null;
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
