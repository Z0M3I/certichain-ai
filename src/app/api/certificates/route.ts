import { isIssuerAuthorized, isReviewerAuthorized } from "@/lib/auth";
import { getRepository } from "@/lib/repository";
import { registerCertificate, toPublicCertificate } from "@/lib/certificates";
import { apiError, handleRouteError, json } from "@/lib/api";
import { checkRateLimit, clientIp, rateLimitHeaders } from "@/lib/rate-limit";
import { MAX_UPLOAD_BYTES } from "@/lib/crypto";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(request: Request) {
  if (!(await isReviewerAuthorized())) {
    return apiError("No autorizado", 401, "UNAUTHORIZED");
  }

  try {
    const limit = Math.min(
      Number(new URL(request.url).searchParams.get("limit") ?? 20) || 20,
      100,
    );
    const records = await getRepository().list(limit);
    return json({ certificates: records.map(toPublicCertificate) });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  if (!(await isIssuerAuthorized())) {
    return apiError("No autorizado", 401, "UNAUTHORIZED");
  }

  const limit = checkRateLimit(`register:${clientIp(request.headers)}`, 20, 60 * 60 * 1000);
  if (!limit.allowed) {
    return json(
      { error: { message: "Demasiadas emisiones. Intenta más tarde.", code: "RATE_LIMITED" } },
      { status: 429, headers: rateLimitHeaders(limit) },
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_UPLOAD_BYTES + 1024 * 512) {
    return apiError("El archivo es demasiado grande", 413, "PAYLOAD_TOO_LARGE");
  }

  try {
    const formData = await request.formData();
    const result = await registerCertificate(formData);
    return json(
      {
        certificate: toPublicCertificate(result.certificate),
        explorerUrl: result.explorerUrl,
        simulated: result.simulated,
      },
      { status: 201, headers: rateLimitHeaders(limit) },
    );
  } catch (error) {
    return handleRouteError(error);
  }
}
