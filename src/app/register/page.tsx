import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Building2 } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { RegisterForm } from "@/components/register-form";
import { requireIssuerPage } from "@/lib/page-auth";

export const metadata: Metadata = { title: "Emitir certificado" };
export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const mode = await requireIssuerPage();
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <div className="border-b border-ink/8 bg-white/40">
          <div className="container-page flex flex-wrap items-end justify-between gap-4 py-8 lg:py-10">
            <div>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-soft hover:text-ink"
              >
                <ArrowLeft className="size-3.5" /> Volver al panel
              </Link>
              <h1 className="mt-3 font-display text-4xl leading-tight text-ink">
                Emitir una credencial
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
                Registra el documento original, calcula su huella y ancla la prueba en Solana
                Devnet. La emisión queda vinculada a tu institución.
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-ink/10 bg-paper px-3 py-1.5 text-xs font-medium text-ink-soft">
              <Building2 className="size-3.5 text-emerald-700" />
              {mode === "local-demo" ? "Entorno de demostración" : "Sesión de emisor activa"}
            </div>
          </div>
        </div>

        <div className="container-page py-8 lg:py-10">
          <RegisterForm demo={mode === "local-demo"} today={today} />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
