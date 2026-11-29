import { isSupabaseConfigured } from "./env";
import { MemoryCertificateRepository } from "./repositories/memory";
import { SupabaseCertificateRepository } from "./repositories/supabase";
import type { CertificateRepository } from "./types";

let repository: CertificateRepository | null = null;

export function getRepository(): CertificateRepository {
  if (repository) return repository;
  repository = isSupabaseConfigured()
    ? new SupabaseCertificateRepository()
    : new MemoryCertificateRepository();
  return repository;
}

export function getStorageBackend(): "supabase" | "memory" {
  return isSupabaseConfigured() ? "supabase" : "memory";
}

/** Test helper: clears the singleton so tests can swap backends. */
export function resetRepository() {
  repository = null;
}
