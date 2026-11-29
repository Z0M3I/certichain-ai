import type { ChatCompletionTool } from "openai/resources/chat/completions";
import { z } from "zod";
import { getRepository } from "../repository";
import { verifyCertificate, toPublicCertificate } from "../certificates";
import { getSolanaHealth } from "../solana/health";
import { isExpired } from "../validation";

export const agentTools: ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "get_platform_stats",
      description:
        "Obtiene estadísticas agregadas de CertiChain AI: certificados totales, activos, revocados, vencidos y anclados en Solana.",
      parameters: { type: "object", properties: {}, additionalProperties: false },
    },
  },
  {
    type: "function",
    function: {
      name: "lookup_certificate",
      description:
        "Busca un certificado por su ID público (formato CC-AAAA-XXXXXXXX) o por el hash SHA-256 de su documento. Devuelve los datos públicos del certificado sin verificar la cadena.",
      parameters: {
        type: "object",
        properties: {
          certificateId: { type: "string", description: "ID público del certificado, por ejemplo CC-2026-ABCD2345" },
          sha256: { type: "string", description: "Hash SHA-256 hexadecimal de 64 caracteres del documento" },
        },
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "verify_certificate",
      description:
        "Verificación completa: busca el certificado y valida su transacción de anclaje en Solana. Úsala siempre que el usuario pida verificar autenticidad o comprobar un documento.",
      parameters: {
        type: "object",
        properties: {
          certificateId: { type: "string", description: "ID público del certificado" },
          sha256: { type: "string", description: "Hash SHA-256 hexadecimal del documento" },
        },
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "get_solana_status",
      description:
        "Consulta el estado de la red Solana configurada: red, slot actual, latencia y si el emisor está configurado.",
      parameters: { type: "object", properties: {}, additionalProperties: false },
    },
  },
  {
    type: "function",
    function: {
      name: "list_recent_certificates",
      description:
        "Lista los certificados emitidos más recientemente con datos públicos (sin correo del titular).",
      parameters: {
        type: "object",
        properties: {
          limit: { type: "integer", minimum: 1, maximum: 10, description: "Cantidad máxima de resultados" },
        },
        additionalProperties: false,
      },
    },
  },
];

const lookupSchema = z.object({
  certificateId: z.string().trim().min(3).max(64).optional(),
  sha256: z.string().trim().min(64).max(64).optional(),
});
const limitSchema = z.object({ limit: z.number().int().min(1).max(10).default(5) });

export interface AgentToolResult {
  name: string;
  ok: boolean;
  data: unknown;
}

function publicSummary(record: ReturnType<typeof toPublicCertificate>) {
  return {
    ...record,
    expired: isExpired(record.expiresAt),
  };
}

export async function executeAgentTool(
  name: string,
  rawArguments: string,
): Promise<AgentToolResult> {
  const repository = getRepository();

  try {
    switch (name) {
      case "get_platform_stats": {
        const stats = await repository.stats();
        return { name, ok: true, data: stats };
      }
      case "lookup_certificate": {
        const args = lookupSchema.parse(JSON.parse(rawArguments || "{}"));
        if (!args.certificateId && !args.sha256) {
          return { name, ok: false, data: { error: "Indica certificateId o sha256" } };
        }
        const record = args.sha256
          ? await repository.findByHash(args.sha256)
          : await repository.findByCertificateId(args.certificateId!);
        return {
          name,
          ok: Boolean(record),
          data: record
            ? publicSummary(toPublicCertificate(record))
            : { error: "Certificado no encontrado" },
        };
      }
      case "verify_certificate": {
        const args = lookupSchema.parse(JSON.parse(rawArguments || "{}"));
        if (!args.certificateId && !args.sha256) {
          return { name, ok: false, data: { error: "Indica certificateId o sha256" } };
        }
        const result = await verifyCertificate(args);
        return {
          name,
          ok: result.status === "verified",
          data: {
            status: result.status,
            message: result.message,
            certificate: result.certificate
              ? publicSummary(toPublicCertificate(result.certificate))
              : null,
            chain: result.proof,
          },
        };
      }
      case "get_solana_status": {
        const health = await getSolanaHealth();
        return {
          name,
          ok: health.reachable,
          data: {
            network: health.network,
            reachable: health.reachable,
            slot: health.slot,
            latencyMs: health.latencyMs,
            issuerConfigured: health.configured,
            error: health.error,
          },
        };
      }
      case "list_recent_certificates": {
        const args = limitSchema.parse(JSON.parse(rawArguments || "{}"));
        const records = await repository.list(args.limit);
        return {
          name,
          ok: true,
          data: records.map((record) => publicSummary(toPublicCertificate(record))),
        };
      }
      default:
        return { name, ok: false, data: { error: `Herramienta desconocida: ${name}` } };
    }
  } catch (error) {
    return {
      name,
      ok: false,
      data: { error: error instanceof Error ? error.message : "Error ejecutando herramienta" },
    };
  }
}
