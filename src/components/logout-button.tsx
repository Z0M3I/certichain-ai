"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function logout() {
    setLoading(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={logout}
      disabled={loading}
      className="inline-flex items-center gap-1.5 rounded-full border border-ink/12 bg-white/60 px-3.5 py-2 text-xs font-semibold text-ink-soft transition hover:border-ink/25 hover:text-ink disabled:opacity-50"
    >
      <LogOut className="size-3.5" />
      {loading ? "Saliendo…" : "Salir"}
    </button>
  );
}
