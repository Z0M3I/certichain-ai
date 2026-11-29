import type {
  CertificateRecord,
  CertificateRepository,
  CertificateStats,
  CertificateStatus,
  NewCertificateRecord,
} from "../types";
import { isExpired } from "../validation";

interface MemoryStore {
  records: Map<string, CertificateRecord>;
}

const globalStore = globalThis as unknown as { __certichainStore?: MemoryStore };

function store(): MemoryStore {
  if (!globalStore.__certichainStore) {
    globalStore.__certichainStore = { records: new Map() };
  }
  return globalStore.__certichainStore;
}

/** Test helper: clears the in-memory store. */
export function clearMemoryStore() {
  store().records.clear();
}

/**
 * In-memory repository used for local development, tests and previews without
 * Supabase. Data is lost on restart and is not shared between serverless
 * instances — production must configure Supabase.
 */
export class MemoryCertificateRepository implements CertificateRepository {
  async create(record: NewCertificateRecord): Promise<CertificateRecord> {
    const records = store().records;
    for (const existing of records.values()) {
      if (existing.sha256 === record.sha256) {
        throw new Error("DUPLICATE_HASH");
      }
      if (existing.certificateId === record.certificateId) {
        throw new Error("DUPLICATE_CERTIFICATE_ID");
      }
    }

    const now = new Date().toISOString();
    const created: CertificateRecord = {
      ...record,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    records.set(created.id, created);
    return structuredClone(created);
  }

  async findById(id: string): Promise<CertificateRecord | null> {
    const record = store().records.get(id);
    return record ? structuredClone(record) : null;
  }

  async findByCertificateId(certificateId: string): Promise<CertificateRecord | null> {
    const normalized = certificateId.trim().toUpperCase();
    for (const record of store().records.values()) {
      if (record.certificateId.toUpperCase() === normalized) {
        return structuredClone(record);
      }
    }
    return null;
  }

  async findByHash(sha256: string): Promise<CertificateRecord | null> {
    const normalized = sha256.trim().toLowerCase();
    for (const record of store().records.values()) {
      if (record.sha256 === normalized) return structuredClone(record);
    }
    return null;
  }

  async list(limit = 20): Promise<CertificateRecord[]> {
    return [...store().records.values()]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit)
      .map((record) => structuredClone(record));
  }

  async updateStatus(id: string, status: CertificateStatus): Promise<CertificateRecord | null> {
    const record = store().records.get(id);
    if (!record) return null;
    record.status = status;
    record.updatedAt = new Date().toISOString();
    return structuredClone(record);
  }

  async stats(): Promise<CertificateStats> {
    const records = [...store().records.values()];
    const now = new Date();
    return {
      total: records.length,
      active: records.filter((r) => r.status === "active" && !isExpired(r.expiresAt, now)).length,
      revoked: records.filter((r) => r.status === "revoked").length,
      expired: records.filter(
        (r) => r.status === "expired" || (r.status === "active" && isExpired(r.expiresAt, now)),
      ).length,
      anchored: records.filter(
        (r) => r.solanaSignature !== null && r.solanaNetwork !== "simulated",
      ).length,
      lastIssuedAt:
        records.length === 0
          ? null
          : records.reduce((latest, r) => (r.createdAt > latest ? r.createdAt : latest), ""),
    };
  }

  async healthCheck(): Promise<boolean> {
    return true;
  }
}
