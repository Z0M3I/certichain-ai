import { z } from "zod";

const optionalEnv = z.string().trim().optional();

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  ADMIN_PASSWORD: optionalEnv,
  DEMO_PASSWORD: optionalEnv,
  AUTH_SECRET: optionalEnv,
  NEXT_PUBLIC_SUPABASE_URL: optionalEnv,
  SUPABASE_SERVICE_ROLE_KEY: optionalEnv,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: optionalEnv,
  SOLANA_RPC_URL: z.string().url().default("https://api.devnet.solana.com"),
  SOLANA_NETWORK: z.enum(["devnet", "mainnet-beta"]).default("devnet"),
  SOLANA_ISSUER_SECRET_KEY: optionalEnv,
  ALLOW_SIMULATED_ANCHOR: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
  OPENAI_API_KEY: optionalEnv,
  OPENAI_MODEL: z.string().trim().default("gpt-4o-mini"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | null = null;

/**
 * Parses and caches the server environment. Optional secrets are kept as
 * `undefined` so feature checks stay explicit. Called lazily so that builds
 * never require real secrets.
 */
export function getEnv(): ServerEnv {
  if (cached) return cached;

  const parsed = serverEnvSchema.safeParse({
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || undefined,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || undefined,
    DEMO_PASSWORD: process.env.DEMO_PASSWORD || undefined,
    AUTH_SECRET: process.env.AUTH_SECRET || undefined,
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || undefined,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || undefined,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || undefined,
    SOLANA_RPC_URL: process.env.SOLANA_RPC_URL || undefined,
    SOLANA_NETWORK: process.env.SOLANA_NETWORK || undefined,
    SOLANA_ISSUER_SECRET_KEY: process.env.SOLANA_ISSUER_SECRET_KEY || undefined,
    ALLOW_SIMULATED_ANCHOR: process.env.ALLOW_SIMULATED_ANCHOR || undefined,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY || undefined,
    OPENAI_MODEL: process.env.OPENAI_MODEL || undefined,
  });

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  cached = parsed.data;
  return cached;
}

export function isSupabaseConfigured(): boolean {
  const env = getEnv();
  return Boolean(env.NEXT_PUBLIC_SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY);
}

export function isSolanaConfigured(): boolean {
  return Boolean(getEnv().SOLANA_ISSUER_SECRET_KEY);
}

export function isAiConfigured(): boolean {
  return Boolean(getEnv().OPENAI_API_KEY);
}

export function isAuthConfigured(): boolean {
  return Boolean(getEnv().ADMIN_PASSWORD);
}

export function isProduction(): boolean {
  return getEnv().NODE_ENV === "production";
}

export function appUrl(): string {
  return getEnv().NEXT_PUBLIC_APP_URL.replace(/\/+$/, "");
}
