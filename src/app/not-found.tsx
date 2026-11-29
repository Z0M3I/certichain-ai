import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex flex-1 items-center">
        <div className="container-page py-24 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-ink/5 text-ink">
            <FileQuestion className="size-6" />
          </span>
          <h1 className="mt-6 font-display text-4xl text-ink">No encontramos esa página</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
            El certificado o la ruta que buscas no existe. Revisa el identificador o verifica el
            documento original.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href="/verify">Ir al verificador</ButtonLink>
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-semibold text-ink-soft hover:text-ink"
            >
              Volver al inicio
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
