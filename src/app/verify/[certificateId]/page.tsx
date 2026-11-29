import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CertificateView, CertificateViewFooter } from "@/components/certificate-view";
import { getRepository } from "@/lib/repository";
import { verifyCertificate } from "@/lib/certificates";
import { appUrl } from "@/lib/env";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ certificateId: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { certificateId } = await params;
  const record = await getRepository()
    .findByCertificateId(certificateId)
    .catch(() => null);

  if (!record) return { title: "Certificado no encontrado" };

  return {
    title: `${record.holderName} — ${record.certificateId}`,
    description: `Credencial ${record.program} emitida por ${record.institution}. Verificación pública en Solana.`,
    openGraph: {
      title: `${record.holderName} · ${record.certificateId}`,
      description: `${record.program} — ${record.institution}`,
    },
  };
}

export default async function PublicCertificatePage({ params }: Params) {
  const { certificateId } = await params;
  const repository = getRepository();
  const normalized = decodeURIComponent(certificateId).trim();

  const record = await repository.findByCertificateId(normalized);
  if (!record) notFound();

  const verification = await verifyCertificate({ certificateId: normalized });
  const publicUrl = `${appUrl()}/verify/${record.certificateId}`;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="relative flex-1 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-blueprint opacity-40 mask-fade" />
        <div className="pointer-events-none absolute right-0 top-0 size-[24rem] rounded-full bg-gold/10 blur-[100px]" />

        <div className="container-page relative py-10 lg:py-16">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow text-ink-soft/60">Credencial pública</p>
              <h1 className="mt-1 font-display text-2xl text-ink">
                Verificación de {record.certificateId}
              </h1>
            </div>
            <p className="rounded-full border border-ink/10 bg-white/70 px-3 py-1.5 font-mono text-[0.68rem] text-ink-soft">
              {publicUrl.replace(/^https?:\/\//, "")}
            </p>
          </div>

          <CertificateView
            certificate={record}
            verification={verification}
            publicUrl={publicUrl}
          />
          <CertificateViewFooter />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
