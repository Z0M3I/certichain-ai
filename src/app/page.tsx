import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BrainCircuit,
  Building2,
  CircleCheck,
  Code2,
  Fingerprint,
  Globe2,
  GraduationCap,
  Link2,
  LockKeyhole,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ButtonLink, SectionHeading } from "@/components/ui";
import { getRepository } from "@/lib/repository";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const steps = [
  {
    number: "01",
    title: "La institución emite",
    description:
      "Un emisor autorizado sube el PDF original y los datos del egresado. CertiChain calcula la huella SHA-256 del documento.",
    icon: Building2,
  },
  {
    number: "02",
    title: "Solana lo ancla",
    description:
      "La huella y el ID se escriben en una transacción Memo firmada por la institución. Queda un sello público e inmutable.",
    icon: Link2,
  },
  {
    number: "03",
    title: "Cualquiera verifica",
    description:
      "El empleador sube el mismo archivo. Si el hash coincide y la transacción es válida, la credencial es auténtica.",
    icon: ScanSearch,
  },
];

const features = [
  {
    icon: Fingerprint,
    title: "Integridad SHA-256",
    description:
      "Un solo bit alterado en el documento produce un hash distinto. La manipulación se detecta al instante.",
  },
  {
    icon: Link2,
    title: "Anclaje en Solana",
    description:
      "Transacciones Memo confirmadas en Devnet, con firma, slot y explorador público para cada certificado.",
  },
  {
    icon: BrainCircuit,
    title: "Agente con herramientas",
    description:
      "Un copiloto que consulta la base y la cadena en tiempo real, en lugar de inventar respuestas.",
  },
  {
    icon: Globe2,
    title: "Verificación pública",
    description:
      "Cada certificado tiene una URL y un QR verificables por empleadores, sin crear una cuenta.",
  },
  {
    icon: Building2,
    title: "Panel del emisor",
    description:
      "Emisión, trazabilidad y revocación desde un panel protegido, con métricas de la operación.",
  },
  {
    icon: Code2,
    title: "API abierta",
    description:
      "Endpoints documentados para integrar la verificación en portales de empleo o sistemas académicos.",
  },
];

export default async function HomePage() {
  let stats = { total: 0, anchored: 0, active: 0 };
  try {
    stats = await getRepository().stats();
  } catch {
    // The landing page must stay available even if the database is down.
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* ── Hero ─────────────────────────────────────────── */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-blueprint opacity-70 mask-fade" />
          <div className="pointer-events-none absolute -left-40 top-[-10rem] size-[34rem] rounded-full bg-emerald-300/25 blur-[120px]" />
          <div className="pointer-events-none absolute right-[-10rem] top-24 size-[28rem] rounded-full bg-gold/15 blur-[100px]" />

          <div className="container-page relative grid items-center gap-14 py-16 lg:grid-cols-[1.06fr_0.94fr] lg:gap-10 lg:py-24">
            <div className="animate-fade-up">
              <div className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/70 px-3 py-1.5 text-[0.72rem] font-medium text-ink-soft shadow-sm backdrop-blur">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-50" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                </span>
                Solana Devnet · SHA-256 · Agente IA
              </div>

              <h1 className="mt-6 font-display text-[3.15rem] leading-[0.98] tracking-[-0.02em] text-balance sm:text-6xl lg:text-[4.6rem]">
                Credenciales académicas que{" "}
                <span className="relative italic text-emerald-800">
                  nadie
                  <svg
                    className="absolute -bottom-2 left-0 w-full text-gold"
                    viewBox="0 0 200 10"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path d="M2 7.5C40 2.5 92 2 198 5.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                </span>{" "}
                puede falsificar.
              </h1>

              <p className="mt-7 max-w-xl text-[1.03rem] leading-relaxed text-ink-soft">
                CertiChain AI convierte cada certificado en una huella digital y la ancla en
                Solana. Instituciones, empleadores y egresados verifican la autenticidad en
                segundos, sin correos ni llamadas.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/verify" size="lg">
                  Verificar un certificado
                  <ArrowRight className="size-4" />
                </ButtonLink>
                <ButtonLink href="/register" variant="secondary" size="lg">
                  <Building2 className="size-4" />
                  Emitir credencial
                </ButtonLink>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-[0.8rem] font-medium text-ink-soft">
                <span className="inline-flex items-center gap-1.5">
                  <CircleCheck className="size-4 text-emerald-600" /> Prueba inmutable
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CircleCheck className="size-4 text-emerald-600" /> Sin datos sensibles on-chain
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CircleCheck className="size-4 text-emerald-600" /> Verificación gratuita
                </span>
              </div>
            </div>

            {/* Certificate visual */}
            <div className="relative mx-auto w-full max-w-md animate-fade-up lg:max-w-none [animation-delay:120ms]">
              <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-emerald-300/25 via-transparent to-gold/20 blur-2xl" />
              <div className="relative rotate-[1.4deg] rounded-[1.75rem] border border-ink/10 bg-white p-6 shadow-[0_40px_80px_-40px_rgba(8,17,31,0.45)] transition-transform duration-500 hover:rotate-0 sm:p-7">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-9 place-items-center rounded-full bg-ink text-paper">
                      <GraduationCap className="size-4.5" />
                    </span>
                    <div>
                      <p className="text-[0.6rem] font-bold uppercase tracking-[0.2em] text-ink-soft/70">
                        Certificado oficial
                      </p>
                      <p className="text-xs font-semibold text-ink">Universidad de los Andes</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-1 text-[0.65rem] font-bold text-emerald-800 ring-1 ring-inset ring-emerald-600/20">
                    <BadgeCheck className="size-3.5" /> VERIFICADO
                  </span>
                </div>

                <div className="mt-7 border-y border-dashed border-ink/12 py-6">
                  <p className="text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-ink-soft/60">
                    Se certifica que
                  </p>
                  <p className="mt-1.5 font-display text-3xl leading-tight text-ink">
                    María Fernanda Ríos
                  </p>
                  <p className="mt-2 text-[0.8rem] leading-relaxed text-ink-soft">
                    completó el programa de{" "}
                    <strong className="font-semibold text-ink">MSc. en Ciencia de Datos</strong>{" "}
                    con calificación sobresaliente.
                  </p>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4 text-[0.7rem]">
                  <div>
                    <p className="font-semibold uppercase tracking-[0.14em] text-ink-soft/55">Emitido</p>
                    <p className="mt-1 font-medium text-ink">{formatDate("2026-07-15T00:00:00Z")}</p>
                  </div>
                  <div>
                    <p className="font-semibold uppercase tracking-[0.14em] text-ink-soft/55">ID público</p>
                    <p className="mt-1 font-mono font-medium text-ink">CC-2026-K7M2Q9X4</p>
                  </div>
                </div>

                <div className="mt-5 rounded-xl bg-paper-deep/50 p-3">
                  <p className="text-[0.58rem] font-semibold uppercase tracking-[0.16em] text-ink-soft/60">
                    Huella SHA-256
                  </p>
                  <p className="mt-1 truncate font-mono text-[0.66rem] text-ink-soft">
                    9f2c41d8ab7e3c05f19d6b4a2e8c7d31a04f6e92b8c5d3a71e9f0c26b4d8a715
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-violet-500/12 text-violet-700">
                      <Link2 className="size-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-ink-soft/55">
                        Solana Devnet
                      </p>
                      <p className="truncate font-mono text-[0.66rem] text-ink-soft">
                        5Kd3…8QmZ · slot 418.231
                      </p>
                    </div>
                  </div>
                  <div className="grid size-14 shrink-0 place-items-center rounded-lg bg-white p-1 ring-1 ring-ink/10">
                    <div className="grid size-full grid-cols-5 gap-[2px]">
                      {Array.from({ length: 25 }).map((_, index) => (
                        <span
                          key={index}
                          className={
                            [0, 1, 3, 5, 6, 8, 10, 12, 14, 16, 17, 19, 21, 23, 24].includes(index)
                              ? "rounded-[1px] bg-ink"
                              : "rounded-[1px] bg-transparent"
                          }
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute -left-4 top-24 hidden rounded-xl border border-ink/10 bg-white/95 px-3 py-2 shadow-lg backdrop-blur sm:flex sm:items-center sm:gap-2">
                <Fingerprint className="size-4 text-emerald-600" />
                <div>
                  <p className="text-[0.6rem] font-semibold text-ink">Hash coincidente</p>
                  <p className="text-[0.58rem] text-ink-soft">99.98% de confianza</p>
                </div>
              </div>
              <div className="absolute -right-3 bottom-16 hidden rounded-xl border border-ink/10 bg-ink px-3 py-2 text-paper shadow-xl sm:flex sm:items-center sm:gap-2">
                <Zap className="size-4 text-emerald-400" />
                <div>
                  <p className="text-[0.6rem] font-semibold">Tx confirmada</p>
                  <p className="text-[0.58rem] text-paper/60">0.4 s · Devnet</p>
                </div>
              </div>
            </div>
          </div>

          {/* Stats strip */}
          <div className="container-page relative pb-14">
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-ink/10 bg-ink/10 sm:grid-cols-4">
              {[
                { label: "Certificados emitidos", value: stats.total.toString().padStart(2, "0") },
                { label: "Anclados en Solana", value: stats.anchored.toString().padStart(2, "0") },
                { label: "Credenciales activas", value: stats.active.toString().padStart(2, "0") },
                { label: "Red de verificación", value: "Devnet" },
              ].map((item) => (
                <div key={item.label} className="bg-paper/95 px-5 py-5">
                  <dt className="text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-ink-soft/70">
                    {item.label}
                  </dt>
                  <dd className="mt-1 font-display text-3xl text-ink">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ── How it works ─────────────────────────────────── */}
        <section id="como-funciona" className="border-y border-ink/8 bg-white/40">
          <div className="container-page py-20 lg:py-24">
            <SectionHeading
              eyebrow="Cómo funciona"
              title={
                <>
                  Tres pasos entre un título y una{" "}
                  <span className="italic">certeza</span>.
                </>
              }
              description="Sin intermediarios, sin bases de datos privadas de verificación y sin confiar en una captura de pantalla."
            />

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {steps.map((step) => (
                <div
                  key={step.number}
                  className="group relative overflow-hidden rounded-2xl border border-ink/10 bg-paper p-6 transition hover:border-emerald-700/25 hover:shadow-[0_24px_50px_-40px_rgba(8,17,31,0.6)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[0.7rem] font-semibold text-ink-soft/50">
                      {step.number}
                    </span>
                    <span className="grid size-10 place-items-center rounded-xl bg-ink/5 text-ink transition group-hover:bg-emerald-500/12 group-hover:text-emerald-700">
                      <step.icon className="size-5" />
                    </span>
                  </div>
                  <h3 className="mt-6 text-lg font-semibold tracking-tight text-ink">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Features ─────────────────────────────────────── */}
        <section className="container-page py-20 lg:py-24">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading
              eyebrow="Plataforma"
              title={
                <>
                  Todo lo que una credencial necesita para ser{" "}
                  <span className="italic">confiable</span>.
                </>
              }
            />
            <Link
              href="/agent"
              className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-emerald-800 hover:text-emerald-900"
            >
              <Sparkles className="size-4" /> Probar el copiloto
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-ink/10 bg-white/55 p-6 transition hover:-translate-y-0.5 hover:border-ink/20 hover:bg-white"
              >
                <span className="grid size-11 place-items-center rounded-xl border border-emerald-700/15 bg-emerald-500/8 text-emerald-700">
                  <feature.icon className="size-5" />
                </span>
                <h3 className="mt-5 text-[1.02rem] font-semibold tracking-tight text-ink">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Architecture ─────────────────────────────────── */}
        <section id="arquitectura" className="relative overflow-hidden bg-ink text-paper">
          <div className="pointer-events-none absolute inset-0 bg-blueprint-dark opacity-60" />
          <div className="pointer-events-none absolute -right-32 top-0 size-[30rem] rounded-full bg-emerald-500/15 blur-[110px]" />
          <div className="container-page relative grid gap-12 py-20 lg:grid-cols-2 lg:items-center lg:py-24">
            <div>
              <SectionHeading
                eyebrow="Arquitectura verificable"
                tone="dark"
                title={
                  <>
                    El documento nunca sale de tu infraestructura. Solo su{" "}
                    <span className="italic text-emerald-300">huella</span>.
                  </>
                }
                description="Next.js en Vercel, metadatos en Supabase con RLS y pruebas on-chain en Solana. Cada capa puede auditarse por separado."
              />

              <ul className="mt-8 space-y-4">
                {[
                  {
                    icon: LockKeyhole,
                    title: "Privacidad por diseño",
                    text: "El PDF se procesa en memoria; únicamente se persiste el hash y los metadatos académicos.",
                  },
                  {
                    icon: Link2,
                    title: "Prueba independiente",
                    text: "Cualquiera puede abrir la transacción en Solana Explorer y comparar el memo con el hash.",
                  },
                  {
                    icon: BrainCircuit,
                    title: "IA con herramientas reales",
                    text: "El agente consulta Supabase y Solana a través de function calling; no alucina registros.",
                  },
                ].map((item) => (
                  <li key={item.title} className="flex gap-3.5">
                    <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/5 text-emerald-300">
                      <item.icon className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">{item.title}</p>
                      <p className="mt-0.5 text-sm leading-relaxed text-white/60">{item.text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative">
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-ink-900/90 shadow-2xl backdrop-blur">
                <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Terminal className="size-4 text-emerald-400" />
                    <span className="font-mono text-[0.7rem] text-white/60">certichain anchor</span>
                  </div>
                  <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[0.6rem] text-emerald-300 ring-1 ring-inset ring-emerald-400/20">
                    devnet
                  </span>
                </div>
                <pre className="overflow-x-auto p-5 font-mono text-[0.72rem] leading-6 text-white/70">
                  <code>{`$ certichain anchor --id CC-2026-K7M2Q9X4

→ sha256   9f2c41d8…b4d8a715
→ memo     certichain:v1:CC-2026-K7M2Q9X4:9f2c…
→ program  MemoSq4gqABAXKb96qnH8TysNcWxMy…
→ tx       5Kd3xP9qR2mN7vT1…8QmZ4hL
→ network  solana-devnet
→ status   confirmed · slot 418231
→ explorer explorer.solana.com/tx/5Kd3…`}</code>
                </pre>
                <div className="grid grid-cols-3 divide-x divide-white/8 border-t border-white/8">
                  {[
                    { label: "Latencia", value: "0.4 s" },
                    { label: "Costo", value: "~0.000005 SOL" },
                    { label: "Inmutabilidad", value: "Permanente" },
                  ].map((item) => (
                    <div key={item.label} className="px-4 py-3">
                      <p className="text-[0.55rem] uppercase tracking-[0.14em] text-white/40">
                        {item.label}
                      </p>
                      <p className="mt-0.5 font-mono text-[0.7rem] text-emerald-300">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 text-[0.7rem] text-white/45">
                <ShieldCheck className="size-4 text-emerald-400" />
                Los datos mostrados son ilustrativos. Verifica una transacción real desde cualquier
                certificado emitido.
              </div>
            </div>
          </div>
        </section>

        {/* ── Security ─────────────────────────────────────── */}
        <section className="container-page py-20 lg:py-24">
          <div className="grid gap-10 rounded-3xl border border-ink/10 bg-white/55 p-8 lg:grid-cols-[0.9fr_1.1fr] lg:p-12">
            <div>
              <span className="eyebrow text-emerald-700">Confianza operativa</span>
              <h2 className="mt-3 font-display text-4xl leading-[1.05] tracking-tight">
                Seguridad que se puede <span className="italic">comprobar</span>.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                No pedimos que confíes en nuestra palabra. Cada afirmación tiene una prueba técnica
                accesible: el hash, la transacción y el código.
              </p>
              <ButtonLink href="/api/health" variant="secondary" size="sm" className="mt-6" external>
                Ver estado del sistema
              </ButtonLink>
            </div>

            <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
              {[
                {
                  icon: Fingerprint,
                  title: "Verificación criptográfica",
                  text: "SHA-256 calculado sobre el archivo exacto que sube el verificador.",
                },
                {
                  icon: Link2,
                  title: "Prueba on-chain",
                  text: "El memo firmado se relee desde Solana en cada verificación.",
                },
                {
                  icon: LockKeyhole,
                  title: "Acceso protegido",
                  text: "Sesiones HMAC, cookies httpOnly y rate limiting en endpoints sensibles.",
                },
                {
                  icon: Code2,
                  title: "Transparencia",
                  text: "Arquitectura, migraciones y decisiones documentadas en el repositorio.",
                },
              ].map((item) => (
                <li key={item.title}>
                  <item.icon className="size-5 text-emerald-700" />
                  <h3 className="mt-2.5 text-sm font-semibold text-ink">{item.title}</h3>
                  <p className="mt-1 text-[0.82rem] leading-relaxed text-ink-soft">{item.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── CTA ──────────────────────────────────────────── */}
        <section className="container-page pb-20">
          <div className="relative overflow-hidden rounded-3xl bg-ink px-8 py-14 text-center text-paper sm:px-14">
            <div className="pointer-events-none absolute inset-0 bg-blueprint-dark opacity-50" />
            <div className="pointer-events-none absolute left-1/2 top-0 size-[26rem] -translate-x-1/2 rounded-full bg-emerald-500/20 blur-[100px]" />
            <div className="relative">
              <p className="eyebrow text-emerald-300">Empieza en segundos</p>
              <h2 className="mx-auto mt-4 max-w-2xl font-display text-4xl leading-[1.05] text-balance sm:text-5xl">
                Comprueba una credencial. O emite la primera.
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-paper/60">
                La verificación es abierta y gratuita. La emisión requiere una cuenta de institución
                autorizada.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <ButtonLink href="/verify" size="lg" variant="gold">
                  Verificar documento <ArrowRight className="size-4" />
                </ButtonLink>
                <ButtonLink
                  href="/register"
                  size="lg"
                  className="border border-white/15 bg-white/5 text-white hover:bg-white/10"
                >
                  Acceder al panel emisor
                </ButtonLink>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
