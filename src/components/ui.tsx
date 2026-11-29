import Link from "next/link";
import { cn } from "@/lib/utils";

export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "gold";
  size?: "sm" | "md" | "lg";
  className?: string;
} = {}) {
  const variants = {
    primary:
      "bg-ink text-paper hover:bg-ink-800 shadow-[0_1px_0_rgba(255,255,255,0.15)_inset,0_10px_24px_-14px_rgba(8,17,31,0.9)]",
    secondary:
      "border border-ink/15 bg-white/70 text-ink hover:border-ink/30 hover:bg-white",
    ghost: "text-ink-soft hover:bg-ink/5 hover:text-ink",
    danger: "bg-rose-600 text-white hover:bg-rose-700",
    gold: "bg-gold text-white hover:bg-gold/90",
  };
  const sizes = {
    sm: "h-9 px-3.5 text-[0.8rem] gap-1.5",
    md: "h-11 px-5 text-sm gap-2",
    lg: "h-12 px-6 text-[0.95rem] gap-2",
  };
  return cn(
    "inline-flex items-center justify-center rounded-full font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    sizes[size],
    className,
  );
}

export function ButtonLink({
  href,
  children,
  variant,
  size,
  className,
  external,
}: {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger" | "gold";
  size?: "sm" | "md" | "lg";
  className?: string;
  external?: boolean;
}) {
  const classes = buttonStyles({ variant, size, className });
  if (external) {
    return (
      <a href={href} className={classes} target="_blank" rel="noreferrer noopener">
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}

export function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("surface rounded-3xl shadow-[0_24px_60px_-48px_rgba(8,17,31,0.5)]", className)}>
      {children}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "light",
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  align?: "left" | "center";
  tone?: "light" | "dark";
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      <p className={cn("eyebrow", tone === "dark" ? "text-emerald-300/90" : "text-emerald-700")}>
        {eyebrow}
      </p>
      <h2
        className={cn(
          "mt-3 font-display text-4xl leading-[1.05] tracking-tight text-balance sm:text-5xl",
          tone === "dark" ? "text-white" : "text-ink",
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-4 text-[0.975rem] leading-relaxed",
            tone === "dark" ? "text-white/65" : "text-ink-soft",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={htmlFor} className="flex items-baseline justify-between text-[0.8rem] font-semibold text-ink">
        {label}
        {hint && <span className="text-[0.7rem] font-normal text-ink-soft/70">{hint}</span>}
      </label>
      {children}
      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}

export const inputClass =
  "h-11 w-full rounded-xl border border-ink/12 bg-white/80 px-3.5 text-sm text-ink shadow-inner shadow-ink/[0.02] outline-none transition placeholder:text-ink-soft/45 focus:border-emerald-600/50 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 disabled:opacity-60";

export const textareaClass =
  "w-full rounded-xl border border-ink/12 bg-white/80 px-3.5 py-3 text-sm text-ink outline-none transition placeholder:text-ink-soft/45 focus:border-emerald-600/50 focus:bg-white focus:ring-4 focus:ring-emerald-500/10";
