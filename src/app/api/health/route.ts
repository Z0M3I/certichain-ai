import { getRepository, getStorageBackend } from "@/lib/repository";
import { getSolanaHealth } from "@/lib/solana/health";
import { isAiConfigured } from "@/lib/env";
import { json } from "@/lib/api";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const repository = getRepository();

  const [databaseOk, solana] = await Promise.all([
    repository.healthCheck().catch(() => false),
    getSolanaHealth().catch(() => null),
  ]);

  const services = {
    database: {
      backend: getStorageBackend(),
      ok: databaseOk,
    },
    solana: {
      configured: solana?.configured ?? false,
      reachable: solana?.reachable ?? false,
      network: solana?.network ?? null,
      slot: solana?.slot ?? null,
      latencyMs: solana?.latencyMs ?? null,
    },
    ai: {
      configured: isAiConfigured(),
      provider: "openai",
    },
  };

  const healthy = databaseOk && (solana?.reachable ?? false);

  return json(
    {
      status: healthy ? "ok" : "degraded",
      version: process.env.npm_package_version ?? "0.1.0",
      timestamp: new Date().toISOString(),
      services,
    },
    { status: healthy ? 200 : 503 },
  );
}
