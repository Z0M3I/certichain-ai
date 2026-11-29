"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Ban, Loader2, RotateCcw } from "lucide-react";

export function StatusToggleButton({
  certificateId,
  status,
}: {
  certificateId: string;
  status: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle() {
    const next = status === "revoked" ? "active" : "revoked";
    if (
      next === "revoked" &&
      !window.confirm(
        `¿Revocar el certificado ${certificateId}? La verificación pública dejará de considerarlo válido.`,
      )
    ) {
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/certificates/${encodeURIComponent(certificateId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (!response.ok) {
        const data = (await response.json()) as { error?: { message?: string } };
        setError(data.error?.message ?? "No se pudo actualizar");
        return;
      }
      router.refresh();
    } catch {
      setError("Error de red");
    } finally {
      setLoading(false);
    }
  }

  if (status === "revoked") {
    return (
      <button
        type="button"
        onClick={toggle}
        disabled={loading}
        title={error ?? "Reactivar certificado"}
        className="inline-flex items-center gap-1 text-[0.7rem] font-semibold text-emerald-700 hover:text-emerald-800 disabled:opacity-50"
      >
        {loading ? <Loader2 className="size-3.5 animate-spin" /> : <RotateCcw className="size-3.5" />}
        Reactivar
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={loading}
      title={error ?? "Revocar certificado"}
      className="inline-flex items-center gap-1 text-[0.7rem] font-semibold text-ink-soft hover:text-rose-600 disabled:opacity-50"
    >
      {loading ? <Loader2 className="size-3.5 animate-spin" /> : <Ban className="size-3.5" />}
      Revocar
    </button>
  );
}
