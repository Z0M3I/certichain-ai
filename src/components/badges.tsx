import { CheckCircle2, Clock3, ShieldAlert, ShieldQuestion, ShieldX, CircleSlash } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CertificateStatus, VerificationStatus } from "@/lib/types";

const verificationStyles: Record<
  VerificationStatus,
  { label: string; classes: string; Icon: typeof CheckCircle2 }
> = {
  verified: {
    label: "Verificado on-chain",
    classes: "bg-emerald-500/12 text-emerald-800 ring-emerald-600/25",
    Icon: CheckCircle2,
  },
  revoked: {
    label: "Revocado",
    classes: "bg-rose-500/10 text-rose-700 ring-rose-600/25",
    Icon: ShieldX,
  },
  expired: {
    label: "Vencido",
    classes: "bg-amber-500/12 text-amber-800 ring-amber-600/25",
    Icon: Clock3,
  },
  not_found: {
    label: "No encontrado",
    classes: "bg-ink/6 text-ink-soft ring-ink/15",
    Icon: ShieldQuestion,
  },
  chain_mismatch: {
    label: "Discrepancia on-chain",
    classes: "bg-rose-500/10 text-rose-700 ring-rose-600/25",
    Icon: ShieldAlert,
  },
  unanchored: {
    label: "Sin ancla on-chain",
    classes: "bg-ink/6 text-ink-soft ring-ink/15",
    Icon: CircleSlash,
  },
};

const statusStyles: Record<CertificateStatus, { label: string; classes: string }> = {
  active: { label: "Activo", classes: "bg-emerald-500/12 text-emerald-800 ring-emerald-600/25" },
  revoked: { label: "Revocado", classes: "bg-rose-500/10 text-rose-700 ring-rose-600/25" },
  expired: { label: "Vencido", classes: "bg-amber-500/12 text-amber-800 ring-amber-600/25" },
};

export function VerificationBadge({
  status,
  className,
}: {
  status: VerificationStatus;
  className?: string;
}) {
  const style = verificationStyles[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.72rem] font-semibold ring-1 ring-inset",
        style.classes,
        className,
      )}
    >
      <style.Icon className="size-3.5" />
      {style.label}
    </span>
  );
}

export function StatusBadge({
  status,
  className,
}: {
  status: CertificateStatus;
  className?: string;
}) {
  const style = statusStyles[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] font-semibold ring-1 ring-inset",
        style.classes,
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current opacity-70" />
      {style.label}
    </span>
  );
}

export function NetworkBadge({ network }: { network: string }) {
  if (network === "simulated") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/6 px-2 py-0.5 font-mono text-[0.65rem] font-medium text-ink-soft ring-1 ring-inset ring-ink/15">
        simulado
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/10 px-2 py-0.5 font-mono text-[0.65rem] font-medium text-violet-700 ring-1 ring-inset ring-violet-600/20">
      <span className="size-1.5 rounded-full bg-violet-500" />
      {network}
    </span>
  );
}
