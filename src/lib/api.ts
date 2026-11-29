import { NextResponse } from "next/server";
import { CertificateServiceError, AnchorUnavailableError } from "./certificates";

export function json(data: unknown, init?: ResponseInit) {
  return NextResponse.json(data, {
    ...init,
    headers: {
      "Cache-Control": "no-store",
      ...(init?.headers ?? {}),
    },
  });
}

export function apiError(
  message: string,
  status: number,
  code: string,
  details?: Record<string, string>,
) {
  return json({ error: { message, code, details } }, { status });
}

export function handleRouteError(error: unknown) {
  if (error instanceof CertificateServiceError) {
    return apiError(error.message, error.status, error.code, error.details);
  }
  if (error instanceof AnchorUnavailableError) {
    return apiError(error.message, 503, "ANCHOR_UNAVAILABLE");
  }
  console.error("Unhandled API error:", error instanceof Error ? error.message : error);
  return apiError("Error interno del servidor", 500, "INTERNAL_ERROR");
}
