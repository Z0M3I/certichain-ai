import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock3, GraduationCap, Hash, Link2, Quote, ShieldCheck } from "lucide-react";
import { NetworkBadge, VerificationBadge } from "@/components/badges";
import { CopyButton } from "@/components/copy-button";
import { QrCode } from "@/components/qr-code";
import { buttonStyles } from "@/components/ui";
import { formatDate, shortSignature } from "@/lib/utils";
import type { CertificateRecord, VerificationResult } from "@/lib/types";

export async function CertificateView({
  certificate,
  verification,
  publicUrl,
}: {
  certificate: CertificateRecord;
  verification: VerificationResult;
  publicUrl: string;
}) {
  const revoked = certificate.status === "revoked" || verification.status === "revoked";

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      {/* Diploma */}
      <article className="certificate-paper relative overflow-hidden rounded-[1.75rem] border border-ink/12 p-6 shadow-[0_40px_90px_-60px_rgba(8,17,31,0.6)] sm:p-10">
        <div className="pointer-events-none absolute inset-4 rounded-[1.25rem] border border-gold/25" />
        <div className="pointer-events-none absolute inset-5 rounded-[1.1rem] border border-ink/8" />

        {revoked && (
          <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
            <span className="certificate-watermark rounded-2xl border-4 border-rose-600/25 px-8 py-3 text-4xl font-bold uppercase text-rose-600/25 sm:text-6xl">
              Revocado
            </span>
          </div>
        )}

        <div className="relative flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="grid size-10 place-items-center rounded-full bg-ink text-paper">
              <GraduationCap className="size-5" />
            </span>
            <div>
              <p className="text-[0.58rem] font-bold uppercase tracking-[0.22em] text-ink-soft/60">
                Certificado académico
              </p>
              <p className="text-sm font-semibold text-ink">{certificate.institution}</p>
            </div>
          </div>
          <VerificationBadge status={verification.status} />
        </div>

        <div className="relative mt-12 text-center">
          <p className="text-[0.62rem] font-semibold uppercase tracking-[0.24em] text-ink-soft/55">
            Se certifica que
          </p>
          <h1 className="mt-3 font-display text-4xl leading-tight text-ink sm:text-5xl">
            {certificate.holderName}
          </h1>
          <div className="mx-auto mt-5 h-px w-24 bg-gold/60" />
          <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-ink-soft">
            completó satisfactoriamente el programa de
          </p>
          <p className="mt-1 font-display text-2xl italic text-ink sm:text-3xl">
            {certificate.program}
          </p>
          {certificate.grade && (
            <p className="mt-2 text-xs text-ink-soft">
              Calificación: <strong className="font-semibold text-ink">{certificate.grade}</strong>
            </p>
          )}
        </div>

        <div className="relative mt-12 grid gap-6 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
          <div>
            <p className="text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-ink-soft/55">
              Fecha de emisión
            </p>
            <p className="mt-1 text-sm font-semibold text-ink">{formatDate(certificate.issuedAt)}</p>
            {certificate.expiresAt && (
              <p className="mt-0.5 text-[0.68rem] text-ink-soft">
                Vence el {formatDate(certificate.expiresAt)}
              </p>
            )}
          </div>

          <div className="hidden justify-self-center sm:block">
            <div className="rounded-xl bg-white p-1.5 ring-1 ring-ink/10">
              <QrCode value={publicUrl} size={92} />
            </div>
            <p className="mt-1.5 text-center text-[0.55rem] uppercase tracking-[0.12em] text-ink-soft/50">
              Verificar
            </p>
          </div>

          <div className="sm:text-right">
            <p className="text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-ink-soft/55">
              Emisor autorizado
            </p>
            <p className="mt-1 text-sm font-semibold text-ink">{certificate.issuerName}</p>
            <p className="mt-0.5 font-mono text-[0.62rem] text-ink-soft">{certificate.certificateId}</p>
          </div>
        </div>

        <div className="relative mt-10 flex items-center justify-between gap-4 border-t border-ink/8 pt-4">
          <p className="flex items-center gap-1.5 text-[0.62rem] text-ink-soft/70">
            <ShieldCheck className="size-3.5 text-emerald-700" />
            Documento verificable en Solana {certificate.solanaNetwork}
          </p>
          <p className="hidden font-mono text-[0.58rem] text-ink-soft/45 sm:block">
            certichain.ai
          </p>
        </div>
      </article>

      {/* Verification sidebar */}
      <aside className="space-y-4">
        <div className="rounded-2xl border border-ink/10 bg-white/80 p-5">
          <div className="flex items-center justify-between">
            <p className="eyebrow text-ink-soft/60">Resultado</p>
            <NetworkBadge network={certificate.solanaNetwork} />
          </div>
          <div className="mt-3">
            <VerificationBadge status={verification.status} />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">{verification.message}</p>

          <dl className="mt-4 space-y-2.5 border-t border-ink/8 pt-4 text-xs">
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-1.5 text-ink-soft">
                <Link2 className="size-3.5" /> Firma
              </dt>
              <dd className="font-mono text-ink">
                {shortSignature(verification.proof?.signature ?? certificate.solanaSignature)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-1.5 text-ink-soft">
                <Hash className="size-3.5" /> Slot
              </dt>
              <dd className="font-mono text-ink">
                {verification.proof?.slot ?? certificate.solanaSlot ?? "—"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-1.5 text-ink-soft">
                <CheckCircle2 className="size-3.5" /> On-chain
              </dt>
              <dd className="font-medium text-ink">
                {verification.proof?.checked ? "Comprobado" : "No comprobado"}
              </dd>
            </div>
          </dl>

          {verification.proof?.explorerUrl && (
            <a
              href={verification.proof.explorerUrl}
              target="_blank"
              rel="noreferrer noopener"
              className={buttonStyles({ size: "sm", className: "mt-4 w-full" })}
            >
              Ver en Solana Explorer <ArrowRight className="size-3.5" />
            </a>
          )}
        </div>

        <div className="rounded-2xl border border-ink/10 bg-white/80 p-5">
          <p className="eyebrow text-ink-soft/60">Huella del documento</p>
          <p className="mt-2 break-all font-mono text-[0.66rem] leading-relaxed text-ink-soft">
            {certificate.sha256}
          </p>
          <div className="mt-2 flex items-center justify-between">
            <CopyButton value={certificate.sha256} label="Copiar hash" />
            <CopyButton value={publicUrl} label="Copiar enlace" />
          </div>
        </div>

        <div className="rounded-2xl border border-ink/10 bg-ink p-5 text-paper">
          <Quote className="size-5 text-emerald-400" />
          <p className="mt-2 text-sm leading-relaxed text-paper/80">
            No confíes en una imagen. Compara el hash del documento original o abre la transacción
            en la cadena.
          </p>
          <Link
            href="/verify"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 hover:text-emerald-200"
          >
            Verificar otro documento <ArrowRight className="size-3.5" />
          </Link>
        </div>

        {(certificate.status === "expired" || verification.status === "expired") && (
          <div className="flex items-start gap-2 rounded-2xl border border-amber-600/20 bg-amber-500/8 p-4 text-xs text-amber-800">
            <Clock3 className="mt-0.5 size-4 shrink-0" />
            La vigencia de esta credencial terminó. Contacta a la institución emisora.
          </div>
        )}
      </aside>
    </div>
  );
}

export function CertificateViewFooter() {
  return (
    <div className="mt-8">
      <Link
        href="/verify"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition hover:text-ink"
      >
        <ArrowLeft className="size-4" /> Volver al verificador
      </Link>
    </div>
  );
}
