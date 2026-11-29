import OpenAI from "openai";
import type {
  ChatCompletionAssistantMessageParam,
  ChatCompletionMessageParam,
} from "openai/resources/chat/completions";
import { getEnv, isAiConfigured } from "../env";
import { getRepository } from "../repository";
import { verifyCertificate, toPublicCertificate } from "../certificates";
import { getSolanaHealth } from "../solana/health";
import { executeAgentTool, agentTools } from "./tools";
import { CERTICHAIN_SYSTEM_PROMPT } from "./prompt";
import type { CertificateRecord } from "../types";

export interface AgentMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AgentReply {
  reply: string;
  mode: "ai" | "offline";
  toolsUsed: string[];
}

const MAX_TOOL_ROUNDS = 4;
const CERTIFICATE_ID_PATTERN = /\bCC-\d{4}-[A-Z0-9]{6,10}\b/i;
const HASH_PATTERN = /\b[a-f0-9]{64}\b/i;

function statusLabel(status: string): string {
  const labels: Record<string, string> = {
    verified: "✅ Válido y verificado en Solana",
    revoked: "⛔ Revocado por la institución",
    expired: "⌛ Vencido",
    unanchored: "⚠️ Sin ancla on-chain (modo demostración)",
    not_found: "🔍 No encontrado",
    chain_mismatch: "❌ Discrepancia con la cadena",
  };
  return labels[status] ?? status;
}

function describeCertificate(record: CertificateRecord): string {
  const lines = [
    `**${record.holderName}**`,
    `- Institución: ${record.institution}`,
    `- Programa: ${record.program}`,
    `- Emitido: ${record.issuedAt.slice(0, 10)}`,
    `- ID: \`${record.certificateId}\``,
  ];
  if (record.grade) lines.push(`- Calificación: ${record.grade}`);
  if (record.solanaSignature) {
    lines.push(
      `- Solana ${record.solanaNetwork}: [\`${record.solanaSignature.slice(0, 12)}…\`](https://explorer.solana.com/tx/${record.solanaSignature}${record.solanaNetwork === "devnet" ? "?cluster=devnet" : ""})`,
    );
  }
  return lines.join("\n");
}

async function offlineReply(messages: AgentMessage[]): Promise<AgentReply> {
  const last = [...messages].reverse().find((message) => message.role === "user");
  const text = last?.content ?? "";
  const certificateId = text.match(CERTIFICATE_ID_PATTERN)?.[0];
  const sha256 = text.match(HASH_PATTERN)?.[0];
  const toolsUsed: string[] = [];

  if (certificateId || sha256) {
    toolsUsed.push("verify_certificate");
    const result = await verifyCertificate({ certificateId, sha256 });
    if (!result.certificate) {
      return {
        reply:
          "No encontré ningún certificado con esos datos. Revisa el ID (formato `CC-AAAA-XXXXXXXX`) o sube el documento original en /verify para calcular su hash.",
        mode: "offline",
        toolsUsed,
      };
    }
    const chainNote = result.proof?.explorerUrl
      ? `\n\nPrueba on-chain: [ver transacción](${result.proof.explorerUrl})`
      : "";
    return {
      reply: `${statusLabel(result.status)}\n\n${describeCertificate(result.certificate)}\n\n${result.message}${chainNote}`,
      mode: "offline",
      toolsUsed,
    };
  }

  if (/cu[aá]nt|estad[ií]stic|registrad|total|resumen/i.test(text)) {
    toolsUsed.push("get_platform_stats");
    const stats = await getRepository().stats();
    return {
      reply: `**Estado de CertiChain AI**\n\n- Certificados totales: **${stats.total}**\n- Activos: **${stats.active}**\n- Revocados: **${stats.revoked}**\n- Vencidos: **${stats.expired}**\n- Anclados en Solana: **${stats.anchored}**\n\nPuedes verificar uno subiendo el documento en /verify.`,
      mode: "offline",
      toolsUsed,
    };
  }

  if (/solana|devnet|blockchain|red|slot/i.test(text)) {
    toolsUsed.push("get_solana_status");
    const health = await getSolanaHealth();
    return {
      reply: `**Red Solana ${health.network}**\n\n- Alcanzable: ${health.reachable ? "sí" : "no"}\n- Slot actual: ${health.slot ?? "—"}\n- Latencia: ${health.latencyMs ? `${health.latencyMs} ms` : "—"}\n- Emisor configurado: ${health.configured ? "sí" : "no"}\n\nCada certificado se ancla con una transacción Memo que contiene su hash SHA-256 y su ID.`,
      mode: "offline",
      toolsUsed,
    };
  }

  return {
    reply:
      "Soy CertiChain Copilot. Puedo **verificar certificados** (por ID o hash SHA-256), consultar **estadísticas** de la plataforma y revisar el **estado de Solana**.\n\nPrueba con: \"Verifica el certificado CC-2026-XXXXXXXX\" o sube el documento en /verify.\n\n_Modo offline: configura `OPENAI_API_KEY` para habilitar el razonamiento completo del agente._",
    mode: "offline",
    toolsUsed,
  };
}

export async function runAgent(messages: AgentMessage[]): Promise<AgentReply> {
  if (!isAiConfigured()) return offlineReply(messages);

  const env = getEnv();
  const client = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  const toolsUsed: string[] = [];

  const conversation: ChatCompletionMessageParam[] = [
    { role: "system", content: `${CERTICHAIN_SYSTEM_PROMPT}\n\nFecha actual: ${new Date().toISOString().slice(0, 10)}.` },
    ...messages.map((message) => ({ role: message.role, content: message.content })),
  ];

  try {
    for (let round = 0; round < MAX_TOOL_ROUNDS; round += 1) {
      const completion = await client.chat.completions.create({
        model: env.OPENAI_MODEL,
        messages: conversation,
        tools: agentTools,
        tool_choice: "auto",
        temperature: 0.2,
        max_completion_tokens: 700,
      });

      const message = completion.choices[0]?.message;
      if (!message) break;

      const functionCalls = (message.tool_calls ?? []).filter(
        (call) => call.type === "function",
      );

      conversation.push({
        role: "assistant",
        content: message.content,
        tool_calls: message.tool_calls,
      } as ChatCompletionAssistantMessageParam);

      if (functionCalls.length === 0) {
        return {
          reply: message.content?.trim() || "No pude generar una respuesta. Intenta de nuevo.",
          mode: "ai",
          toolsUsed,
        };
      }

      for (const call of functionCalls) {
        toolsUsed.push(call.function.name);
        const result = await executeAgentTool(call.function.name, call.function.arguments);
        conversation.push({
          role: "tool",
          tool_call_id: call.id,
          content: JSON.stringify(result.data).slice(0, 8000),
        });
      }
    }

    return {
      reply:
        "La consulta requirió demasiados pasos. Intenta ser más específico, por ejemplo indicando el ID del certificado.",
      mode: "ai",
      toolsUsed,
    };
  } catch (error) {
    console.error("Agent error:", error instanceof Error ? error.message : error);
    const fallback = await offlineReply(messages);
    return {
      ...fallback,
      reply: `${fallback.reply}\n\n_El proveedor de IA no respondió; se usó el motor local._`,
    };
  }
}

export { offlineReply, describeCertificate, statusLabel, toPublicCertificate };
