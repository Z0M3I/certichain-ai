import { describe, expect, it } from "vitest";
import { generateCertificateId, isSha256Hex, safeEqual, sha256Hex } from "@/lib/crypto";
import { base58Decode, base58Encode } from "@/lib/solana/base58";

describe("sha256Hex", () => {
  it("matches the known vector for 'abc'", () => {
    expect(sha256Hex("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });

  it("is deterministic and sensitive to one byte", () => {
    const a = sha256Hex("document-v1");
    const b = sha256Hex("document-v2");
    expect(a).toHaveLength(64);
    expect(a).not.toBe(b);
    expect(sha256Hex("document-v1")).toBe(a);
  });

  it("accepts bytes", () => {
    expect(sha256Hex(new Uint8Array([0x61, 0x62, 0x63]))).toBe(sha256Hex("abc"));
  });
});

describe("generateCertificateId", () => {
  it("uses the expected human-readable format", () => {
    expect(generateCertificateId(new Date("2026-03-01T00:00:00Z"))).toMatch(
      /^CC-2026-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{8}$/,
    );
  });

  it("does not repeat in a small sample", () => {
    const ids = new Set(Array.from({ length: 200 }, () => generateCertificateId()));
    expect(ids.size).toBe(200);
  });
});

describe("helpers", () => {
  it("validates sha256 hex strings", () => {
    expect(isSha256Hex("a".repeat(64))).toBe(true);
    expect(isSha256Hex("A".repeat(64))).toBe(true);
    expect(isSha256Hex("a".repeat(63))).toBe(false);
    expect(isSha256Hex("g".repeat(64))).toBe(false);
  });

  it("compares secrets without throwing on length mismatch", () => {
    expect(safeEqual("correct-horse", "correct-horse")).toBe(true);
    expect(safeEqual("correct-horse", "correct-horsf")).toBe(false);
    expect(safeEqual("short", "a-much-longer-value")).toBe(false);
  });
});

describe("base58", () => {
  it("round-trips arbitrary bytes", () => {
    const bytes = Uint8Array.from({ length: 64 }, (_, index) => (index * 37 + 11) % 256);
    expect(base58Decode(base58Encode(bytes))).toEqual(bytes);
  });

  it("matches a known vector", () => {
    expect(base58Encode(new TextEncoder().encode("hello world"))).toBe("StV1DL6CwTryKyV");
    expect(new TextDecoder().decode(base58Decode("StV1DL6CwTryKyV"))).toBe("hello world");
  });

  it("rejects invalid characters", () => {
    expect(() => base58Decode("0OIl")).toThrow(/Invalid base58/);
  });
});
