import { anchorCertificate, AnchorUnavailableError } from "./solana/anchor";
import { verifyAnchor } from "./solana/verify";
import { buildMemo } from "./solana/memo";
import { getEnv } from "./env";
import { getRepository } from "./repository";
import { generateCertificateId, sha256Hex } from "./crypto";
import { certificateInputSchema, isExpired, toIsoDate, validateDocument } from "./validation";
import { explorerTxUrl } from "./solana/config";
import type { CertificateRecord, VerificationResult } from "./types";

export class CertificateServiceError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
    readonly details?: Record<string, string>,
  ) {
    super(message);
    this.name = "CertificateServiceError";
  }
}

export interface RegisterResult {
  certificate: CertificateRecord;
  explorerUrl: string | null;
  simulated: boolean;
}

export async function registerCertificate(formData: FormData): Promise<RegisterResult> {
  const raw = {
    holderName: formData.get("holderName"),
    holderEmail: formData.get("holderEmail") ?? "",
    institution: formData.get("institution"),
    program: formData.get("program"),
    grade: formData.get("grade") ?? "",
    issuedAt: formData.get("issuedAt"),
    expiresAt: formData.get("expiresAt") ?? "",
    issuerName: formData.get("issuerName"),
  };

  const parsed = certificateInputSchema.safeParse(raw);
  if (!parsed.success) {
    const details: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      details[issue.path.join(".") || "form"] = issue.message;
    }
    throw new CertificateServiceError(
      "Revisa los datos del certificado",
      422,
      "INVALID_INPUT",
      details,
    );
  }

  const document = formData.get("document");
  if (!(document instanceof File)) {
    throw new CertificateServiceError(
      "Adjunta el documento del certificado",
      422,
      "DOCUMENT_REQUIRED",
    );
  }

  const documentError = validateDocument(document);
  if (documentError) {
    throw new CertificateServiceError(documentError, 422, "INVALID_DOCUMENT");
  }

  const buffer = Buffer.from(await document.arrayBuffer());
  const sha256 = sha256Hex(buffer);
  const repository = getRepository();

  const duplicate = await repository.findByHash(sha256);
  if (duplicate) {
    throw new CertificateServiceError(
      "Este documento ya está registrado en CertiChain AI",
      409,
      "DUPLICATE_DOCUMENT",
      { certificateId: duplicate.certificateId },
    );
  }

  const certificateId = generateCertificateId();
  const data = parsed.data;

  const anchored = await anchorCertificate({ certificateId, sha256 });

  const certificate = await repository.create({
    certificateId,
    sha256,
    holderName: data.holderName,
    holderEmail: data.holderEmail,
    institution: data.institution,
    program: data.program,
    grade: data.grade,
    issuedAt: toIsoDate(data.issuedAt),
    expiresAt: data.expiresAt ? toIsoDate(data.expiresAt) : null,
    status: "active",
    issuerName: data.issuerName,
    solanaSignature: anchored.signature,
    solanaSlot: anchored.slot,
    solanaNetwork: anchored.network,
    metadata: {
      fileName: document.name.slice(0, 180),
      fileType: document.type,
      fileSize: document.size,
    },
  });

  return {
    certificate,
    explorerUrl: anchored.signature
      ? explorerTxUrl(anchored.signature, getEnv().SOLANA_NETWORK)
      : null,
    simulated: anchored.simulated,
  };
}

export async function verifyCertificate(input: {
  sha256?: string;
  certificateId?: string;
}): Promise<VerificationResult> {
  const repository = getRepository();
  const certificate = input.sha256
    ? await repository.findByHash(input.sha256)
    : input.certificateId
      ? await repository.findByCertificateId(input.certificateId)
      : null;

  if (!certificate) {
    return {
      status: "not_found",
      certificate: null,
      proof: null,
      message:
        "No encontramos un certificado con esos datos. Verifica el archivo o el identificador.",
    };
  }

  const network = certificate.solanaNetwork;
  const baseProof = {
    signature: certificate.solanaSignature,
    slot: certificate.solanaSlot,
    network,
    memo: buildMemo(certificate.certificateId, certificate.sha256),
    explorerUrl: certificate.solanaSignature
      ? explorerTxUrl(certificate.solanaSignature, network)
      : null,
    checked: false,
  };

  if (certificate.status === "revoked") {
    return {
      status: "revoked",
      certificate,
      proof: baseProof,
      message: "Este certificado fue revocado por la institución emisora.",
    };
  }

  if (certificate.status === "expired" || isExpired(certificate.expiresAt)) {
    return {
      status: "expired",
      certificate,
      proof: baseProof,
      message: "Este certificado está vencido.",
    };
  }

  if (!certificate.solanaSignature || network === "simulated") {
    return {
      status: "unanchored",
      certificate,
      proof: baseProof,
      message:
        "El certificado existe, pero no tiene un ancla on-chain verificable (modo demostración).",
    };
  }

  const chain = await verifyAnchor(certificate.solanaSignature, {
    certificateId: certificate.certificateId,
    sha256: certificate.sha256,
  });

  const proof = {
    ...baseProof,
    slot: chain.slot ?? certificate.solanaSlot,
    memo: chain.memo ?? baseProof.memo,
    checked: true,
  };

  if (!chain.ok) {
    return {
      status: "chain_mismatch",
      certificate,
      proof,
      message: chain.error ?? "El registro on-chain no coincide con el certificado.",
    };
  }

  return {
    status: "verified",
    certificate,
    proof,
    message: "Certificado auténtico y verificado en Solana.",
  };
}

/** Public projection: never expose holder email or internal row ids. */
export function toPublicCertificate(record: CertificateRecord) {
  return {
    certificateId: record.certificateId,
    sha256: record.sha256,
    holderName: record.holderName,
    institution: record.institution,
    program: record.program,
    grade: record.grade,
    issuedAt: record.issuedAt,
    expiresAt: record.expiresAt,
    status: record.status,
    issuerName: record.issuerName,
    solanaSignature: record.solanaSignature,
    solanaSlot: record.solanaSlot,
    solanaNetwork: record.solanaNetwork,
    createdAt: record.createdAt,
  };
}

export { AnchorUnavailableError };
