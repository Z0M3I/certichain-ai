import Link from "next/link";
import { Github, ShieldCheck } from "lucide-react";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-ink/10 bg-paper-deep/40">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-ink-soft">
            Infraestructura abierta para credenciales académicas verificables. Hash SHA-256,
            anclaje en Solana y un agente de IA que responde con datos reales.
          </p>
          <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-700/15 bg-emerald-500/8 px-3 py-1.5 text-xs font-medium text-emerald-800">
            <span className="size-1.5 animate-pulse-slow rounded-full bg-emerald-500" />
            Solana Devnet · operativo
          </p>
        </div>

        <div>
          <h4 className="eyebrow text-ink-soft/70">Producto</h4>
          <ul className="mt-4 space-y-3 text-sm">
            <li><Link className="text-ink-soft hover:text-ink" href="/verify">Verificar credencial</Link></li>
            <li><Link className="text-ink-soft hover:text-ink" href="/register">Emitir certificado</Link></li>
            <li><Link className="text-ink-soft hover:text-ink" href="/agent">Agente IA</Link></li>
            <li><Link className="text-ink-soft hover:text-ink" href="/dashboard">Panel emisor</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="eyebrow text-ink-soft/70">Desarrollo</h4>
          <ul className="mt-4 space-y-3 text-sm">
            <li><a className="text-ink-soft hover:text-ink" href="/api/health">Estado del sistema</a></li>
            <li>
              <a
                className="inline-flex items-center gap-1.5 text-ink-soft hover:text-ink"
                href="https://github.com/Z0M3I/certichain-ai"
                target="_blank"
                rel="noreferrer noopener"
              >
                <Github className="size-3.5" /> Repositorio
              </a>
            </li>
            <li><Link className="text-ink-soft hover:text-ink" href="/#arquitectura">Arquitectura</Link></li>
            <li>
              <a className="text-ink-soft hover:text-ink" href="https://explorer.solana.com/?cluster=devnet" target="_blank" rel="noreferrer noopener">
                Solana Explorer
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="eyebrow text-ink-soft/70">Confianza</h4>
          <ul className="mt-4 space-y-3 text-sm text-ink-soft">
            <li className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" />
              Datos minimizados: solo se almacena el hash.
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" />
              Prueba on-chain pública e inmutable.
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" />
              Código auditable en GitHub.
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-ink/8">
        <div className="container-page flex flex-col items-start justify-between gap-3 py-5 text-xs text-ink-soft/80 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} CertiChain AI. Construido sobre Solana Devnet.</p>
          <p className="flex items-center gap-1.5">
            Hecho con Next.js, Supabase y Solana · <span className="font-mono">v0.1.0</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
