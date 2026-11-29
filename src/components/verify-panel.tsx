"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  FileUp,
  Fingerprint,
  Hash,
  Link2,
  Loader2,
  RotateCcw,
  ScanLine,
  ShieldCheck,
  X,
} from "lucide-react";
import { VerificationBadge, NetworkBadge } from "@/components/badges";
import { CopyButton } from "@/components/copy-button";
import { buttonStyles } from "@/components/ui";
import { cn, formatBytes, formatDate, shortSignature } from "@/lib/utils";
import { browserSha256 } from "@/lib/client-hash";
import type { VerificationResult } from "@/lib/types";

type Tab = "file" | "hash" | "id";

interface ApiResponse {
  status: VerificationResult["status"];
  message: string;
  certificate: (VerificationResult["certificate"] & { holderName?: string }) | null;
  proof: VerificationResult["proof"];
  error?: { message: string; code?: string; details?: Record<string, string> };
}

const tabs: { id: Tab; label: string; icon: typeof FileUp }[] = [
  { id: "file", label: "Subir documento", icon: FileUp },
  { id: "hash", label: "Hash SHA-256", icon: Hash },
  { id: "id", label: "ID del certificado", icon: ScanLine },
];

export function VerifyPanel() {
  const [tab, setTab] = useState<Tab>("file");
  const [file, setFile] = useState<File | null>(null);
  const [hashInput, setHashInput] = useState("");
  const [idInput, setIdInput] = useState("");
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [clientHash, setClientHash] = useState<string | null>(null);
  const [result, setResult] = useState<ApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const reset = useCallback(() => {
    setFile(null);
    setHashInput("");
    setIdInput("");
    setClientHash(null);
    setResult(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  }, []);

  async function pickFile(next: File | null) {
    setFile(next);
    setResult(null);
    setError(null);
    setClientHash(null);
    if (next) {
      try {
        setClientHash(await browserSha256(next));
      } catch {
        setClientHash(null);
      }
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      let response: Response;
      if (tab === "file") {
        if (!file) {
          setError("Selecciona un documento PDF o imagen");
          setLoading(false);
          return;
        }
        const formData = new FormData();
        formData.set("document", file);
        response = await fetch("/api/verify", { method: "POST", body: formData });
      } else {
        const body =
          tab === "hash" ? { sha256: hashInput.trim() } : { certificateId: idInput.trim() };
        response = await fetch("/api/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      }

      const data = (await response.json()) as ApiResponse;
      if (!response.ok) {
        setError(data.error?.message ?? "No se pudo completar la verificación");
      } else {
        setResult(data);
      }
    } catch {
      setError("Error de red. Revisa tu conexión e intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  const canSubmit =
    tab === "file" ? Boolean(file) : tab === "hash" ? hashInput.trim().length === 64 : idInput.trim().length >= 3;

  if (result) {
    const valid = result.status === "verified";
    const certificate = result.certificate;
    return (
      <div className="animate-fade-in">
        <div
          className={cn(
            "overflow-hidden rounded-3xl border bg-white shadow-[0_30px_70px_-50px_rgba(8,17,31,0.55)]",
            valid ? "border-emerald-600/25" : "border-ink/12",
          )}
        >
          <div
            className={cn(
              "flex flex-col gap-4 border-b p-6 sm:flex-row sm:items-start sm:justify-between sm:p-7",
              valid ? "border-emerald-600/15 bg-emerald-500/[0.055]" : "border-ink/8 bg-ink/[0.025]",
            )}
          >
            <div className="flex gap-4">
              <span
                className={cn(
                  "grid size-12 shrink-0 place-items-center rounded-2xl",
                  valid ? "bg-emerald-600 text-white" : "bg-ink/8 text-ink",
                )}
              >
                {valid ? <ShieldCheck className="size-6" /> : <CircleAlert className="size-6" />}
              </span>
              <div>
                <VerificationBadge status={result.status} />
                <h2 className="mt-2.5 font-display text-2xl leading-tight text-ink">
                  {valid ? "Credencial auténtica" : "No se pudo confirmar la credencial"}
                </h2>
                <p className="mt-1 max-w-lg text-sm leading-relaxed text-ink-soft">{result.message}</p>
              </div>
            </div>
            <button type="button" onClick={reset} className={buttonStyles({ variant: "secondary", size: "sm" })}>
              <RotateCcw className="size-3.5" /> Verificar otro
            </button>
          </div>

          {certificate && (
            <div className="grid gap-6 p-6 sm:p-7 lg:grid-cols-[1.15fr_0.85fr]">
              <div>
                <p className="eyebrow text-ink-soft/60">Titular</p>
                <p className="mt-1.5 font-display text-3xl text-ink">{certificate.holderName}</p>
                <p className="mt-1 text-sm text-ink-soft">{certificate.program}</p>

                <dl className="mt-6 grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
                  {[
                    { label: "Institución", value: certificate.institution },
                    { label: "Emisor", value: certificate.issuerName },
                    { label: "Fecha de emisión", value: formatDate(certificate.issuedAt) },
                    { label: "Vencimiento", value: certificate.expiresAt ? formatDate(certificate.expiresAt) : "Sin vencimiento" },
                    { label: "Calificación", value: certificate.grade ?? "No registrada" },
                    { label: "ID público", value: certificate.certificateId, mono: true },
                  ].map((row) => (
                    <div key={row.label}>
                      <dt className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-ink-soft/55">
                        {row.label}
                      </dt>
                      <dd className={cn("mt-1 text-ink", row.mono && "font-mono text-xs")}>{row.value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-6 rounded-xl border border-ink/8 bg-paper/70 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-ink-soft/55">
                      Huella SHA-256
                    </p>
                    <CopyButton value={certificate.sha256} />
                  </div>
                  <p className="mt-1 break-all font-mono text-[0.68rem] leading-relaxed text-ink-soft">
                    {certificate.sha256}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl border border-ink/8 bg-paper/60 p-4">
                  <div className="flex items-center justify-between">
                    <p className="flex items-center gap-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-ink-soft/60">
                      <Link2 className="size-3.5" /> Prueba on-chain
                    </p>
                    <NetworkBadge network={result.proof?.network ?? certificate.solanaNetwork} />
                  </div>
                  <dl className="mt-3 space-y-2.5 text-xs">
                    <div className="flex justify-between gap-3">
                      <dt className="text-ink-soft">Firma</dt>
                      <dd className="font-mono text-ink">
                        {shortSignature(result.proof?.signature ?? certificate.solanaSignature)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-ink-soft">Slot</dt>
                      <dd className="font-mono text-ink">{result.proof?.slot ?? certificate.solanaSlot ?? "—"}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-ink-soft">Comprobado en red</dt>
                      <dd className="font-medium text-ink">{result.proof?.checked ? "Sí" : "No"}</dd>
                    </div>
                  </dl>
                  {result.proof?.explorerUrl && (
                    <a
                      href={result.proof.explorerUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-ink px-3 py-2 text-xs font-semibold text-paper transition hover:bg-ink-800"
                    >
                      Ver transacción en Solana <ArrowRight className="size-3.5" />
                    </a>
                  )}
                </div>

                <Link
                  href={`/verify/${certificate.certificateId}`}
                  className="flex items-center justify-between rounded-2xl border border-ink/10 bg-white px-4 py-3.5 text-sm font-semibold text-ink transition hover:border-ink/25"
                >
                  Página pública de la credencial
                  <ArrowRight className="size-4 text-emerald-700" />
                </Link>

                <p className="flex items-start gap-2 text-[0.7rem] leading-relaxed text-ink-soft/70">
                  <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
                  La comprobación compara el hash del archivo con el memo firmado en Solana. No se
                  almacena tu documento.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-ink/12 bg-white/85 shadow-[0_30px_70px_-50px_rgba(8,17,31,0.55)] backdrop-blur">
      <div className="flex gap-1 border-b border-ink/8 bg-paper/60 p-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setTab(item.id);
              setError(null);
            }}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-[0.78rem] font-semibold transition",
              tab === item.id ? "bg-white text-ink shadow-sm ring-1 ring-ink/8" : "text-ink-soft hover:text-ink",
            )}
          >
            <item.icon className="size-4" />
            <span className="hidden sm:inline">{item.label}</span>
            <span className="sm:hidden">{item.id === "file" ? "Archivo" : item.id === "hash" ? "Hash" : "ID"}</span>
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="p-6 sm:p-7">
        {tab === "file" && (
          <div>
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                const dropped = event.dataTransfer.files?.[0];
                if (dropped) void pickFile(dropped);
              }}
              className={cn(
                "relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition",
                dragging
                  ? "border-emerald-600 bg-emerald-500/8"
                  : "border-ink/15 bg-paper/50 hover:border-ink/30",
              )}
            >
              <input
                ref={inputRef}
                id="verification-document"
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={(event) => void pickFile(event.target.files?.[0] ?? null)}
              />
              {file ? (
                <>
                  <span className="grid size-12 place-items-center rounded-2xl bg-emerald-600 text-white">
                    <Fingerprint className="size-6" />
                  </span>
                  <p className="mt-3 max-w-full truncate text-sm font-semibold text-ink">{file.name}</p>
                  <p className="mt-0.5 text-xs text-ink-soft">{formatBytes(file.size)}</p>
                  <button
                    type="button"
                    onClick={() => void pickFile(null)}
                    className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-ink-soft hover:text-rose-600"
                  >
                    <X className="size-3.5" /> Quitar archivo
                  </button>
                </>
              ) : (
                <>
                  <span className="grid size-12 place-items-center rounded-2xl bg-ink/5 text-ink">
                    <FileUp className="size-6" />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-ink">
                    Arrastra el certificado o{" "}
                    <button
                      type="button"
                      onClick={() => inputRef.current?.click()}
                      className="text-emerald-700 underline decoration-emerald-600/40 underline-offset-2 hover:decoration-emerald-600"
                    >
                      selecciona un archivo
                    </button>
                  </p>
                  <p className="mt-1 text-xs text-ink-soft">PDF, PNG, JPG o WEBP · máximo 4 MB</p>
                </>
              )}
            </div>

            {clientHash && (
              <div className="mt-4 rounded-xl border border-ink/8 bg-paper/70 p-3">
                <div className="flex items-center justify-between">
                  <p className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-ink-soft/55">
                    Hash calculado en tu navegador
                  </p>
                  <CopyButton value={clientHash} />
                </div>
                <p className="mt-1 break-all font-mono text-[0.66rem] text-ink-soft">{clientHash}</p>
              </div>
            )}
          </div>
        )}

        {tab === "hash" && (
          <div>
            <label htmlFor="hash-input" className="text-[0.8rem] font-semibold text-ink">
              Hash SHA-256 del documento
            </label>
            <input
              id="hash-input"
              value={hashInput}
              onChange={(event) => setHashInput(event.target.value)}
              placeholder="9f2c41d8ab7e3c05…"
              spellCheck={false}
              className="mt-2 h-12 w-full rounded-xl border border-ink/12 bg-white px-3.5 font-mono text-sm text-ink outline-none transition placeholder:text-ink-soft/35 focus:border-emerald-600/50 focus:ring-4 focus:ring-emerald-500/10"
            />
            <p className="mt-2 text-xs text-ink-soft">
              64 caracteres hexadecimales. Puedes obtenerlo con{" "}
              <code className="rounded bg-ink/5 px-1 py-0.5 font-mono text-[0.7rem]">sha256sum archivo.pdf</code>.
            </p>
          </div>
        )}

        {tab === "id" && (
          <div>
            <label htmlFor="id-input" className="text-[0.8rem] font-semibold text-ink">
              Identificador público
            </label>
            <input
              id="id-input"
              value={idInput}
              onChange={(event) => setIdInput(event.target.value.toUpperCase())}
              placeholder="CC-2026-K7M2Q9X4"
              spellCheck={false}
              className="mt-2 h-12 w-full rounded-xl border border-ink/12 bg-white px-3.5 font-mono text-sm uppercase text-ink outline-none transition placeholder:text-ink-soft/35 focus:border-emerald-600/50 focus:ring-4 focus:ring-emerald-500/10"
            />
            <p className="mt-2 text-xs text-ink-soft">
              Lo encontrarás impreso en el certificado o en su código QR.
            </p>
          </div>
        )}

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-600/20 bg-rose-500/8 px-3.5 py-3 text-sm text-rose-700">
            <CircleAlert className="mt-0.5 size-4 shrink-0" />
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !canSubmit}
          className={cn(buttonStyles({ size: "lg" }), "mt-5 w-full")}
        >
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" /> Verificando en Solana…
            </>
          ) : (
            <>
              <ShieldCheck className="size-4" /> Verificar autenticidad
            </>
          )}
        </button>

        <p className="mt-3 text-center text-[0.68rem] text-ink-soft/70">
          El archivo se procesa en memoria y no se almacena. Solo se compara su huella.
        </p>
      </form>
    </div>
  );
}
