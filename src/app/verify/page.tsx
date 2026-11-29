import type { Metadata } from "next";
import { BrainCircuit, FileSearch, Fingerprint, Link2, ScanLine, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { VerifyPanel } from "@/components/verify-panel";

export const metadata: Metadata = {
  title: "Verificar un certificado",
  description:
    "Sube el documento original, su hash SHA-256 o el ID público para comprobar la autenticidad de una credencial en Solana.",
};

const points = [
  {
    icon: Fingerprint,
    title: "El archivo se procesa en memoria",
    text: "No guardamos tu PDF. Calculamos su hash y lo comparamos con el registro emitido.",
  },
  {
    icon: Link2,
    title: "La cadena es la fuente de verdad",
    text: "Releemos la transacción Memo en Solana para confirmar que el sello sigue intacto.",
  },
  {
    icon: ScanLine,
    title: "También por ID o QR",
    text: "Cada credencial tiene un identificador público y una página verificable para compartir.",
  },
];

export default function VerifyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="relative flex-1 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-blueprint opacity-50 mask-fade" />
        <div className="pointer-events-none absolute -left-32 top-0 size-[26rem] rounded-full bg-emerald-300/20 blur-[110px]" />

        <div className="container-page relative py-14 lg:py-20">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-16">
            <div className="lg:sticky lg:top-24">
              <p className="eyebrow text-emerald-700">Verificación pública</p>
              <h1 className="mt-3 font-display text-[2.9rem] leading-[1.02] tracking-tight text-balance sm:text-5xl">
                ¿Este título es <span className="italic">real</span>?
              </h1>
              <p className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-ink-soft">
                Comprueba en segundos si una credencial fue emitida por una institución y sigue
                vigente. No necesitas cuenta ni permisos.
              </p>

              <div className="mt-8 flex items-start gap-3 rounded-2xl border border-ink/10 bg-white/60 p-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-emerald-500/10 text-emerald-700">
                  <ShieldCheck className="size-4.5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">Verificación gratuita y anónima</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
                    No registramos quién consulta ni el contenido del documento.
                  </p>
                </div>
              </div>

              <ul className="mt-8 space-y-5">
                {points.map((point) => (
                  <li key={point.title} className="flex gap-3">
                    <point.icon className="mt-0.5 size-4 shrink-0 text-emerald-700" />
                    <div>
                      <p className="text-sm font-semibold text-ink">{point.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">{point.text}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-3 border-t border-ink/8 pt-6">
                <a
                  href="/agent"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:text-emerald-900"
                >
                  <BrainCircuit className="size-4" /> ¿Dudas? Pregunta al copiloto
                </a>
                <a
                  href="/register"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-soft hover:text-ink"
                >
                  <FileSearch className="size-4" /> Soy una institución
                </a>
              </div>
            </div>

            <VerifyPanel />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
