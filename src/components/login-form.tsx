"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, LockKeyhole } from "lucide-react";
import type { AuthState } from "@/lib/auth";
import { buttonStyles, inputClass } from "@/components/ui";

export function LoginForm({ mode }: { mode: AuthState }) {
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
    </form>
  );
}
