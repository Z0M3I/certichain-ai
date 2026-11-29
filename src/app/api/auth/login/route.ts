import { z } from "zod";
import {
  createSessionToken,
  getAuthState,
  sessionCookieOptions,
  type SessionRole,
} from "@/lib/auth";
import { getEnv } from "@/lib/env";
import { safeEqual } from "@/lib/crypto";
import { apiError, json } from "@/lib/api";
import { checkRateLimit, clientIp, rateLimitHeaders } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const loginSchema = z.object({ password: z.string().min(1).max(256) });

export async function POST(request: Request) {
  const limit = checkRateLimit(`login:${clientIp(request.headers)}`, 5, 10 * 60_000);
  if (!limit.allowed) {
    return json(
      { error: { message: "Demasiados intentos. Espera unos minutos.", code: "RATE_LIMITED" } },
      { status: 429, headers: rateLimitHeaders(limit) },
    );
  }

  const state = getAuthState();
  if (state === "disabled") {
    return json({ ok: true, mode: "local-demo" });
  }
  if (state === "misconfigured") {
    return apiError(
      "El acceso está deshabilitado: falta AUTH_SECRET (mínimo 32 caracteres).",
      503,
      "AUTH_MISCONFIGURED",
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return apiError("Credenciales inválidas", 401, "INVALID_CREDENTIALS");
  }

  const env = getEnv();
  let role: SessionRole | null = null;
  if (env.ADMIN_PASSWORD && safeEqual(parsed.data.password, env.ADMIN_PASSWORD)) {
    role = "issuer";
  } else if (env.DEMO_PASSWORD && safeEqual(parsed.data.password, env.DEMO_PASSWORD)) {
    role = "reviewer";
  }

  if (!role) {
    return apiError("Contraseña incorrecta", 401, "INVALID_CREDENTIALS");
  }

  const token = createSessionToken(role);
  const options = sessionCookieOptions();
  const response = json({ ok: true, mode: role });
  response.cookies.set(options.name, token, {
    httpOnly: options.httpOnly,
    secure: options.secure,
    sameSite: options.sameSite,
    path: options.path,
    maxAge: options.maxAge,
  });
  return response;
}
