import { verifyCertificate, toPublicCertificate } from "@/lib/certificates";
import { sha256Hex } from "@/lib/crypto";
import { validateDocument } from "@/lib/validation";
import { apiError, handleRouteError, json } from "@/lib/api";
import { checkRateLimit, clientIp, rateLimitHeaders } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const limit = checkRateLimit(`verify:${clientIp(request.headers)}`, 20, 60_000);
  if (!limit.allowed) {
    return json(
      { error: { message: "Demasiadas verificaciones. Intenta en un minuto.", code: "RATE_LIMITED" } },
      { status: 429, headers: rateLimitHeaders(limit) },
    );
  }

  try {
    const contentType = request.headers.get("content-type") ?? "";
    let sha256: string | undefined;
    let certificateId: string | undefined;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("document");
      if (!(file instanceof File)) {
        return apiError("Adjunta un documento para verificar", 422, "DOCUMENT_REQUIRED");
      }
      const documentError = validateDocument(file);
      if (documentError) return apiError(documentError, 422, "INVALID_DOCUMENT");
      sha256 = sha256Hex(Buffer.from(await file.arrayBuffer()));
    } else {
      const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
      if (typeof body.sha256 === "string") sha256 = body.sha256.trim().toLowerCase();
      if (typeof body.certificateId === "string") certificateId = body.certificateId.trim();
    }

    if (!sha256 && !certificateId) {
      return apiError("Indica un documento, un hash o un ID", 422, "MISSING_INPUT");
    }
    if (sha256 && !/^[a-f0-9]{64}$/.test(sha256)) {
      return apiError("El hash SHA-256 no es válido", 422, "INVALID_HASH");
    }

    const result = await verifyCertificate({ sha256, certificateId });

    return json(
      {
        status: result.status,
        message: result.message,
        certificate: result.certificate ? toPublicCertificate(result.certificate) : null,
        proof: result.proof,
      },
      { headers: rateLimitHeaders(limit) },
    );
  } catch (error) {
    return handleRouteError(error);
  }
}
