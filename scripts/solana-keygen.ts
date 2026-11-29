import { Keypair } from "@solana/web3.js";
import { base58Encode } from "../src/lib/solana/base58";

const keypair = Keypair.generate();
const secretBase58 = base58Encode(keypair.secretKey);

console.log("");
console.log("CertiChain AI — Solana issuer keypair (Devnet)");
console.log("──────────────────────────────────────────────");
console.log(`Public key : ${keypair.publicKey.toBase58()}`);
console.log("");
console.log("Add ONLY this line to .env.local (and to Vercel):");
console.log("");
console.log(`SOLANA_ISSUER_SECRET_KEY=${secretBase58}`);
console.log("");
console.log("Then fund it with:");
console.log("  npm run solana:airdrop");
console.log("");
console.log("⚠  The secret key is a wallet credential. Never commit it, paste it in an issue,");
console.log("   or expose it to the browser. Store it in Vercel Environment Variables only.");
console.log("");
