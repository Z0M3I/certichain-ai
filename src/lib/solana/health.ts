import { PublicKey } from "@solana/web3.js";
import { getConnection, getIssuerPublicKey } from "./config";
import { getEnv } from "../env";

export interface SolanaHealth {
  configured: boolean;
  reachable: boolean;
  network: string;
  rpcUrl: string;
  slot: number | null;
  issuer: string | null;
  latencyMs: number | null;
  error?: string;
}

export async function getSolanaHealth(): Promise<SolanaHealth> {
  const env = getEnv();
  const started = Date.now();
  const health: SolanaHealth = {
    configured: Boolean(env.SOLANA_ISSUER_SECRET_KEY),
    reachable: false,
    network: env.SOLANA_NETWORK,
    rpcUrl: env.SOLANA_RPC_URL,
    slot: null,
    issuer: getIssuerPublicKey(),
    latencyMs: null,
  };

  try {
    const connection = getConnection();
    health.slot = await connection.getSlot("confirmed");
    health.latencyMs = Date.now() - started;
    health.reachable = true;
  } catch (error) {
    health.error = error instanceof Error ? error.message : "RPC unreachable";
  }

  return health;
}

export async function assertIssuerFunded(): Promise<{ address: string; lamports: number }> {
  const issuer = getIssuerPublicKey();
  if (!issuer) throw new Error("SOLANA_ISSUER_SECRET_KEY is not configured");
  const connection = getConnection();
  const lamports = await connection.getBalance(new PublicKey(issuer));
  return { address: issuer, lamports };
}
