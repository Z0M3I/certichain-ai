import { beforeEach, describe, expect, it } from "vitest";
import { executeAgentTool } from "@/lib/agent/tools";
import { runAgent } from "@/lib/agent/agent";
import { getRepository, resetRepository } from "@/lib/repository";
import { clearMemoryStore } from "@/lib/repositories/memory";
import type { NewCertificateRecord } from "@/lib/types";

const record: NewCertificateRecord = {
  certificateId: "CC-2026-AGENT123",
  sha256: "d".repeat(64),
  holderName: "Carlos Ruiz",
  holderEmail: "carlos@example.com",
  institution: "Universidad Central",
  program: "Ingeniería de Sistemas",
  grade: "Excelente",
  issuedAt: "2024-12-01T00:00:00.000Z",
  expiresAt: null,
  status: "active",
  issuerName: "Secretaría Académica",
  solanaSignature: null,
  solanaSlot: null,
  solanaNetwork: "simulated",
  metadata: null,
};

describe("agent tools", () => {
  beforeEach(async () => {
    clearMemoryStore();
    resetRepository();
    await getRepository().create(record);
  });

  it("looks up a certificate by id", async () => {
    const result = await executeAgentTool(
      "lookup_certificate",
      JSON.stringify({ certificateId: "CC-2026-AGENT123" }),
    );
    expect(result.ok).toBe(true);
    expect(result.data).toMatchObject({ holderName: "Carlos Ruiz" });
    expect(JSON.stringify(result.data)).not.toContain("carlos@example.com");
  });

  it("looks up a certificate by hash", async () => {
    const result = await executeAgentTool(
      "lookup_certificate",
      JSON.stringify({ sha256: "d".repeat(64) }),
    );
    expect(result.ok).toBe(true);
  });

  it("verifies a simulated certificate and reports it as unanchored", async () => {
    const result = await executeAgentTool(
      "verify_certificate",
      JSON.stringify({ certificateId: "CC-2026-AGENT123" }),
    );
    expect(result.data).toMatchObject({ status: "unanchored" });
  });

  it("returns an error for unknown certificates", async () => {
    const result = await executeAgentTool(
      "verify_certificate",
      JSON.stringify({ certificateId: "CC-2026-NOTFOUND" }),
    );
    expect(result.ok).toBe(false);
    expect(result.data).toMatchObject({ status: "not_found" });
  });

  it("reports platform stats", async () => {
    const result = await executeAgentTool("get_platform_stats", "{}");
    expect(result.ok).toBe(true);
    expect(result.data).toMatchObject({ total: 1, active: 1 });
  });

  it("lists recent certificates without emails", async () => {
    const result = await executeAgentTool("list_recent_certificates", JSON.stringify({ limit: 5 }));
    expect(Array.isArray(result.data)).toBe(true);
    expect(JSON.stringify(result.data)).not.toContain("carlos@example.com");
  });

  it("handles unknown tools and malformed arguments", async () => {
    expect((await executeAgentTool("drop_database", "{}")).ok).toBe(false);
    expect((await executeAgentTool("lookup_certificate", "not-json")).ok).toBe(false);
  });
});

describe("offline agent", () => {
  beforeEach(async () => {
    clearMemoryStore();
    resetRepository();
    await getRepository().create(record);
  });

  it("answers stats questions with real data", async () => {
    const reply = await runAgent([{ role: "user", content: "¿Cuántos certificados hay?" }]);
    expect(reply.mode).toBe("offline");
    expect(reply.toolsUsed).toContain("get_platform_stats");
    expect(reply.reply).toContain("1");
  });

  it("verifies a certificate id and includes its status", async () => {
    const reply = await runAgent([
      { role: "user", content: "Verifica CC-2026-AGENT123 por favor" },
    ]);
    expect(reply.toolsUsed).toContain("verify_certificate");
    expect(reply.reply).toContain("Carlos Ruiz");
  });

  it("never invents a missing certificate", async () => {
    const reply = await runAgent([{ role: "user", content: "Verifica CC-2026-MISSING1" }]);
    expect(reply.reply).toContain("No encontré");
  });
});
