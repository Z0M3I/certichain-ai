import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getEnv } from "../env";
import { isExpired } from "../validation";
import type {
  CertificateRecord,
  CertificateRepository,
  CertificateStats,
  CertificateStatus,
  NewCertificateRecord,
  SolanaNetwork,
} from "../types";

type Row = {
  id: string;
  certificate_id: string;
  sha256: string;
  holder_name: string;
  holder_email: string | null;
  institution: string;
  program: string;
  grade: string | null;
  issued_at: string;
  expires_at: string | null;
  status: CertificateStatus;
  issuer_name: string;
  solana_signature: string | null;
  solana_slot: number | null;
  solana_network: SolanaNetwork;
  metadata: CertificateRecord["metadata"];
  created_at: string;
  updated_at: string;
};

const globalClient = globalThis as unknown as { __certichainSupabase?: SupabaseClient };

function client(): SupabaseClient {
  if (globalClient.__certichainSupabase) return globalClient.__certichainSupabase;
  const env = getEnv();
  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Supabase is not configured");
  }
  globalClient.__certichainSupabase = createClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  return globalClient.__certichainSupabase;
}

function fromRow(row: Row): CertificateRecord {
  return {
    id: row.id,
    certificateId: row.certificate_id,
    sha256: row.sha256,
    holderName: row.holder_name,
    holderEmail: row.holder_email,
    institution: row.institution,
    program: row.program,
    grade: row.grade,
    issuedAt: row.issued_at,
    expiresAt: row.expires_at,
    status: row.status,
    issuerName: row.issuer_name,
    solanaSignature: row.solana_signature,
    solanaSlot: row.solana_slot,
    solanaNetwork: row.solana_network,
    metadata: row.metadata,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toRow(record: NewCertificateRecord) {
  return {
    certificate_id: record.certificateId,
    sha256: record.sha256,
    holder_name: record.holderName,
    holder_email: record.holderEmail,
    institution: record.institution,
    program: record.program,
    grade: record.grade,
    issued_at: record.issuedAt,
    expires_at: record.expiresAt,
    status: record.status,
    issuer_name: record.issuerName,
    solana_signature: record.solanaSignature,
    solana_slot: record.solanaSlot,
    solana_network: record.solanaNetwork,
    metadata: record.metadata,
  };
}

export class SupabaseCertificateRepository implements CertificateRepository {
  private db(): SupabaseClient {
    return client();
  }

  async create(record: NewCertificateRecord): Promise<CertificateRecord> {
    const { data, error } = await this.db()
      .from("certificates")
      .insert(toRow(record))
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") throw new Error("DUPLICATE_HASH");
      throw new Error(`Supabase insert failed: ${error.message}`);
    }
    return fromRow(data as Row);
  }

  async findById(id: string): Promise<CertificateRecord | null> {
    const { data, error } = await this.db()
      .from("certificates")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(`Supabase query failed: ${error.message}`);
    return data ? fromRow(data as Row) : null;
  }

  async findByCertificateId(certificateId: string): Promise<CertificateRecord | null> {
    const { data, error } = await this.db()
      .from("certificates")
      .select("*")
      .ilike("certificate_id", certificateId.trim())
      .maybeSingle();
    if (error) throw new Error(`Supabase query failed: ${error.message}`);
    return data ? fromRow(data as Row) : null;
  }

  async findByHash(sha256: string): Promise<CertificateRecord | null> {
    const { data, error } = await this.db()
      .from("certificates")
      .select("*")
      .eq("sha256", sha256.trim().toLowerCase())
      .maybeSingle();
    if (error) throw new Error(`Supabase query failed: ${error.message}`);
    return data ? fromRow(data as Row) : null;
  }

  async list(limit = 20): Promise<CertificateRecord[]> {
    const { data, error } = await this.db()
      .from("certificates")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw new Error(`Supabase query failed: ${error.message}`);
    return (data as Row[]).map(fromRow);
  }

  async updateStatus(id: string, status: CertificateStatus): Promise<CertificateRecord | null> {
    const { data, error } = await this.db()
      .from("certificates")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw new Error(`Supabase update failed: ${error.message}`);
    return data ? fromRow(data as Row) : null;
  }

  async stats(): Promise<CertificateStats> {
    const db = this.db();
    const today = new Date().toISOString().slice(0, 10);
    const [total, active, revoked, expired, anchored, last] = await Promise.all([
      db.from("certificates").select("id", { count: "exact", head: true }),
      db.from("certificates").select("id", { count: "exact", head: true }).eq("status", "active"),
      db.from("certificates").select("id", { count: "exact", head: true }).eq("status", "revoked"),
      db
        .from("certificates")
        .select("id", { count: "exact", head: true })
        .or(`status.eq.expired,and(status.eq.active,expires_at.lt.${today})`),
      db
        .from("certificates")
        .select("id", { count: "exact", head: true })
        .not("solana_signature", "is", null)
        .neq("solana_network", "simulated"),
      db.from("certificates").select("created_at").order("created_at", { ascending: false }).limit(1),
    ]);

    for (const result of [total, active, revoked, expired, anchored, last]) {
      if (result.error) throw new Error(`Supabase stats failed: ${result.error.message}`);
    }

    return {
      total: total.count ?? 0,
      active: active.count ?? 0,
      revoked: revoked.count ?? 0,
      expired: expired.count ?? 0,
      anchored: anchored.count ?? 0,
      lastIssuedAt: last.data?.[0]?.created_at ?? null,
    };
  }

  async healthCheck(): Promise<boolean> {
    const { error } = await this.db().from("certificates").select("id", { head: true }).limit(1);
    return !error;
  }
}

export { isExpired };
