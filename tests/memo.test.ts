import { describe, expect, it } from "vitest";
import { buildMemo, memoMatches, parseMemo, MEMO_PREFIX } from "@/lib/solana/memo";

const ID = "CC-2026-K7M2Q9X4";
const HASH = "9f2c41d8ab7e3c05f19d6b4a2e8c7d31a04f6e92b8c5d3a71e9f0c26b4d8a715";

describe("on-chain memo", () => {
  it("builds a deterministic payload", () => {
    expect(buildMemo(ID, HASH)).toBe(`${MEMO_PREFIX}:${ID}:${HASH}`);
  });

  it("normalizes the certificate id and hash", () => {
    expect(buildMemo(ID.toLowerCase(), HASH.toUpperCase())).toBe(`${MEMO_PREFIX}:${ID}:${HASH}`);
  });

  it("parses a valid memo", () => {
    expect(parseMemo(buildMemo(ID, HASH))).toEqual({ certificateId: ID, sha256: HASH });
  });

  it("rejects malformed memos", () => {
    expect(parseMemo("hola")).toBeNull();
    expect(parseMemo(`${MEMO_PREFIX}:${ID}:short`)).toBeNull();
    expect(parseMemo(`${MEMO_PREFIX}:${ID}`)).toBeNull();
    expect(parseMemo(`${MEMO_PREFIX}:${ID}:${HASH}:extra`)).toBeNull();
  });

  it("compares memos exactly", () => {
    const memo = buildMemo(ID, HASH);
    expect(memoMatches(memo, ID, HASH)).toBe(true);
    expect(memoMatches(memo, ID, HASH.replace("9", "8"))).toBe(false);
    expect(memoMatches(` ${memo} `, ID, HASH)).toBe(true);
  });
});
