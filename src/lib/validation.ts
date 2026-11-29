import { z } from "zod";
import { ALLOWED_DOCUMENT_TYPES, MAX_UPLOAD_BYTES } from "./crypto";

const isoDate = /^\d{4}-\d{2}-\d{2}$/;

function parseDateOnly(value: string): Date | null {
  if (!isoDate.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export const certificateInputSchema = z
  .object({
    holderName: z
      .string()
      .trim()
      .min(3, "El nombre del titular debe tener al menos 3 caracteres")
      .max(120, "El nombre del titular es demasiado largo"),
    holderEmail: z
      .union([z.string().trim().email("Correo electrónico inválido"), z.literal("")])
      .optional()
      .transform((value) => (value ? value : null)),
    institution: z
      .string()
      .trim()
      .min(2, "La institución es obligatoria")
      .max(160, "El nombre de la institución es demasiado largo"),
    program: z
      .string()
      .trim()
      .min(2, "El programa académico es obligatorio")
      .max(180, "El programa académico es demasiado largo"),
    grade: z
      .string()
      .trim()
      .max(60)
      .optional()
      .transform((value) => (value ? value : null)),
    issuedAt: z
      .string()
      .trim()
      .refine((value) => parseDateOnly(value) !== null, "Fecha de emisión inválida")
      .refine((value) => {
        const date = parseDateOnly(value);
        return date !== null && date.getTime() <= Date.now() + 86_400_000;
      }, "La fecha de emisión no puede estar en el futuro"),
    expiresAt: z
      .union([z.string().trim(), z.literal("")])
      .optional()
      .transform((value) => (value ? value : null))
      .refine((value) => value === null || parseDateOnly(value) !== null, "Fecha de expiración inválida"),
    issuerName: z
      .string()
      .trim()
      .min(2, "El emisor es obligatorio")
      .max(160, "El nombre del emisor es demasiado largo"),
  })
  .refine(
    (data) => {
      if (!data.expiresAt) return true;
      const issued = parseDateOnly(data.issuedAt);
      const expires = parseDateOnly(data.expiresAt);
      return Boolean(issued && expires && expires > issued);
    },
    { message: "La expiración debe ser posterior a la emisión", path: ["expiresAt"] },
  );

export type CertificateInput = z.infer<typeof certificateInputSchema>;

export const verifyInputSchema = z
  .object({
    sha256: z.string().trim().toLowerCase().regex(/^[a-f0-9]{64}$/).optional(),
    certificateId: z.string().trim().min(3).max(64).optional(),
  })
  .refine((data) => Boolean(data.sha256 || data.certificateId), {
    message: "Debes indicar un hash SHA-256 o un ID de certificado",
  });

export const agentMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(4000),
});

export const agentRequestSchema = z.object({
  messages: z.array(agentMessageSchema).min(1).max(20),
});

export function validateDocument(file: File): string | null {
  if (!file || file.size === 0) return "El archivo está vacío";
  if (file.size > MAX_UPLOAD_BYTES) {
    return `El archivo supera el máximo de ${MAX_UPLOAD_BYTES / (1024 * 1024)} MB`;
  }
  if (!ALLOWED_DOCUMENT_TYPES.includes(file.type as (typeof ALLOWED_DOCUMENT_TYPES)[number])) {
    return "Formato no permitido. Usa PDF, PNG, JPG o WEBP";
  }
  return null;
}

export function isExpired(expiresAt: string | null, now = new Date()): boolean {
  if (!expiresAt) return false;
  const date = new Date(`${expiresAt.slice(0, 10)}T23:59:59.999Z`);
  return !Number.isNaN(date.getTime()) && date.getTime() < now.getTime();
}

export function toIsoDate(value: string): string {
  return `${value.slice(0, 10)}T00:00:00.000Z`;
}

export function flattenFieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!result[key]) result[key] = issue.message;
  }
  return result;
}
