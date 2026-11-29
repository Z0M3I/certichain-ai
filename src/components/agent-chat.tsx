"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Bot, CircleAlert, Loader2, Sparkles, User, Wrench } from "lucide-react";
import { RichText } from "@/components/rich-text";
import { AGENT_SUGGESTIONS } from "@/lib/agent/prompt";
import { cn } from "@/lib/utils";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  toolsUsed?: string[];
  mode?: "ai" | "offline";
}

const initialMessage: ChatMessage = {
  role: "assistant",
  content:
    "Hola. Soy **CertiChain Copilot**. Puedo verificar una credencial por su ID o hash, consultar estadísticas y revisar el estado de Solana.\n\n¿Qué necesitas comprobar?",
};

const toolLabels: Record<string, string> = {
  verify_certificate: "verificación on-chain",
  lookup_certificate: "búsqueda de certificado",
  get_platform_stats: "estadísticas",
  get_solana_status: "estado de Solana",
  list_recent_certificates: "emisiones recientes",
};

export function AgentChat({ aiConfigured }: { aiConfigured: boolean }) {
  const [messages, setMessages] = useState<ChatMessage[]>([initialMessage]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || loading) return;

    const next = [...messages, { role: "user" as const, content }];
    setMessages(next);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const history = next
        .filter((message) => message.role === "user" || message.content !== initialMessage.content)
        .slice(-12)
        .map(({ role, content: messageContent }) => ({ role, content: messageContent }));

      const response = await fetch("/api/agent/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      const data = (await response.json()) as {
        reply?: string;
        mode?: "ai" | "offline";
        toolsUsed?: string[];
        error?: { message?: string };
      };

      if (!response.ok || !data.reply) {
        setError(data.error?.message ?? "El agente no pudo responder. Intenta de nuevo.");
        return;
      }

      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: data.reply!,
          toolsUsed: data.toolsUsed,
          mode: data.mode,
        },
      ]);
    } catch {
      setError("Error de red al contactar al agente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-[min(72vh,720px)] min-h-[520px] flex-col overflow-hidden rounded-3xl border border-ink/10 bg-white/80 shadow-[0_30px_70px_-50px_rgba(8,17,31,0.55)]">
      <div className="flex items-center justify-between border-b border-ink/8 bg-paper/50 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="relative grid size-9 place-items-center rounded-xl bg-ink text-paper">
            <Bot className="size-4.5" />
            <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-white bg-emerald-500" />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">CertiChain Copilot</p>
            <p className="text-[0.65rem] text-ink-soft/70">
              {aiConfigured ? "OpenAI · function calling" : "Motor local · modo offline"}
            </p>
          </div>
        </div>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.62rem] font-semibold ring-1 ring-inset",
            aiConfigured
              ? "bg-emerald-500/10 text-emerald-800 ring-emerald-600/20"
              : "bg-amber-500/10 text-amber-800 ring-amber-600/20",
          )}
        >
          <Sparkles className="size-3" />
          {aiConfigured ? "IA activa" : "offline"}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-5">
        <div className="space-y-4">
          {messages.map((message, index) => (
            <div
              key={index}
              className={cn("flex gap-2.5", message.role === "user" ? "justify-end" : "justify-start")}
            >
              {message.role === "assistant" && (
                <span className="mt-1 grid size-7 shrink-0 place-items-center rounded-lg bg-ink text-paper">
                  <Bot className="size-3.5" />
                </span>
              )}
              <div
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-3",
                  message.role === "user"
                    ? "rounded-br-md bg-ink text-paper"
                    : "rounded-bl-md border border-ink/8 bg-paper/70",
                )}
              >
                {message.role === "user" ? (
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
                ) : (
                  <>
                    <RichText text={message.content} />
                    {message.toolsUsed && message.toolsUsed.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-ink/6 pt-2">
                        {[...new Set(message.toolsUsed)].map((tool) => (
                          <span
                            key={tool}
                            className="inline-flex items-center gap-1 rounded-full bg-ink/5 px-2 py-0.5 text-[0.6rem] font-medium text-ink-soft"
                          >
                            <Wrench className="size-2.5" /> {toolLabels[tool] ?? tool}
                          </span>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
              {message.role === "user" && (
                <span className="mt-1 grid size-7 shrink-0 place-items-center rounded-lg bg-ink/8 text-ink">
                  <User className="size-3.5" />
                </span>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-2.5">
              <span className="mt-1 grid size-7 shrink-0 place-items-center rounded-lg bg-ink text-paper">
                <Bot className="size-3.5" />
              </span>
              <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-ink/8 bg-paper/70 px-4 py-3 text-xs text-ink-soft">
                <Loader2 className="size-3.5 animate-spin" />
                Consultando herramientas…
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-600/20 bg-rose-500/8 px-3.5 py-3 text-xs text-rose-700">
              <CircleAlert className="mt-0.5 size-4 shrink-0" /> {error}
            </div>
          )}
          <div ref={endRef} />
        </div>
      </div>

      {messages.length <= 1 && (
        <div className="border-t border-ink/8 px-4 py-3">
          <p className="mb-2 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-ink-soft/55">
            Prueba con
          </p>
          <div className="flex flex-wrap gap-2">
            {AGENT_SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => void send(suggestion)}
                disabled={loading}
                className="rounded-full border border-ink/10 bg-white px-3 py-1.5 text-[0.7rem] font-medium text-ink-soft transition hover:border-emerald-600/30 hover:text-ink disabled:opacity-50"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void send(input);
        }}
        className="border-t border-ink/8 bg-white/70 p-3"
      >
        <div className="flex items-end gap-2 rounded-2xl border border-ink/12 bg-white p-2 focus-within:border-emerald-600/40 focus-within:ring-4 focus-within:ring-emerald-500/10">
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void send(input);
              }
            }}
            rows={1}
            maxLength={4000}
            placeholder="Escribe tu consulta o pega un ID de certificado…"
            className="max-h-32 min-h-[2.5rem] flex-1 resize-none bg-transparent px-2 py-2 text-sm text-ink outline-none placeholder:text-ink-soft/45"
          />
          <button
            type="submit"
            disabled={loading || input.trim().length === 0}
            className="grid size-9 shrink-0 place-items-center rounded-xl bg-ink text-paper transition hover:bg-ink-800 disabled:opacity-40"
            aria-label="Enviar mensaje"
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : <ArrowUp className="size-4" />}
          </button>
        </div>
        <p className="mt-1.5 px-1 text-[0.6rem] text-ink-soft/55">
          El agente solo lee datos públicos. No emite certificados ni revela información personal.
        </p>
      </form>
    </div>
  );
}
