export type CertificateStatus = "active" | "revoked" | "expired";
export type SolanaNetwork = "devnet" | "mainnet-beta" | "simulated";

export interface DocumentMetadata {
  fileName: string;
  fileType: string;
  fileSize: number;
}

export interface CertificateRecord {
  id: string;
  certificateId: string;
  sha256: string;
  holderName: string;
  holderEmail: string | null;
  institution: string;
  program: string;
  grade: string | null;
  issuedAt: string;
  expiresAt: string | null;
  status: CertificateStatus;
  issuerName: string;
  solanaSignature: string | null;
  solanaSlot: number | null;
  solanaNetwork: SolanaNetwork;
  metadata: DocumentMetadata | null;
  createdAt: string;
  updatedAt: string;
}

export interface NewCertificateRecord {
  certificateId: string;
  sha256: string;
  holderName: string;
  holderEmail: string | null;
  institution: string;
  program: string;
  grade: string | null;
  issuedAt: string;
  expiresAt: string | null;
  status: CertificateStatus;
  issuerName: string;
  solanaSignature: string | null;
  solanaSlot: number | null;
  solanaNetwork: SolanaNetwork;
  metadata: DocumentMetadata | null;
}

export interface CertificateStats {
  total: number;
  active: number;
  revoked: number;
  expired: number;
  anchored: number;
  lastIssuedAt: string | null;
}

export type VerificationStatus =
  | "verified"
  | "not_found"
  | "revoked"
  | "expired"
  | "chain_mismatch"
  | "unanchored";

export interface ChainProof {
  signature: string | null;
  slot: number | null;
  network: SolanaNetwork;
  memo: string | null;
  explorerUrl: string | null;
  checked: boolean;
}

export interface VerificationResult {
  status: VerificationStatus;
  certificate: CertificateRecord | null;
  proof: ChainProof | null;
  message: string;
}

export interface CertificateRepository {
  create(record: NewCertificateRecord): Promise<CertificateRecord>;
  findById(id: string): Promise<CertificateRecord | null>;
  findByCertificateId(certificateId: string): Promise<CertificateRecord | null>;
  findByHash(sha256: string): Promise<CertificateRecord | null>;
  list(limit?: number): Promise<CertificateRecord[]>;
  updateStatus(id: string, status: CertificateStatus): Promise<CertificateRecord | null>;
  stats(): Promise<CertificateStats>;
  healthCheck(): Promise<boolean>;
}
