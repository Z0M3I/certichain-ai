import { isIssuerAuthorized } from "@/lib/auth";
import { getRepository } from "@/lib/repository";
import { toPublicCertificate, verifyCertificate } from "@/lib/certificates";
import { apiError, handleRouteError, json } from "@/lib/api";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Params = { params: Promise<{ certificateId: string }> };

export async function GET(request: Request, { params }: Params) {
  const limit = checkRateLimit(`lookup:${clientIp(request.headers)}`, 60, 60_000);
  if (!limit.allowed) {
    return apiError("Demasiadas consultas. Intenta en un minuto.", 429, "RATE_LIMITED");
  }

  try {
    const { certificateId } = await params;
    const repository = getRepository();
    const record = await repository.findByCertificateId(certificateId);

    if (!record) {
      return apiError("Certificado no encontrado", 404, "NOT_FOUND");
    }

    const verification = await verifyCertificate({ certificateId });
    return json({
      certificate: toPublicCertificate(record),
      verification: {
        status: verification.status,
        message: verification.message,
        proof: verification.proof,
      },
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: Request, { params }: Params) {
  if (!(await isIssuerAuthorized())) {
    return apiError("No autorizado", 401, "UNAUTHORIZED");
  }

  try {
    const { certificateId } = await params;
    const body = (await request.json()) as { status?: unknown };
    // Only an explicit status transition is accepted.
    if (body.status !== "revoked" && body.status !== "active") {
      return apiError("Estado inválido", 422, "INVALID_STATUS");
    }

    const repository = getRepository();
    const record = await repository.findByCertificateId(certificateId);
    if (!record) return apiError("Certificado no encontrado", 404, "NOT_FOUND");

    const updated = await repository.updateStatus(record.id, body.status);
    return json({ certificate: updated ? toPublicCertificate(updated) : null });
  } catch (error) {
    return handleRouteError(error);
  }
}
