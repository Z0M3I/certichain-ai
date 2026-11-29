export const MEMO_PROGRAM_ID = "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr";
export const MEMO_PREFIX = "certichain:v1";

export interface ParsedMemo {
  certificateId: string;
  sha256: string;
}

/** Deterministic on-chain payload for a certificate. */
export function buildMemo(certificateId: string, sha256: string): string {
  return `${MEMO_PREFIX}:${certificateId.toUpperCase()}:${sha256.toLowerCase()}`;
}

export function parseMemo(memo: string): ParsedMemo | null {
  const match = new RegExp(`^${MEMO_PREFIX}:([A-Z0-9-]{3,64}):([a-f0-9]{64})$`).exec(memo.trim());
  if (!match) return null;
  return { certificateId: match[1]!, sha256: match[2]! };
}

export function memoMatches(memo: string, certificateId: string, sha256: string): boolean {
  return memo.trim() === buildMemo(certificateId, sha256);
}
