import { getConnection } from "./config";
import { memoMatches, MEMO_PROGRAM_ID, parseMemo, type ParsedMemo } from "./memo";

export interface ChainVerification {
  ok: boolean;
  memo: string | null;
  parsed: ParsedMemo | null;
  slot: number | null;
  blockTime: number | null;
  error?: string;
}

/**
 * Reads the anchoring transaction back from the chain and validates that it
 * succeeded, was signed through the Memo program, and contains the exact
 * fingerprint stored in the database.
 */
export async function verifyAnchor(
  signature: string,
  expected: { certificateId: string; sha256: string },
): Promise<ChainVerification> {
  const connection = getConnection();

  let transaction;
  try {
    transaction = await connection.getTransaction(signature, {
      commitment: "confirmed",
      maxSupportedTransactionVersion: 0,
    });
  } catch (error) {
    return {
      ok: false,
      memo: null,
      parsed: null,
      slot: null,
      blockTime: null,
      error: error instanceof Error ? error.message : "RPC error",
    };
  }

  if (!transaction) {
    return {
      ok: false,
      memo: null,
      parsed: null,
      slot: null,
      blockTime: null,
      error: "La transacción no existe en la red",
    };
  }

  if (transaction.meta?.err) {
    return {
      ok: false,
      memo: null,
      parsed: null,
      slot: transaction.slot,
      blockTime: transaction.blockTime ?? null,
      error: "La transacción falló on-chain",
    };
  }

  const message = transaction.transaction.message;
  const accountKeys = message.getAccountKeys({
    accountKeysFromLookups: transaction.meta?.loadedAddresses,
  });
  const memoInstruction = message.compiledInstructions.find(
    (instruction) =>
      accountKeys.get(instruction.programIdIndex)?.toBase58() === MEMO_PROGRAM_ID,
  );

  if (!memoInstruction) {
    return {
      ok: false,
      memo: null,
      parsed: null,
      slot: transaction.slot,
      blockTime: transaction.blockTime ?? null,
      error: "La transacción no contiene una instrucción Memo",
    };
  }

  const memo = Buffer.from(memoInstruction.data).toString("utf8");
  const parsed = parseMemo(memo);
  const valid = memoMatches(memo, expected.certificateId, expected.sha256);

  return {
    ok: valid,
    memo,
    parsed,
    slot: transaction.slot,
    blockTime: transaction.blockTime ?? null,
    error: valid ? undefined : "El memo on-chain no coincide con el certificado",
  };
}
