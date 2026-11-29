import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ dark = false, className }: { dark?: boolean; className?: string }) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2.5", className)}
      aria-label="CertiChain AI — inicio"
    >
      <span className="relative grid size-9 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 via-emerald-500 to-teal-700 shadow-[0_6px_18px_-6px_rgba(5,150,105,0.8)] transition-transform group-hover:-rotate-3">
        <ShieldCheck className="size-5 text-white" strokeWidth={2.2} />
        <span className="absolute -right-1 -top-1 size-2 rounded-full border-2 border-paper bg-gold" />
      </span>
      <span className="flex items-baseline gap-1.5">
        <span
          className={cn(
            "font-display text-[1.4rem] leading-none tracking-tight",
            dark ? "text-white" : "text-ink",
          )}
        >
          CertiChain
        </span>
        <span className="rounded-md bg-emerald-500/12 px-1.5 py-0.5 text-[0.6rem] font-bold tracking-[0.12em] text-emerald-700 ring-1 ring-emerald-600/20">
          AI
        </span>
      </span>
    </Link>
  );
}

export function TextLink({
  href,
  children,
  className,
  external,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  external?: boolean;
}) {
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer noopener"
        className={cn(
          "inline-flex items-center gap-1 text-sm font-medium text-ink-soft transition-colors hover:text-ink",
          className,
        )}
      >
        {children}
        <ArrowUpRight className="size-3.5" />
      </a>
    );
  }
  return (
    <Link
      href={href}
      className={cn(
        "text-sm font-medium text-ink-soft transition-colors hover:text-ink",
        className,
      )}
    >
      {children}
    </Link>
  );
}
