"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CircleAlert,
  ExternalLink,
  FileText,
  Fingerprint,
  GraduationCap,
  Link2,
  Loader2,
  LockKeyhole,
  RotateCcw,
  ShieldCheck,
  UploadCloud,
  X,
} from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { NetworkBadge } from "@/components/badges";
import { buttonStyles, Field, inputClass } from "@/components/ui";
import { browserSha256 } from "@/lib/client-hash";
import { cn, formatBytes, formatDate } from "@/lib/utils";

interface IssuedCertificate {
  certificateId: string;
  sha256: string;
  holderName: string;
  institution: string;
  program: string;
  issuedAt: string;
  solanaSignature: string | null;
  solanaNetwork: string;
  status: string;
}

interface RegisterResponse {
  certificate: IssuedCertificate;
  explorerUrl: string | null;
  simulated: boolean;
  error?: { message: string; code?: string; details?: Record<string, string> };
}

const initialForm = {
  holderName: "",
  holderEmail: "",
  institution: "",
  program: "",
  grade: "",
  issuedAt: "",
  expiresAt: "",
  issuerName: "",
};

export function RegisterForm({ demo, today }: { demo: boolean; today: string }) {
  const [form, setForm] = useState({ ...initialForm, issuedAt: today });
  const [file, setFile] = useState<File | null>(null);
  const [fileHash, setFileHash] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [result, setResult] = useState<RegisterResponse | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const set = (key: keyof typeof form) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const selectedFileLabel = useMemo(
    () => (file ? `${file.name} · ${formatBytes(file.size)}` : null),
    [file],
  );

  async function chooseFile(next: File | null) {
    setFile(next);
    setFileHash(null);
    setErrors((current) => ({ ...current, document: "" }));
    if (next) {
      if (next.size > 4 * 1024 * 1024) {
        setErrors((current) => ({ ...current, document: "El archivo supera 4 MB" }));
      }
      try {
        setFileHash(await browserSha256(next));
      } catch {
        setFileHash(null);
      }
    }
  }

  function resetAll() {
    setForm({ ...initialForm, issuedAt: today });
    setFile(null);
    setFileHash(null);
    setErrors({});
    setGlobalError(null);
    setResult(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setErrors({});
    setGlobalError(null);

    try {
      const data = new FormData();
      for (const [key, value] of Object.entries(form)) data.set(key, value);
      if (file) data.set("document", file);

      const response = await fetch("/api/certificates", { method: "POST", body: data });
      const payload = (await response.json()) as RegisterResponse;

      if (!response.ok) {
        if (payload.error?.details) setErrors(payload.error.details);
        setGlobalError(payload.error?.message ?? "No se pudo emitir el certificado");
        return;
      }

      setResult(payload);
    } catch {
      setGlobalError("Error de red. Revisa tu conexión e intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  if (result) {
    const certificate = result.certificate;
    return (
      <div className="animate-fade-in space-y-4">
        <div className="overflow-hidden rounded-3xl border border-emerald-600/25 bg-white shadow-[0_30px_70px_-50px_rgba(8,17,31,0.55)]">
          <div className="flex items-start gap-4 border-b border-emerald-600/15 bg-emerald-500/[0.06] p-6">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-emerald-600 text-white">
              <BadgeCheck className="size-6" />
            </span>
            <div>
              <p className="eyebrow text-emerald-800/70">Emisión completada</p>
              <h2 className="mt-1 font-display text-2xl text-ink">Certificado anclado correctamente</h2>
              <p className="mt-1 text-sm text-ink-soft">
                {result.simulated
                  ? "Guardado en modo demostración: configura SOLANA_ISSUER_SECRET_KEY para anclar en Devnet."
                  : "La transacción fue confirmada en Solana Devnet."}
              </p>
            </div>
          </div>

          <div className="grid gap-6 p-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-emerald-500/12 px-2.5 py-1 text-[0.7rem] font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-600/20">
                  Activo
                </span>
                <NetworkBadge network={certificate.solanaNetwork} />
              </div>
              <p className="mt-4 font-display text-3xl text-ink">{certificate.holderName}</p>
              <p className="mt-1 text-sm text-ink-soft">{certificate.program}</p>
              <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-ink-soft/55">
                    ID público
                  </dt>
                  <dd className="mt-1 flex items-center gap-1 font-mono text-xs text-ink">
                    {certificate.certificateId} <CopyButton value={certificate.certificateId} label="" />
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-ink-soft/55">
                    Emitido
                  </dt>
                  <dd className="mt-1 text-ink">{formatDate(certificate.issuedAt)}</dd>
                </div>
              </dl>
              <div className="mt-5 rounded-xl border border-ink/8 bg-paper/70 p-3">
                <div className="flex items-center justify-between">
                  <p className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-ink-soft/55">
                    Hash SHA-256
                  </p>
                  <CopyButton value={certificate.sha256} />
                </div>
                <p className="mt-1 break-all font-mono text-[0.67rem] text-ink-soft">{certificate.sha256}</p>
              </div>
            </div>

            <div className="space-y-3">
              {result.explorerUrl && (
                <a
                  href={result.explorerUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className={buttonStyles({ className: "w-full" })}
                >
                  <ExternalLink className="size-4" /> Ver transacción en Solana
                </a>
              )}
              <Link
                href={`/verify/${certificate.certificateId}`}
                className={buttonStyles({ variant: "secondary", className: "w-full" })}
              >
                <ShieldCheck className="size-4" /> Abrir página pública
              </Link>
              <button
                type="button"
                onClick={resetAll}
                className={buttonStyles({ variant: "ghost", className: "w-full" })}
              >
                <RotateCcw className="size-4" /> Emitir otro certificado
              </button>
              <p className="text-[0.68rem] leading-relaxed text-ink-soft/70">
                Comparte el ID o el enlace. Cualquier persona puede verificar el documento sin
                acceso al panel.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
      <div className="space-y-5">
        {demo && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-600/20 bg-amber-500/8 px-3.5 py-3 text-xs leading-relaxed text-amber-800">
            <CircleAlert className="mt-0.5 size-4 shrink-0" />
            Modo demostración local: define ADMIN_PASSWORD y AUTH_SECRET para producción. En Vercel
            la emisión queda bloqueada si faltan.
          </div>
        )}

        <section className="rounded-2xl border border-ink/10 bg-white/75 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <GraduationCap className="size-4 text-emerald-700" />
            <h2 className="text-sm font-semibold text-ink">Datos del egresado</h2>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Nombre completo" htmlFor="holderName" error={errors.holderName} className="sm:col-span-2">
              <input
                id="holderName"
                value={form.holderName}
                onChange={set("holderName")}
                className={inputClass}
                placeholder="María Fernanda Ríos"
                required
              />
            </Field>
            <Field label="Correo del titular" htmlFor="holderEmail" hint="opcional" error={errors.holderEmail}>
              <input
                id="holderEmail"
                type="email"
                value={form.holderEmail}
                onChange={set("holderEmail")}
                className={inputClass}
                placeholder="maria@ejemplo.com"
              />
            </Field>
            <Field label="Institución emisora" htmlFor="institution" error={errors.institution}>
              <input
                id="institution"
                value={form.institution}
                onChange={set("institution")}
                className={inputClass}
                placeholder="Universidad de los Andes"
                required
              />
            </Field>
          </div>
        </section>

        <section className="rounded-2xl border border-ink/10 bg-white/75 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <FileText className="size-4 text-emerald-700" />
            <h2 className="text-sm font-semibold text-ink">Programa académico</h2>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Programa o título" htmlFor="program" error={errors.program} className="sm:col-span-2">
              <input
                id="program"
                value={form.program}
                onChange={set("program")}
                className={inputClass}
                placeholder="MSc. en Ciencia de Datos"
                required
              />
            </Field>
            <Field label="Calificación" htmlFor="grade" hint="opcional">
              <input
                id="grade"
                value={form.grade}
                onChange={set("grade")}
                className={inputClass}
                placeholder="Sobresaliente"
              />
            </Field>
            <Field label="Nombre del emisor" htmlFor="issuerName" error={errors.issuerName}>
              <input
                id="issuerName"
                value={form.issuerName}
                onChange={set("issuerName")}
                className={inputClass}
                placeholder="Dra. Ana Torres · Rectoría"
                required
              />
            </Field>
            <Field label="Fecha de emisión" htmlFor="issuedAt" error={errors.issuedAt}>
              <div className="relative">
                <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft/45" />
                <input
                  id="issuedAt"
                  type="date"
                  value={form.issuedAt}
                  max={today}
                  onChange={set("issuedAt")}
                  className={`${inputClass} pl-10`}
                  required
                />
              </div>
            </Field>
            <Field label="Vencimiento" htmlFor="expiresAt" hint="opcional" error={errors.expiresAt}>
              <div className="relative">
                <CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft/45" />
                <input
                  id="expiresAt"
                  type="date"
                  value={form.expiresAt}
                  min={form.issuedAt || today}
                  onChange={set("expiresAt")}
                  className={`${inputClass} pl-10`}
                />
              </div>
            </Field>
          </div>
        </section>

        <section className="rounded-2xl border border-ink/10 bg-white/75 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Fingerprint className="size-4 text-emerald-700" />
              <h2 className="text-sm font-semibold text-ink">Documento original</h2>
            </div>
            <span className="text-[0.65rem] text-ink-soft/60">máx. 4 MB</span>
          </div>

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
              if (dropped) void chooseFile(dropped);
            }}
            className={cn(
              "mt-4 rounded-2xl border-2 border-dashed px-5 py-8 text-center transition",
              dragging ? "border-emerald-600 bg-emerald-500/8" : "border-ink/15 bg-paper/45",
              errors.document && "border-rose-500/50 bg-rose-500/5",
            )}
          >
            <input
              ref={inputRef}
              id="document"
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={(event) => void chooseFile(event.target.files?.[0] ?? null)}
            />
            {file ? (
              <div className="flex flex-col items-center">
                <span className="grid size-11 place-items-center rounded-xl bg-emerald-600 text-white">
                  <FileText className="size-5" />
                </span>
                <p className="mt-2 max-w-full truncate text-sm font-semibold text-ink">{selectedFileLabel}</p>
                <button
                  type="button"
                  onClick={() => void chooseFile(null)}
                  className="mt-2 inline-flex items-center gap-1 text-xs text-ink-soft hover:text-rose-600"
                >
                  <X className="size-3.5" /> Quitar
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <span className="grid size-11 place-items-center rounded-xl bg-ink/5 text-ink">
                  <UploadCloud className="size-5" />
                </span>
                <p className="mt-2 text-sm font-semibold text-ink">
                  Arrastra el PDF o{" "}
                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="text-emerald-700 underline decoration-emerald-600/40 underline-offset-2"
                  >
                    selecciona un archivo
                  </button>
                </p>
                <p className="mt-1 text-[0.7rem] text-ink-soft">PDF, PNG, JPG o WEBP</p>
              </div>
            )}
          </div>
          {errors.document && <p className="mt-2 text-xs font-medium text-rose-600">{errors.document}</p>}

          {fileHash && (
            <div className="mt-3 rounded-xl border border-ink/8 bg-paper/70 p-3">
              <div className="flex items-center justify-between">
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-ink-soft/55">
                  Huella calculada
                </p>
                <CopyButton value={fileHash} />
              </div>
              <p className="mt-1 break-all font-mono text-[0.66rem] text-ink-soft">{fileHash}</p>
            </div>
          )}
          <p className="mt-3 flex items-start gap-1.5 text-[0.68rem] leading-relaxed text-ink-soft/70">
            <LockKeyhole className="mt-0.5 size-3.5 shrink-0" />
            El documento se procesa en memoria. No se almacena el archivo, solo su hash y los
            metadatos.
          </p>
        </section>

        {globalError && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-600/20 bg-rose-500/8 px-3.5 py-3 text-sm text-rose-700">
            <CircleAlert className="mt-0.5 size-4 shrink-0" />
            {globalError}
          </div>
        )}

        <button type="submit" disabled={loading || !file} className={buttonStyles({ size: "lg", className: "w-full" })}>
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" /> Calculando hash y anclando en Solana…
            </>
          ) : (
            <>
              <Link2 className="size-4" /> Emitir y anclar certificado
            </>
          )}
        </button>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-2xl border border-ink/10 bg-ink p-5 text-paper">
          <p className="eyebrow text-emerald-300">Al confirmar</p>
          <ul className="mt-4 space-y-3 text-xs leading-relaxed text-paper/75">
            {[
              "Se calcula el SHA-256 del archivo original.",
              "Se firma una transacción Memo en Solana Devnet.",
              "Se guardan solo metadatos y la prueba on-chain.",
              "Se publica una URL y un QR verificables.",
            ].map((item, index) => (
              <li key={item} className="flex gap-2.5">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-emerald-500/15 font-mono text-[0.6rem] text-emerald-300">
                  {index + 1}
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-ink/10 bg-white/70 p-5">
          <ShieldCheck className="size-5 text-emerald-700" />
          <p className="mt-2 text-sm font-semibold text-ink">Emisión responsable</p>
          <p className="mt-1 text-[0.75rem] leading-relaxed text-ink-soft">
            Solo emite credenciales con consentimiento del titular. Los datos personales se limitan a
            nombre, correo opcional y programa.
          </p>
        </div>

        <Link
          href="/agent"
          className="flex items-center justify-between rounded-2xl border border-ink/10 bg-white/70 px-4 py-3.5 text-xs font-semibold text-ink transition hover:border-ink/25"
        >
          ¿Necesitas ayuda? Habla con el copiloto
          <ArrowRight className="size-4 text-emerald-700" />
        </Link>
      </aside>

    </form>
  );
}
