import { ArrowRight, Fingerprint, Link2, ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ButtonLink } from "@/components/ui";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-blueprint opacity-60 mask-fade" />
          <div className="container-page relative py-20 lg:py-28">
            <div className="max-w-3xl">
              <p className="eyebrow text-emerald-700">Solana Devnet · SHA-256 · Agente IA</p>
              <h1 className="mt-4 font-display text-5xl leading-[1.02] tracking-tight text-balance sm:text-6xl">
                Credenciales académicas que nadie puede falsificar.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-soft">
                CertiChain AI convierte cada certificado en una huella SHA-256 y la ancla en
                Solana. La verificación deja de depender de un correo o de una captura de pantalla.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/verify" size="lg">
                  Verificar un certificado <ArrowRight className="size-4" />
                </ButtonLink>
                <ButtonLink href="/register" variant="secondary" size="lg">
                  Emitir credencial
                </ButtonLink>
              </div>
            </div>

            <div className="mt-16 grid gap-4 sm:grid-cols-3">
              {[
                { icon: Fingerprint, title: "Integridad SHA-256", text: "Cualquier alteración cambia la huella." },
                { icon: Link2, title: "Anclaje en Solana", text: "Prueba pública, fechada e inmutable." },
                { icon: ShieldCheck, title: "Verificación abierta", text: "Sin cuentas ni intermediarios." },
              ].map((item) => (
                <div key={item.title} className="rounded-2xl border border-ink/10 bg-white/60 p-5">
                  <item.icon className="size-5 text-emerald-700" />
                  <h2 className="mt-3 text-sm font-semibold text-ink">{item.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-ink-soft">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
