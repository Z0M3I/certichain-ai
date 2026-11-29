import {
  Keypair,
  PublicKey,
  Transaction,
  TransactionInstruction,
} from "@solana/web3.js";
import { getEnv, isProduction } from "../env";
import { buildMemo, MEMO_PROGRAM_ID } from "./memo";
import { getConnection, getIssuerKeypair } from "./config";
import type { SolanaNetwork } from "../types";

export interface AnchorResult {
  signature: string | null;
  slot: number | null;
  network: SolanaNetwork;
  memo: string;
  simulated: boolean;
}

export class AnchorUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AnchorUnavailableError";
  }
}

/**
 * Anchors the certificate fingerprint on Solana using the SPL Memo program.
 * The issuer keypair signs a transaction containing
 * `certichain:v1:<certificateId>:<sha256>`, which becomes an immutable,
 * publicly verifiable timestamped proof.
 */
export async function anchorCertificate(input: {
  certificateId: string;
  sha256: string;
}): Promise<AnchorResult> {
  const env = getEnv();
  const memo = buildMemo(input.certificateId, input.sha256);
  const network = env.SOLANA_NETWORK;

  let issuer: Keypair;
  try {
    issuer = getIssuerKeypair();
  } catch {
    if (isProduction() || !env.ALLOW_SIMULATED_ANCHOR) {
      throw new AnchorUnavailableError(
        "El emisor on-chain no está configurado. Define SOLANA_ISSUER_SECRET_KEY para anclar certificados en Solana Devnet.",
      );
    }
    return { signature: null, slot: null, network: "simulated", memo, simulated: true };
  }

  const connection = getConnection();
  const instruction = new TransactionInstruction({
    keys: [{ pubkey: issuer.publicKey, isSigner: true, isWritable: false }],
    programId: new PublicKey(MEMO_PROGRAM_ID),
    data: Buffer.from(memo, "utf8"),
  });

  const latest = await connection.getLatestBlockhash("confirmed");
  const transaction = new Transaction({
    feePayer: issuer.publicKey,
    recentBlockhash: latest.blockhash,
  }).add(instruction);

  transaction.sign(issuer);

  let signature: string;
  try {
    signature = await connection.sendRawTransaction(transaction.serialize(), {
      skipPreflight: false,
      maxRetries: 3,
      preflightCommitment: "confirmed",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (/insufficient|funds|lamports|pay transaction fees|balance/i.test(message)) {
      throw new AnchorUnavailableError(
        "La wallet emisora no tiene SOL en Devnet. Ejecuta `npm run solana:airdrop`.",
      );
    }
    throw new AnchorUnavailableError(`No se pudo enviar la transacción: ${message}`);
  }

  const confirmation = await connection.confirmTransaction(
    { signature, blockhash: latest.blockhash, lastValidBlockHeight: latest.lastValidBlockHeight },
    "confirmed",
  );

  if (confirmation.value.err) {
    throw new AnchorUnavailableError(
      `La transacción fue rechazada por la red: ${JSON.stringify(confirmation.value.err)}`,
    );
  }

  const tx = await connection.getTransaction(signature, {
    commitment: "confirmed",
    maxSupportedTransactionVersion: 0,
  });

  return { signature, slot: tx?.slot ?? null, network, memo, simulated: false };
}
