import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BrainCircuit, Database, Link2, ShieldCheck, Sparkles, Wrench } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AgentChat } from "@/components/agent-chat";
import { isAiConfigured } from "@/lib/env";

export const metadata: Metadata = {
  title: "Agente IA",
  description:
    "CertiChain Copilot verifica credenciales, consulta estadísticas y revisa Solana usando herramientas reales.",
};

export const dynamic = "force-dynamic";

export default function AgentPage() {
  const aiConfigured = isAiConfigured();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="relative flex-1 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-blueprint opacity-45 mask-fade" />
        <div className="pointer-events-none absolute -right-32 top-0 size-[28rem] rounded-full bg-emerald-300/20 blur-[110px]" />

        <div className="container-page relative py-10 lg:py-14">
          <div className="mb-8 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/70 px-3 py-1.5 text-[0.7rem] font-medium text-ink-soft">
              <Sparkles className="size-3.5 text-emerald-700" />
              {aiConfigured ? "OpenAI · gpt-4o-mini · herramientas" : "Motor local determinista"}
            </div>
            <h1 className="mt-4 font-display text-4xl leading-[1.03] text-ink sm:text-5xl">
              Un copiloto que <span className="italic">comprueba</span>, no adivina.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft">
              El agente consulta Supabase y Solana mediante function calling. Si un certificado no
              existe, lo dice; si existe, devuelve su prueba on-chain.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <AgentChat aiConfigured={aiConfigured} />

            <aside className="space-y-3">
              <div className="rounded-2xl border border-ink/10 bg-white/70 p-5">
                <p className="eyebrow text-ink-soft/60">Herramientas conectadas</p>
                <ul className="mt-3 space-y-3 text-xs">
                  {[
                    { icon: ShieldCheck, title: "verify_certificate", text: "Lee el memo y la transacción en Solana." },
                    { icon: Wrench, title: "lookup_certificate", text: "Busca por ID o hash en la base de datos." },
                    { icon: Database, title: "get_platform_stats", text: "Métricas agregadas en tiempo real." },
                    { icon: Link2, title: "get_solana_status", text: "Slot, red y latencia del RPC." },
                  ].map((tool) => (
                    <li key={tool.title} className="flex gap-2.5">
                      <tool.icon className="mt-0.5 size-3.5 shrink-0 text-emerald-700" />
                      <div>
                        <p className="font-mono text-[0.66rem] font-medium text-ink">{tool.title}</p>
                        <p className="mt-0.5 leading-relaxed text-ink-soft/80">{tool.text}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-ink/10 bg-ink p-5 text-paper">
                <BrainCircuit className="size-5 text-emerald-400" />
                <p className="mt-2 text-sm font-semibold">Sin alucinaciones por diseño</p>
                <p className="mt-1 text-[0.72rem] leading-relaxed text-paper/65">
                  Cada respuesta sobre un certificado proviene de una herramienta. El prompt prohíbe
                  inventar registros o firmas.
                </p>
              </div>

              <div className="rounded-2xl border border-ink/10 bg-white/70 p-5">
                <p className="text-sm font-semibold text-ink">¿Solo quieres verificar?</p>
                <p className="mt-1 text-[0.72rem] leading-relaxed text-ink-soft">
                  Sube el documento directamente y obtén la prueba criptográfica sin conversar.
                </p>
                <Link
                  href="/verify"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:text-emerald-900"
                >
                  Ir al verificador <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
