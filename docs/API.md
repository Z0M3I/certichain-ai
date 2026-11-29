# API — CertiChain AI

Base local: `http://localhost:3000`. Producción verificada: `https://certichain-ai-three.vercel.app` (ver [DEPLOYMENT.md](./DEPLOYMENT.md)).

Todas las respuestas son JSON y llevan `Cache-Control: no-store`. Los errores tienen la forma:

```json
{
  "error": {
    "message": "Descripción legible",
    "code": "MACHINE_CODE",
    "details": { "campo": "mensaje" }
  }
}
```

## Autenticación del emisor

Las rutas de emisión usan una cookie de sesión `certichain_session` (HMAC-SHA256, httpOnly, SameSite=Lax, 8 h). Hay dos roles: `issuer` (lectura y escritura) y `reviewer` (solo lectura del panel). Se obtiene con:

```bash
curl -i -c cookies.txt http://localhost:3000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"password":"<ADMIN_PASSWORD>"}'
```

En desarrollo, si `ADMIN_PASSWORD` no está definida, el modo demo permite escribir. En producción, sin credenciales, las rutas de escritura responden `401`.

---

## `GET /api/health`

Comprueba base de datos, Solana y configuración de IA. Devuelve `200` si todo está operativo y `503` si algo degrada.

```json
{
  "status": "ok",
  "version": "0.1.0",
  "timestamp": "2026-11-28T23:00:00.000Z",
  "services": {
    "database": { "backend": "supabase", "ok": true },
    "solana": { "configured": true, "reachable": true, "network": "devnet", "slot": 418231, "latencyMs": 210 },
    "ai": { "configured": true, "provider": "openai" }
  }
}
```

No expone claves ni la URL del RPC.

## `GET /api/stats`

```json
{
  "total": 12,
  "active": 10,
  "revoked": 1,
  "expired": 1,
  "anchored": 12,
  "lastIssuedAt": "2026-11-28T20:10:00.000Z",
  "backend": "supabase"
}
```

## `GET /api/certificates?limit=20`

**Auth:** emisor. Lista las últimas emisiones (máx. 100). Incluye datos públicos, sin correo.

```bash
curl -b cookies.txt 'http://localhost:3000/api/certificates?limit=10'
```

## `POST /api/certificates`

**Auth:** emisor. `multipart/form-data`. Emite, hashea y ancla en Solana.

| Campo | Tipo | Obligatorio |
| --- | --- | --- |
| `holderName` | string (3–120) | Sí |
| `holderEmail` | email | No |
| `institution` | string (2–160) | Sí |
| `program` | string (2–180) | Sí |
| `grade` | string (≤ 60) | No |
| `issuedAt` | `YYYY-MM-DD` | Sí |
| `expiresAt` | `YYYY-MM-DD` | No |
| `issuerName` | string (2–160) | Sí |
| `document` | PDF/PNG/JPG/WEBP ≤ 4 MB | Sí |

```bash
curl -b cookies.txt -X POST http://localhost:3000/api/certificates \
  -F 'holderName=María Fernanda Ríos' \
  -F 'holderEmail=maria@example.com' \
  -F 'institution=Universidad de los Andes' \
  -F 'program=MSc. en Ciencia de Datos' \
  -F 'grade=Sobresaliente' \
  -F 'issuedAt=2026-01-15' \
  -F 'issuerName=Dra. Ana Torres' \
  -F 'document=@./diploma.pdf;type=application/pdf'
```

Respuesta `201`:

```json
{
  "certificate": {
    "certificateId": "CC-2026-K7M2Q9X4",
    "sha256": "9f2c…a715",
    "holderName": "María Fernanda Ríos",
    "institution": "Universidad de los Andes",
    "program": "MSc. en Ciencia de Datos",
    "issuedAt": "2026-01-15T00:00:00.000Z",
    "status": "active",
    "solanaSignature": "5Kd3…8QmZ",
    "solanaSlot": 418231,
    "solanaNetwork": "devnet"
  },
  "explorerUrl": "https://explorer.solana.com/tx/5Kd3…?cluster=devnet",
  "simulated": false
}
```

Errores: `401 UNAUTHORIZED`, `409 DUPLICATE_DOCUMENT`, `422 INVALID_INPUT`, `422 INVALID_DOCUMENT`, `429 RATE_LIMITED`, `503 ANCHOR_UNAVAILABLE`.

## `GET /api/certificates/:certificateId`

Público. Devuelve la proyección pública y una verificación on-chain.

```json
{
  "certificate": { "certificateId": "CC-2026-K7M2Q9X4", "holderName": "…", "…": "…" },
  "verification": {
    "status": "verified",
    "message": "Certificado auténtico y verificado en Solana.",
    "proof": {
      "signature": "5Kd3…",
      "slot": 418231,
      "network": "devnet",
      "memo": "certichain:v1:CC-2026-K7M2Q9X4:9f2c…",
      "explorerUrl": "https://explorer.solana.com/tx/…?cluster=devnet",
      "checked": true
    }
  }
}
```

## `PATCH /api/certificates/:certificateId`

**Auth:** emisor. Revoca o reactiva.

```bash
curl -b cookies.txt -X PATCH \
  http://localhost:3000/api/certificates/CC-2026-K7M2Q9X4 \
  -H 'Content-Type: application/json' \
  -d '{"status":"revoked"}'
```

`status`: `revoked` | `active`. Una revocación no elimina la transacción; la página pública muestra el estado revocado.

## `POST /api/verify`

Público. Acepta archivo o JSON.

### Archivo

```bash
curl -X POST http://localhost:3000/api/verify \
  -F 'document=@./diploma.pdf;type=application/pdf'
```

### Hash o ID

```bash
curl -X POST http://localhost:3000/api/verify \
  -H 'Content-Type: application/json' \
  -d '{"sha256":"9f2c…a715"}'

curl -X POST http://localhost:3000/api/verify \
  -H 'Content-Type: application/json' \
  -d '{"certificateId":"CC-2026-K7M2Q9X4"}'
```

Respuesta:

```json
{
  "status": "verified",
  "message": "Certificado auténtico y verificado en Solana.",
  "certificate": { "…": "…" },
  "proof": { "signature": "…", "slot": 418231, "checked": true, "memo": "…" }
}
```

Estados: `verified`, `not_found`, `revoked`, `expired`, `unanchored`, `chain_mismatch`.

## `POST /api/agent/chat`

Público, rate limit 15/min. Acepta hasta 20 mensajes.

```bash
curl -X POST http://localhost:3000/api/agent/chat \
  -H 'Content-Type: application/json' \
  -d '{"messages":[{"role":"user","content":"Verifica CC-2026-K7M2Q9X4"}]}'
```

```json
{
  "reply": "✅ Válido y verificado en Solana\n\n**María Fernanda Ríos**…",
  "mode": "ai",
  "toolsUsed": ["verify_certificate"]
}
```

`mode`: `ai` (OpenAI) u `offline` (motor local). `toolsUsed` permite auditar qué datos se consultaron.

## `POST /api/auth/login`

```json
{ "password": "…" }
```

`200 { "ok": true, "mode": "issuer" }` + cookie. Errores: `401 INVALID_CREDENTIALS`, `429 RATE_LIMITED`, `503 AUTH_MISCONFIGURED`.

## `POST /api/auth/logout`

Elimina la cookie. `200 { "ok": true }`.

## Rate limits

| Endpoint | Límite |
| --- | --- |
| Login | 5 / 10 min por IP |
| Emisión | 20 / hora por IP |
| Verificación | 20 / min por IP |
| Búsqueda por ID | 60 / min por IP |
| Agente | 15 / min por IP |

Los límites son por instancia (memoria). Para límites globales, sustituir por Upstash Redis; ver [SECURITY.md](./SECURITY.md).
