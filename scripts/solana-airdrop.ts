import { Connection, Keypair, LAMPORTS_PER_SOL } from "@solana/web3.js";
import { loadEnv } from "./load-env";
import { decodeSecretKey } from "../src/lib/solana/config";

loadEnv();

const raw = process.env.SOLANA_ISSUER_SECRET_KEY;
if (!raw) {
  console.error("SOLANA_ISSUER_SECRET_KEY is not set. Run `npm run solana:keygen` first.");
  process.exit(1);
}

const rpcUrl = process.env.SOLANA_RPC_URL || "https://api.devnet.solana.com";
if (rpcUrl.includes("mainnet")) {
  console.error("Refusing to airdrop on mainnet. This script is Devnet-only.");
  process.exit(1);
}

const keypair = Keypair.fromSecretKey(decodeSecretKey(raw));
const connection = new Connection(rpcUrl, "confirmed");

console.log(`Wallet : ${keypair.publicKey.toBase58()}`);
console.log(`RPC    : ${rpcUrl}`);

const before = await connection.getBalance(keypair.publicKey);
console.log(`Balance: ${(before / LAMPORTS_PER_SOL).toFixed(4)} SOL`);

if (before >= 0.05 * LAMPORTS_PER_SOL) {
  console.log("Balance is sufficient; skipping airdrop.");
  process.exit(0);
}

try {
  const signature = await connection.requestAirdrop(keypair.publicKey, 1 * LAMPORTS_PER_SOL);
  console.log(`Airdrop requested: ${signature}`);
  const latest = await connection.getLatestBlockhash();
  await connection.confirmTransaction(
    { signature, blockhash: latest.blockhash, lastValidBlockHeight: latest.lastValidBlockHeight },
    "confirmed",
  );
  const after = await connection.getBalance(keypair.publicKey);
  console.log(`Confirmed. New balance: ${(after / LAMPORTS_PER_SOL).toFixed(4)} SOL`);
} catch (error) {
  console.error("Airdrop failed:", error instanceof Error ? error.message : error);
  console.error("Devnet faucets are rate-limited. Try https://faucet.solana.com with:");
  console.error(`  ${keypair.publicKey.toBase58()}`);
  process.exit(1);
}
