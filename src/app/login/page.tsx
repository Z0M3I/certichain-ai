import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AlertTriangle, KeyRound, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LoginForm } from "@/components/login-form";
import { getAuthState, getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "Acceso de instituciones" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const state = getAuthState();
  const { error } = await searchParams;

  if (state === "enabled" && (await getSession())) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="relative flex flex-1 items-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-blueprint opacity-50 mask-fade" />
        <div className="pointer-events-none absolute -right-24 top-10 size-[24rem] rounded-full bg-emerald-300/20 blur-[110px]" />

        <div className="container-page relative grid items-center gap-12 py-16 lg:grid-cols-2">
          <div className="mx-auto w-full max-w-md">
            <div className="surface rounded-3xl p-7 shadow-[0_30px_70px_-50px_rgba(8,17,31,0.55)] sm:p-8">
              <span className="grid size-11 place-items-center rounded-xl bg-ink text-paper">
                <KeyRound className="size-5" />
              </span>
              <h1 className="mt-5 font-display text-3xl text-ink">Consola del emisor</h1>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Accede para emitir certificados, revocar credenciales y revisar la trazabilidad de
                tu institución.
              </p>

              {error === "not-configured" && (
                <div className="mt-5 flex items-start gap-2 rounded-xl border border-rose-600/20 bg-rose-500/8 p-3 text-xs leading-relaxed text-rose-700">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                  El acceso no está configurado en producción. Define ADMIN_PASSWORD, AUTH_SECRET y
                  vuelve a desplegar.
                </div>
              )}
              {error === "misconfigured" && (
                <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-600/20 bg-amber-500/8 p-3 text-xs leading-relaxed text-amber-800">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                  Falta AUTH_SECRET (mínimo 32 caracteres). Genera uno con{" "}
                  <code className="font-mono">openssl rand -base64 48</code>.
                </div>
              )}

              <div className="mt-6">
                <LoginForm mode={state} demoPassword={process.env.DEMO_PASSWORD ?? null} />
              </div>

              <p className="mt-6 border-t border-ink/8 pt-4 text-[0.68rem] leading-relaxed text-ink-soft/70">
                Sesión firmada con HMAC-SHA256, cookie httpOnly de 8 horas y límite de intentos.
                Solo para personal autorizado.
              </p>
            </div>
          </div>

          <div className="hidden lg:block">
            <div className="max-w-md">
              <p className="eyebrow text-emerald-700">Panel de institución</p>
              <h2 className="mt-3 font-display text-4xl leading-[1.08] text-ink">
                Emite credenciales que sobreviven a cualquier <span className="italic">verificación</span>.
              </h2>
              <ul className="mt-7 space-y-4 text-sm text-ink-soft">
                {[
                  "Registro con hash SHA-256 y anclaje en Solana Devnet.",
                  "Página pública y QR para cada certificado emitido.",
                  "Revocación inmediata con trazabilidad completa.",
                  "Métricas de emisión y estado de la infraestructura.",
                ].map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <Sparkles className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
