import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import { getEnv } from "../env";
import { base58Decode } from "./base58";

const globalConnection = globalThis as unknown as { __certichainConnection?: Connection };

export function getConnection(): Connection {
  if (globalConnection.__certichainConnection) return globalConnection.__certichainConnection;
  const env = getEnv();
  const connection = new Connection(env.SOLANA_RPC_URL, {
    commitment: "confirmed",
    disableRetryOnRateLimit: false,
  });
  globalConnection.__certichainConnection = connection;
  return connection;
}

/**
 * Accepts a base58 secret key, a base64 string or a JSON byte array. These are
 * the three formats produced by common Solana tooling.
 */
export function decodeSecretKey(raw: string): Uint8Array {
  const value = raw.trim();

  if (value.startsWith("[")) {
    const parsed = JSON.parse(value) as unknown;
    if (!Array.isArray(parsed) || parsed.some((n) => typeof n !== "number")) {
      throw new Error("SOLANA_ISSUER_SECRET_KEY JSON must be an array of numbers");
    }
    return Uint8Array.from(parsed as number[]);
  }

  if (/^[0-9]+(,[0-9]+){31,}$/.test(value)) {
    return Uint8Array.from(value.split(",").map((n) => Number(n.trim())));
  }

  try {
    return base58Decode(value);
  } catch {
    const decoded = Buffer.from(value, "base64");
    if (decoded.length === 64) return Uint8Array.from(decoded);
    throw new Error("SOLANA_ISSUER_SECRET_KEY has an unsupported format");
  }
}

export function getIssuerKeypair(): Keypair {
  const env = getEnv();
  if (!env.SOLANA_ISSUER_SECRET_KEY) {
    throw new Error("SOLANA_ISSUER_SECRET_KEY is not configured");
  }
  const bytes = decodeSecretKey(env.SOLANA_ISSUER_SECRET_KEY);
  if (bytes.length !== 64) {
    throw new Error("SOLANA_ISSUER_SECRET_KEY must decode to 64 bytes");
  }
  return Keypair.fromSecretKey(bytes);
}

export function getIssuerPublicKey(): string | null {
  try {
    return getIssuerKeypair().publicKey.toBase58();
  } catch {
    return null;
  }
}

export function explorerTxUrl(signature: string, network: string): string | null {
  if (network === "devnet") return `https://explorer.solana.com/tx/${signature}?cluster=devnet`;
  if (network === "mainnet-beta") return `https://explorer.solana.com/tx/${signature}`;
  return null;
}

export function explorerAddressUrl(address: string, network: string): string {
  const suffix = network === "devnet" ? "?cluster=devnet" : "";
  return `https://explorer.solana.com/address/${address}${suffix}`;
}

export function isPublicKey(value: string): boolean {
  try {
    new PublicKey(value);
    return true;
  } catch {
    return false;
  }
}
