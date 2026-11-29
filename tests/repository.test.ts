import { beforeEach, describe, expect, it } from "vitest";
import { MemoryCertificateRepository, clearMemoryStore } from "@/lib/repositories/memory";
import type { NewCertificateRecord } from "@/lib/types";

const base: NewCertificateRecord = {
  certificateId: "CC-2026-AAAA2222",
  sha256: "a".repeat(64),
  holderName: "Ana Pérez",
  holderEmail: null,
  institution: "Universidad Nacional",
  program: "Licenciatura en Física",
  grade: null,
  issuedAt: "2025-06-01T00:00:00.000Z",
  expiresAt: null,
  status: "active",
  issuerName: "Rectoría",
  solanaSignature: null,
  solanaSlot: null,
  solanaNetwork: "simulated",
  metadata: { fileName: "diploma.pdf", fileType: "application/pdf", fileSize: 2048 },
};

describe("MemoryCertificateRepository", () => {
  beforeEach(() => clearMemoryStore());

  it("creates and reads records", async () => {
    const repository = new MemoryCertificateRepository();
    const created = await repository.create(base);

    expect(created.id).toBeTruthy();
    expect(await repository.findByHash(base.sha256)).toMatchObject({
      certificateId: base.certificateId,
    });
    expect(await repository.findByCertificateId("cc-2026-aaaa2222")).toMatchObject({
      sha256: base.sha256,
    });
    expect(await repository.list()).toHaveLength(1);
  });

  it("rejects duplicate hashes and ids", async () => {
    const repository = new MemoryCertificateRepository();
    await repository.create(base);

    await expect(repository.create(base)).rejects.toThrow("DUPLICATE_HASH");
    await expect(
      repository.create({ ...base, sha256: "b".repeat(64) }),
    ).rejects.toThrow("DUPLICATE_CERTIFICATE_ID");
  });

  it("computes stats including expiration", async () => {
    const repository = new MemoryCertificateRepository();
    await repository.create(base);
    await repository.create({
      ...base,
      certificateId: "CC-2026-BBBB3333",
      sha256: "b".repeat(64),
      expiresAt: "2020-01-01T00:00:00.000Z",
    });
    await repository.create({
      ...base,
      certificateId: "CC-2026-CCCC4444",
      sha256: "c".repeat(64),
      status: "revoked",
      solanaSignature: "signature",
      solanaNetwork: "devnet",
    });

    const stats = await repository.stats();
    expect(stats.total).toBe(3);
    expect(stats.active).toBe(1);
    expect(stats.revoked).toBe(1);
    expect(stats.expired).toBe(1);
    expect(stats.anchored).toBe(1);
    expect(stats.lastIssuedAt).toBeTruthy();
  });

  it("updates status", async () => {
    const repository = new MemoryCertificateRepository();
    const created = await repository.create(base);
    const updated = await repository.updateStatus(created.id, "revoked");
    expect(updated?.status).toBe("revoked");
    expect(await repository.updateStatus("missing", "revoked")).toBeNull();
  });
});
