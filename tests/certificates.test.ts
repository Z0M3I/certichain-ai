import { beforeEach, describe, expect, it } from "vitest";
import {
  CertificateServiceError,
  registerCertificate,
  toPublicCertificate,
  verifyCertificate,
} from "@/lib/certificates";
import { getRepository, resetRepository } from "@/lib/repository";
import { clearMemoryStore } from "@/lib/repositories/memory";
import { sha256Hex } from "@/lib/crypto";
import type { NewCertificateRecord } from "@/lib/types";

const PDF_BYTES = new TextEncoder().encode("%PDF-1.7 fake diploma content");

function buildForm(document = PDF_BYTES, overrides: Record<string, string> = {}): FormData {
  const form = new FormData();
  const values = {
    holderName: "María Fernanda Ríos",
    holderEmail: "maria@example.com",
    institution: "Universidad de los Andes",
    program: "MSc. en Ciencia de Datos",
    grade: "Sobresaliente",
    issuedAt: "2026-01-15",
    expiresAt: "",
    issuerName: "Dra. Ana Torres",
    ...overrides,
  };
  for (const [key, value] of Object.entries(values)) form.set(key, value);
  form.set(
    "document",
    new File([document], "diploma.pdf", { type: "application/pdf" }),
  );
  return form;
}

function directRecord(overrides: Partial<NewCertificateRecord> = {}): NewCertificateRecord {
  return {
    certificateId: "CC-2026-ZZZZ9999",
    sha256: "f".repeat(64),
    holderName: "Titular de Prueba",
    holderEmail: "private@example.com",
    institution: "Universidad de Prueba",
    program: "Programa de Prueba",
    grade: null,
    issuedAt: "2025-01-01T00:00:00.000Z",
    expiresAt: null,
    status: "active",
    issuerName: "Emisor",
    solanaSignature: null,
    solanaSlot: null,
    solanaNetwork: "simulated",
    metadata: null,
    ...overrides,
  };
}

describe("certificate registration", () => {
  beforeEach(() => {
    clearMemoryStore();
    resetRepository();
  });

  it("registers a certificate and anchors it in simulated mode", async () => {
    const result = await registerCertificate(buildForm());

    expect(result.simulated).toBe(true);
    expect(result.certificate.certificateId).toMatch(/^CC-\d{4}-[A-Z0-9]{8}$/);
    expect(result.certificate.sha256).toBe(sha256Hex(PDF_BYTES));
    expect(result.certificate.solanaNetwork).toBe("simulated");
    expect(result.certificate.metadata?.fileName).toBe("diploma.pdf");
  });

  it("treats the same document as a duplicate", async () => {
    await registerCertificate(buildForm());

    await expect(registerCertificate(buildForm())).rejects.toMatchObject({
      code: "DUPLICATE_DOCUMENT",
      status: 409,
    });
  });

  it("rejects invalid metadata before touching the chain", async () => {
    await expect(
      registerCertificate(buildForm(PDF_BYTES, { issuedAt: "2999-01-01" })),
    ).rejects.toBeInstanceOf(CertificateServiceError);
  });

  it("requires a document", async () => {
    const form = buildForm();
    form.delete("document");
    await expect(registerCertificate(form)).rejects.toMatchObject({ code: "DOCUMENT_REQUIRED" });
  });

  it("never exposes the holder email publicly", async () => {
    const { certificate } = await registerCertificate(buildForm());
    const publicView = toPublicCertificate(certificate);
    expect(publicView).not.toHaveProperty("holderEmail");
    expect(publicView.holderName).toBe("María Fernanda Ríos");
  });
});

describe("certificate verification", () => {
  beforeEach(() => {
    clearMemoryStore();
    resetRepository();
    process.env.SOLANA_ISSUER_SECRET_KEY = "";
  });

  it("reports unanchored when the certificate is simulated", async () => {
    await registerCertificate(buildForm());
    const record = (await getRepository().list())[0]!;
    const result = await verifyCertificate({ certificateId: record.certificateId });

    expect(result.status).toBe("unanchored");
    expect(result.proof?.network).toBe("simulated");
    expect(result.proof?.checked).toBe(false);
  });

  it("finds by hash", async () => {
    await registerCertificate(buildForm());
    const result = await verifyCertificate({ sha256: sha256Hex(PDF_BYTES) });
    expect(result.certificate?.holderName).toBe("María Fernanda Ríos");
  });

  it("returns not_found for unknown input", async () => {
    const result = await verifyCertificate({ certificateId: "CC-2026-NOPE0000" });
    expect(result.status).toBe("not_found");
    expect(result.certificate).toBeNull();
  });

  it("reports revoked certificates", async () => {
    const repository = getRepository();
    const record = await repository.create(directRecord());
    await repository.updateStatus(record.id, "revoked");
    const result = await verifyCertificate({ certificateId: record.certificateId });
    expect(result.status).toBe("revoked");
  });

  it("reports expired certificates", async () => {
    const repository = getRepository();
    await repository.create(
      directRecord({ expiresAt: "2020-01-01T00:00:00.000Z" }),
    );
    const result = await verifyCertificate({ certificateId: "CC-2026-ZZZZ9999" });
    expect(result.status).toBe("expired");
  });
});
