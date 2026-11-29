"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, LockKeyhole } from "lucide-react";
import type { AuthState } from "@/lib/auth";
import { buttonStyles, inputClass } from "@/components/ui";

export function LoginForm({
  mode,
  demoPassword,
}: {
  mode: AuthState;
  demoPassword?: string | null;
}) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (mode === "disabled") {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-emerald-600/20 bg-emerald-500/8 p-3 text-xs leading-relaxed text-emerald-800">
          <strong>Modo demostración local.</strong> No hay contraseña configurada. En producción el
          acceso y la emisión quedan bloqueados hasta definir ADMIN_PASSWORD.
        </div>
        <Link href="/dashboard" className={buttonStyles({ className: "w-full" })}>
          Entrar en modo demostración <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  if (mode === "misconfigured") {
    return (
      <Link href="/dashboard" className={buttonStyles({ variant: "secondary", className: "w-full" })}>
        El acceso está deshabilitado temporalmente
      </Link>
    );
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json()) as { error?: { message?: string } };

      if (!response.ok) {
        setError(data.error?.message ?? "No se pudo iniciar sesión");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Error de red. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label htmlFor="password" className="text-[0.8rem] font-semibold text-ink">
          Contraseña de institución
        </label>
        <div className="relative mt-1.5">
          <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft/50" />
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••••••"
            className={`${inputClass} pl-10`}
            required
          />
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-rose-600/20 bg-rose-500/8 px-3 py-2 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}

      <button type="submit" disabled={loading || password.length === 0} className={buttonStyles({ className: "w-full" })}>
        {loading ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}
        {loading ? "Verificando…" : "Entrar al panel"}
      </button>

      {demoPassword && (
        <div className="rounded-xl border border-violet-600/20 bg-violet-500/8 px-3.5 py-3">
          <p className="text-[0.7rem] font-bold uppercase tracking-[0.12em] text-violet-700">
            Acceso para jurados · solo lectura
          </p>
          <p className="mt-1 text-[0.72rem] leading-relaxed text-violet-900/70">
            No permite emitir ni revocar credenciales.
          </p>
          <div className="mt-2 flex items-center gap-2">
            <code className="flex-1 rounded-md bg-white/70 px-2 py-1 font-mono text-[0.72rem] text-ink">
              {demoPassword}
            </code>
            <button
              type="button"
              onClick={() => setPassword(demoPassword)}
              className="rounded-md bg-white px-2.5 py-1 text-[0.7rem] font-semibold text-violet-700 ring-1 ring-violet-600/20 transition hover:bg-violet-50"
            >
              Usar
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
