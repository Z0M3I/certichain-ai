import { describe, expect, it } from "vitest";
import {
  certificateInputSchema,
  isExpired,
  toIsoDate,
  validateDocument,
} from "@/lib/validation";

const validInput = {
  holderName: "María Fernanda Ríos",
  holderEmail: "maria@example.com",
  institution: "Universidad de los Andes",
  program: "MSc. en Ciencia de Datos",
  grade: "Sobresaliente",
  issuedAt: "2026-01-15",
  expiresAt: "2031-01-15",
  issuerName: "Dra. Ana Torres",
};

describe("certificateInputSchema", () => {
  it("accepts complete, valid input", () => {
    const parsed = certificateInputSchema.parse(validInput);
    expect(parsed.holderName).toBe("María Fernanda Ríos");
    expect(parsed.expiresAt).toBe("2031-01-15");
  });

  it("normalizes empty optional fields to null", () => {
    const parsed = certificateInputSchema.parse({
      ...validInput,
      holderEmail: "",
      grade: "",
      expiresAt: "",
    });
    expect(parsed.holderEmail).toBeNull();
    expect(parsed.grade).toBeNull();
    expect(parsed.expiresAt).toBeNull();
  });

  it("rejects invalid emails", () => {
    const result = certificateInputSchema.safeParse({ ...validInput, holderEmail: "no-es-correo" });
    expect(result.success).toBe(false);
  });

  it("rejects expiration before issuance", () => {
    const result = certificateInputSchema.safeParse({
      ...validInput,
      issuedAt: "2026-05-01",
      expiresAt: "2026-04-01",
    });
    expect(result.success).toBe(false);
  });

  it("rejects future issuance dates", () => {
    const result = certificateInputSchema.safeParse({
      ...validInput,
      issuedAt: "2999-01-01",
      expiresAt: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejects short names", () => {
    expect(certificateInputSchema.safeParse({ ...validInput, holderName: "AB" }).success).toBe(false);
  });
});

describe("document validation", () => {
  it("accepts a PDF within the size limit", () => {
    const file = new File([new Uint8Array(1024)], "diploma.pdf", { type: "application/pdf" });
    expect(validateDocument(file)).toBeNull();
  });

  it("rejects unsupported types", () => {
    const file = new File(["hello"], "notes.txt", { type: "text/plain" });
    expect(validateDocument(file)).toMatch(/Formato no permitido/);
  });

  it("rejects empty files", () => {
    const file = new File([], "empty.pdf", { type: "application/pdf" });
    expect(validateDocument(file)).toMatch(/vacío/);
  });
});

describe("date helpers", () => {
  it("formats date-only input as UTC midnight", () => {
    expect(toIsoDate("2026-07-15")).toBe("2026-07-15T00:00:00.000Z");
  });

  it("detects expired credentials", () => {
    expect(isExpired(null)).toBe(false);
    expect(isExpired("2000-01-01", new Date("2026-01-01"))).toBe(true);
    expect(isExpired("2030-01-01", new Date("2026-01-01"))).toBe(false);
  });
});
