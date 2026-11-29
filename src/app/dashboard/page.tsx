import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Award,
  Ban,
  BrainCircuit,
  CheckCircle2,
  Database,
  Link2,
  Plus,
  ShieldCheck,
  TriangleAlert,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { StatusToggleButton } from "@/components/status-toggle-button";
import { LogoutButton } from "@/components/logout-button";
import { StatusBadge, NetworkBadge } from "@/components/badges";
import { ButtonLink } from "@/components/ui";
import { requireConsolePage } from "@/lib/page-auth";
import { getRepository, getStorageBackend } from "@/lib/repository";
import { getSolanaHealth } from "@/lib/solana/health";
import { isAiConfigured } from "@/lib/env";
import { formatDate, formatDateTime } from "@/lib/utils";
import type { CertificateStats, CertificateRecord } from "@/lib/types";

export const metadata: Metadata = { title: "Panel de institución" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const mode = await requireConsolePage();
  const canWrite = mode !== "reviewer";

  let stats: CertificateStats | null = null;
  let certificates: CertificateRecord[] = [];
  let dataError = false;

  try {
    const repository = getRepository();
    [stats, certificates] = await Promise.all([repository.stats(), repository.list(25)]);
  } catch {
    dataError = true;
  }

  let solana = null;
  try {
    solana = await getSolanaHealth();
  } catch {
    solana = null;
  }

  const backend = getStorageBackend();
  const aiReady = isAiConfigured();
  const anchorRate =
    stats && stats.total > 0 ? Math.round((stats.anchored / stats.total) * 100) : 0;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        <div className="border-b border-ink/8 bg-white/40">
          <div className="container-page flex flex-wrap items-end justify-between gap-4 py-8">
            <div>
              <div className="flex items-center gap-2">
                <p className="eyebrow text-emerald-700">Consola del emisor</p>
                {mode === "local-demo" && (
                  <span className="rounded-full bg-amber-500/12 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wider text-amber-800 ring-1 ring-inset ring-amber-600/20">
                    demo
                  </span>
                )}
                {mode === "reviewer" && (
                  <span className="rounded-full bg-violet-500/12 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wider text-violet-700 ring-1 ring-inset ring-violet-600/20">
                    jurado · solo lectura
                  </span>
                )}
              </div>
              <h1 className="mt-2 font-display text-4xl leading-tight text-ink">
                Panel de institución
              </h1>
              <p className="mt-1.5 text-sm text-ink-soft">
                Emisión, trazabilidad y salud de la infraestructura en un solo lugar.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {canWrite ? (
                <ButtonLink href="/register" size="sm">
                  <Plus className="size-4" /> Emitir certificado
                </ButtonLink>
              ) : (
                <span className="inline-flex items-center rounded-full border border-violet-600/20 bg-violet-500/10 px-3 py-2 text-xs font-semibold text-violet-700">
                  Modo jurado · solo lectura
                </span>
              )}
              {mode !== "local-demo" && <LogoutButton />}
            </div>
          </div>
        </div>

        <div className="container-page py-8">
          {mode === "reviewer" && (
            <div className="mb-6 flex items-start gap-2 rounded-xl border border-violet-600/20 bg-violet-500/8 px-4 py-3 text-sm text-violet-800">
              <ShieldCheck className="mt-0.5 size-4 shrink-0" />
              Estás en el panel de revisión: puedes consultar certificados y métricas, pero la
              emisión y la revocación están deshabilitadas.
            </div>
          )}
          {dataError && (
            <div className="mb-6 flex items-start gap-2 rounded-xl border border-rose-600/20 bg-rose-500/8 px-4 py-3 text-sm text-rose-700">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" />
              No se pudo leer la base de datos. Revisa Supabase o el estado del sistema.
              <Link href="/api/health" className="ml-auto font-semibold underline">
                Ver estado
              </Link>
            </div>
          )}

          {/* Stats */}
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: "Certificados totales",
                value: stats?.total ?? 0,
                icon: Award,
                note: stats?.lastIssuedAt ? `Último: ${formatDate(stats.lastIssuedAt)}` : "Sin emisiones",
              },
              {
                label: "Credenciales activas",
                value: stats?.active ?? 0,
                icon: CheckCircle2,
                note: "Vigentes y verificables",
              },
              {
                label: "Anclados en Solana",
                value: stats?.anchored ?? 0,
                icon: Link2,
                note: `${anchorRate}% del total`,
              },
              {
                label: "Revocados / vencidos",
                value: (stats?.revoked ?? 0) + (stats?.expired ?? 0),
                icon: Ban,
                note: `${stats?.revoked ?? 0} revocados · ${stats?.expired ?? 0} vencidos`,
              },
            ].map((card) => (
              <div key={card.label} className="rounded-2xl border border-ink/10 bg-white/70 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-ink-soft/65">
                    {card.label}
                  </p>
                  <card.icon className="size-4 text-emerald-700" />
                </div>
                <p className="mt-3 font-display text-4xl leading-none text-ink">{card.value}</p>
                <p className="mt-2 text-[0.7rem] text-ink-soft/70">{card.note}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-[1.55fr_0.45fr]">
            {/* Certificates table */}
            <section className="overflow-hidden rounded-2xl border border-ink/10 bg-white/70">
              <div className="flex items-center justify-between border-b border-ink/8 px-5 py-4">
                <div>
                  <h2 className="text-sm font-semibold text-ink">Certificados recientes</h2>
                  <p className="text-[0.68rem] text-ink-soft/70">Últimas 25 emisiones</p>
                </div>
                <Link
                  href="/verify"
                  className="inline-flex items-center gap-1 text-[0.7rem] font-semibold text-ink-soft hover:text-ink"
                >
                  Verificar <ArrowRight className="size-3.5" />
                </Link>
              </div>

              {certificates.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-ink/5 text-ink">
                    <Award className="size-5" />
                  </span>
                  <p className="mt-4 text-sm font-semibold text-ink">Aún no hay certificados</p>
                  <p className="mx-auto mt-1 max-w-xs text-xs leading-relaxed text-ink-soft">
                    {canWrite
                      ? "Emite la primera credencial para ver aquí su estado, hash y prueba on-chain."
                      : "Aún no hay credenciales emitidas para revisar."}
                  </p>
                  {canWrite && (
                    <ButtonLink href="/register" size="sm" className="mt-5">
                      <Plus className="size-4" /> Emitir el primero
                    </ButtonLink>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left">
                    <thead>
                      <tr className="border-b border-ink/8 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-ink-soft/60">
                        <th className="px-5 py-3">Titular / ID</th>
                        <th className="px-3 py-3">Programa</th>
                        <th className="px-3 py-3">Estado</th>
                        <th className="px-3 py-3">Red</th>
                        <th className="px-3 py-3">Emitido</th>
                        <th className="px-5 py-3 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ink/6">
                      {certificates.map((certificate) => (
                        <tr key={certificate.certificateId} className="text-sm transition hover:bg-paper/60">
                          <td className="px-5 py-3.5">
                            <p className="font-medium text-ink">{certificate.holderName}</p>
                            <p className="font-mono text-[0.65rem] text-ink-soft/60">
                              {certificate.certificateId}
                            </p>
                          </td>
                          <td className="max-w-[190px] px-3 py-3.5">
                            <p className="truncate text-xs text-ink-soft">{certificate.program}</p>
                          </td>
                          <td className="px-3 py-3.5">
                            <StatusBadge status={certificate.status} />
                          </td>
                          <td className="px-3 py-3.5">
                            <NetworkBadge network={certificate.solanaNetwork} />
                          </td>
                          <td className="whitespace-nowrap px-3 py-3.5 text-xs text-ink-soft">
                            {formatDate(certificate.issuedAt)}
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center justify-end gap-3">
                              <Link
                                href={`/verify/${certificate.certificateId}`}
                                className="inline-flex items-center gap-0.5 text-[0.7rem] font-semibold text-emerald-700 hover:text-emerald-800"
                              >
                                Ver <ArrowUpRight className="size-3" />
                              </Link>
                              {canWrite && (
                                <StatusToggleButton
                                  certificateId={certificate.certificateId}
                                  status={certificate.status}
                                />
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Infra */}
            <aside className="space-y-4">
              <div className="rounded-2xl border border-ink/10 bg-ink p-5 text-paper">
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-paper/50">
                    <Activity className="size-3.5" /> Infraestructura
                  </p>
                  <span
                    className={`size-2 rounded-full ${solana?.reachable ? "bg-emerald-400" : "bg-rose-400"}`}
                  />
                </div>

                <dl className="mt-4 space-y-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="flex items-center gap-1.5 text-paper/50">
                      <Link2 className="size-3.5" /> Solana
                    </dt>
                    <dd className="font-medium">
                      {solana?.reachable ? `${solana.network} · OK` : "sin conexión"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-paper/50">Slot</dt>
                    <dd className="font-mono">{solana?.slot?.toLocaleString("es") ?? "—"}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-paper/50">Latencia RPC</dt>
                    <dd className="font-mono">{solana?.latencyMs ? `${solana.latencyMs} ms` : "—"}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="flex items-center gap-1.5 text-paper/50">
                      <Database className="size-3.5" /> Datos
                    </dt>
                    <dd className="font-medium capitalize">{backend}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="flex items-center gap-1.5 text-paper/50">
                      <BrainCircuit className="size-3.5" /> Agente IA
                    </dt>
                    <dd className="font-medium">{aiReady ? "OpenAI" : "offline"}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="flex items-center gap-1.5 text-paper/50">
                      <ShieldCheck className="size-3.5" /> Emisor
                    </dt>
                    <dd className="font-medium">{solana?.issuer ? "configurado" : "no configurado"}</dd>
                  </div>
                </dl>

                <Link
                  href="/api/health"
                  className="mt-5 flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-[0.7rem] font-semibold text-paper/80 transition hover:bg-white/10"
                >
                  Estado detallado <ArrowRight className="size-3.5" />
                </Link>
              </div>

              <div className="rounded-2xl border border-ink/10 bg-white/70 p-5">
                <p className="eyebrow text-ink-soft/60">Actividad</p>
                <p className="mt-2 text-sm font-semibold text-ink">Última emisión</p>
                <p className="mt-0.5 text-xs text-ink-soft">
                  {stats?.lastIssuedAt ? formatDateTime(stats.lastIssuedAt) : "Sin registros"}
                </p>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-ink/8">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-600"
                    style={{ width: `${anchorRate}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[0.65rem] text-ink-soft/70">
                  {anchorRate}% de las credenciales tienen ancla on-chain
                </p>
              </div>

              {!aiReady && (
                <div className="rounded-2xl border border-amber-600/20 bg-amber-500/8 p-4 text-[0.7rem] leading-relaxed text-amber-800">
                  El agente funciona en modo offline. Define <code className="font-mono">OPENAI_API_KEY</code>{" "}
                  para habilitar el razonamiento con función calling.
                </div>
              )}
            </aside>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
