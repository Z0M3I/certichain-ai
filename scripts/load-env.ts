import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";

/** Loads .env.local then .env for standalone scripts (Next.js loads them itself). */
export function loadEnv() {
  for (const file of [".env.local", ".env"]) {
    if (existsSync(file)) {
      try {
        loadEnvFile(file);
      } catch {
        // Ignore malformed/unsupported env files; values can come from the shell.
      }
    }
  }
}
