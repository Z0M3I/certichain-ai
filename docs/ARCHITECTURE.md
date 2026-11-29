# Arquitectura — CertiChain AI

## 1. Principio rector

La verificación no debe depender de que el emisor esté disponible ni de que el verificador confíe en una base de datos privada. Por eso el sistema separa:

- **Integridad del documento:** hash SHA-256 calculado a partir del archivo exacto.
- **Prueba temporal:** transacción firmada en Solana que contiene el hash y el ID.
- **Metadatos académicos:** fila en Postgres, consultable por ID público.
- **Interpretación:** agente de IA que usa herramientas reales, nunca memoria inventada.

La base de datos puede corregir un estado (por ejemplo, revocar), pero no puede fabricar una prueba on-chain que no exista.

## 2. Capas

```text
┌───────────────────────────────────────────────────────────────┐
│ Presentación (React Server + Client Components)               │
│ Landing · /verify · /verify/[id] · /register · /dashboard      │
│ /agent · /login                                                │
├───────────────────────────────────────────────────────────────┤
│ Route Handlers (Node.js runtime)                              │
│ /api/verify · /api/certificates · /api/agent/chat · /api/auth  │
│ Validación Zod · rate limiting · sesión HMAC · errores tipados │
├───────────────────────────────────────────────────────────────┤
│ Dominio                                                       │
│ lib/certificates.ts  → emisión y verificación                 │
│ lib/agent/*          → prompt, tools, bucle de function calls │
├───────────────────────────────────────────────────────────────┤
│ Infraestructura                                               │
│ lib/repository.ts        → selecciona Supabase o memoria      │
│ lib/solana/*             → RPC, memo, anclaje, re-verificación │
│ lib/auth.ts              → tokens HMAC + cookies              │
└───────────────────────────────────────────────────────────────┘
```

### Por qué Next.js en Vercel

- Los Route Handlers permiten mantener la service role key y la clave de Solana en el servidor.
- El renderizado en servidor evita exponer datos privados en el HTML público.
- Vercel ofrece previews por rama y un runtime Node.js compatible con `@solana/web3.js`.
- `serverExternalPackages: ["@solana/web3.js"]` evita problemas de empaquetado del SDK.

## 3. Flujos

### 3.1 Emisión

```text
Emisor autenticado
  │
  ├─ POST /api/certificates (multipart)
  │     ├─ isIssuerAuthorized()          → sesión HMAC o demo local
  │     ├─ checkRateLimit(register)      → 20/hora por IP
  │     ├─ validateDocument()            → tipo y tamaño (≤ 4 MB)
  │     ├─ sha256Hex(buffer)             → huella del archivo
  │     ├─ repository.findByHash()       → duplicado → 409
  │     ├─ anchorCertificate()           → tx Memo firmada + confirmada
  │     └─ repository.create()           → metadatos + firma + slot
  │
  └─ 201 { certificate, explorerUrl, simulated }
```

El archivo se mantiene en memoria durante la petición y se descarta. No hay bucket de almacenamiento.

### 3.2 Verificación

```text
Verificador (anónimo)
  │
  ├─ POST /api/verify { document | sha256 | certificateId }
  │     ├─ checkRateLimit(verify)        → 20/min por IP
  │     ├─ hash del archivo (si aplica)
  │     ├─ repository.findByHash/Id()
  │     ├─ estado → revoked | expired | unanchored
  │     ├─ verifyAnchor()                → getTransaction + memo exacto
  │     └─ 200 { status, message, certificate, proof }
  │
  └─ Página /verify/[id]                 → misma comprobación en servidor
```

Estados posibles:

| Estado | Significado |
| --- | --- |
| `verified` | Existe, está activo y el memo on-chain coincide. |
| `revoked` | La institución lo revocó. |
| `expired` | La fecha de vigencia terminó. |
| `unanchored` | Registro local sin firma on-chain (modo demo). |
| `chain_mismatch` | La transacción no existe, falló o el memo no coincide. |
| `not_found` | No hay registro con ese hash/ID. |

### 3.3 Agente

```text
POST /api/agent/chat
  ├─ rate limit (15/min)
  ├─ sin OPENAI_API_KEY → offlineReply() determinista
  └─ con clave:
       messages + system prompt
         └─ chat.completions(tools=5)
              ├─ get_platform_stats
              ├─ lookup_certificate
              ├─ verify_certificate
              ├─ get_solana_status
              └─ list_recent_certificates
              → tool results (máx. 4 rondas)
              → respuesta final en español
```

Las herramientas se ejecutan en el servidor con el repositorio y la RPC. El modelo nunca recibe la service role key ni la clave de Solana.

## 4. Modelo de datos

Tabla `public.certificates` (ver migración completa en `supabase/migrations/0001_init.sql`):

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | uuid | PK interna, nunca pública. |
| `certificate_id` | text unique | `CC-AAAA-XXXXXXXX`, público. |
| `sha256` | char(64) unique | Huella del documento. |
| `holder_name` | text | Público en la página de verificación. |
| `holder_email` | text | Privado; nunca se serializa en respuestas públicas. |
| `institution`, `program`, `grade` | text | Metadatos académicos. |
| `issued_at`, `expires_at` | timestamptz | Vigencia. |
| `status` | text | `active`, `revoked`, `expired`. |
| `solana_signature`, `solana_slot` | text/bigint | Prueba on-chain. |
| `solana_network` | text | `devnet`, `mainnet-beta`, `simulated`. |
| `metadata` | jsonb | Nombre, tipo y tamaño del archivo. Sin contenido. |
| `created_at`, `updated_at` | timestamptz | Trigger para `updated_at`. |

Índices: `created_at desc`, `status`, `institution`, y firma parcial.

### RLS

```sql
alter table public.certificates enable row level security;
-- Sin políticas: solo la service role (servidor) puede leer/escribir.
```

El anon key no tiene acceso directo. Cualquier lectura pública pasa por un Route Handler que proyecta solo campos seguros.

## 5. Formato on-chain

Programa: SPL Memo `MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr`.

```text
certichain:v1:CC-2026-K7M2Q9X4:9f2c41d8...b4d8a715
```

- La transacción es firmada por la wallet emisora (`SOLANA_ISSUER_SECRET_KEY`).
- Se confirma con commitment `confirmed`.
- La verificación descarga la transacción, comprueba `meta.err === null`, localiza la instrucción Memo y compara el payload **exacto**.
- El slot y la firma se guardan para mostrarlos en la UI.

Ventajas del Memo program: sin despliegue de programa, costo mínimo y compatibilidad con cualquier explorador. Limitación: no permite revocación on-chain; se gestiona en base de datos y se refleja en la página pública.

## 6. Persistencia y fallback

`getRepository()` elige:

- **Supabase** si existen `NEXT_PUBLIC_SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`.
- **Memoria** en caso contrario (desarrollo, tests, previews sin secretos).

El fallback en memoria usa un `Map` en `globalThis`, por lo que:

- sobrevive al hot reload;
- se pierde al reiniciar el proceso;
- no se comparte entre instancias serverless.

La UI y el dashboard muestran el backend activo (`supabase` o `memory`) para evitar falsas expectativas.

## 7. Decisiones (ADR resumidas)

| Decisión | Alternativa descartada | Motivo |
| --- | --- | --- |
| SHA-256 del archivo | Guardar el PDF | Privacidad y minimización; el hash es suficiente para integridad. |
| Memo program | Programa Anchor con PDA | Menor complejidad operativa y costo; suficiente para un MVP verificable. |
| Service role solo servidor | Anon key + políticas públicas | Evita exponer la tabla completa y el correo del titular. |
| Sesión HMAC propia | Supabase Auth | Menos dependencias para un único emisor; migrable a Auth en multitenancy. |
| Rate limit en memoria | Upstash Redis | Cero infraestructura extra; documentado como límite por instancia. |
| Agente con tools | RAG sobre documentos | Los datos son estructurados y la verificación requiere la cadena, no similitud semántica. |
| Offline fallback | Fallar sin API key | La demo y la verificación siguen funcionando; se indica el modo. |

## 8. Modos de fallo

| Fallo | Comportamiento |
| --- | --- |
| Supabase caído | `/api/health` → `degraded`; dashboard muestra error; no se pierde la verificación on-chain de registros ya cargados en otra instancia. |
| RPC de Solana caído | La verificación devuelve error de red; no se declara válido. |
| Wallet sin SOL | Emisión → 503 con instrucción de airdrop. |
| Sin clave de Solana | Emisión bloqueada salvo `ALLOW_SIMULATED_ANCHOR=true` en local. |
| Sin OpenAI | Agente offline con herramientas deterministas. |
| Documento alterado | Hash distinto → `not_found`. |
| Fila manipulada | El memo no coincide → `chain_mismatch`. |

## 9. Escalabilidad

- Las rutas de lectura pueden cachearse en el futuro; hoy son dinámicas para reflejar revocaciones al instante.
- Las emisiones son secuenciales por institución; un programa Anchor con PDAs permitiría parallelism y revocación on-chain.
- Para múltiples instituciones: añadir `institution_id`, Auth con RLS por tenant y API keys.
