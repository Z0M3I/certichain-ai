# Seguridad — CertiChain AI

## 1. Activos a proteger

| Activo | Impacto si se compromete |
| --- | --- |
| `SOLANA_ISSUER_SECRET_KEY` | Un atacante podría firmar anclajes fraudulentos con la identidad de la institución. |
| `SUPABASE_SERVICE_ROLE_KEY` | Acceso total a certificados y correos de titulares, saltándose RLS. |
| `ADMIN_PASSWORD` / `AUTH_SECRET` | Emisión no autorizada y falsificación de sesiones. |
| `OPENAI_API_KEY` | Coste económico y abuso del agente. |
| Documentos originales | Privacidad de los egresados. |
| Integridad de la prueba on-chain | Pérdida de confianza en la verificación. |

## 2. Modelo de amenazas (resumen)

| Amenaza | Control |
| --- | --- |
| Alterar un PDF | SHA-256 distinto → `not_found`. |
| Inventar un certificado en la base | No existe memo on-chain → `unanchored`/`chain_mismatch`. |
| Modificar una fila para que parezca válida | El memo firmado no coincide → `chain_mismatch`. |
| Robar la service role key | Solo servidor; RLS sin políticas; rotación documentada. |
| Fuerza bruta al login | Rate limit 5/10 min + comparación en tiempo constante. |
| Secuestro de sesión | Cookie httpOnly, SameSite=Lax, Secure en producción, expiración 8 h, firma HMAC. |
| CSRF en escrituras | SameSite=Lax + endpoints JSON/multipart; no hay formularios cross-site con cookies. |
| Abuso de cómputo/IA | Rate limits por IP y máximo de rondas de herramientas (4). |
| Inyección de prompt | El agente solo ejecuta 5 herramientas de solo lectura; no emite ni accede a secretos. |
| Enumeración de certificados | IDs aleatorios de 8 caracteres (≈ 32^8) y rate limit de búsqueda. |
| Fuga de correo del titular | Proyección pública explícita que omite `holder_email`; probado en la suite. |
| Clickjacking | `X-Frame-Options: DENY`. |
| MIME sniffing | `X-Content-Type-Options: nosniff`. |

Fuera de alcance del MVP: ataques a la RPC pública de Solana, compromiso del proveedor de Supabase/OpenAI/Vercel, y verificación de identidad real del titular.

## 3. Gestión de secretos

- `.env.local` está en `.gitignore`; `.env.example` no contiene valores.
- CI falla si detecta un archivo `.env` versionado.
- La service role key y la clave de Solana **nunca** se importan en componentes cliente.
- Las variables `NEXT_PUBLIC_*` se consideran públicas; ninguna contiene secretos.
- Rotación:
  1. Generar nueva wallet (`npm run solana:keygen`) o clave de Supabase.
  2. Actualizar la variable en Vercel (Production y Preview).
  3. Redeploy.
  4. Revocar la clave anterior en el proveedor.
- Si se filtra una clave: rotar de inmediato, revisar logs de emisión y verificar transacciones recientes en el explorador.

## 4. Autenticación y autorización

- `ADMIN_PASSWORD` + `AUTH_SECRET` (≥ 32 caracteres) habilitan la consola.
- La sesión es un token `payload.signature`, firmado con HMAC-SHA256; el payload incluye `sub`, `iat`, `exp`.
- Comparación de contraseña y firma con `timingSafeEqual` / comparación de longitud constante.
- Si en producción falta `ADMIN_PASSWORD`, la emisión se bloquea (no se abre el panel). Si falta `AUTH_SECRET`, el login devuelve `503 AUTH_MISCONFIGURED`.
- `DEMO_PASSWORD` crea un rol **reviewer** de solo lectura: puede abrir `/dashboard` y consultar certificados/métricas, pero todas las rutas de escritura (`POST`/`PATCH`) exigen rol `issuer`. Es una credencial pública por diseño para jueces; no otorga emisión ni revocación.
- En desarrollo sin contraseña se habilita el modo demo, visible en la UI, y **nunca** en producción.
- Protección de páginas en servidor (`requireIssuerPage`) y de APIs (`isIssuerAuthorized`); no depende de ocultar botones.

### Limitación conocida

No hay roles múltiples ni auditoría por usuario. El modelo es de un único emisor institucional. El multitenancy con Supabase Auth y RLS por institución está en el roadmap.

## 5. Privacidad de documentos

- El archivo se lee en memoria (`arrayBuffer`) para calcular el hash y se descarta.
- No se escribe en disco, no se sube a un bucket y no se envía a la IA.
- Se persisten: nombre del archivo (truncado), MIME, tamaño, hash, metadatos académicos.
- El correo del titular es opcional y no se devuelve en ninguna respuesta pública.

## 6. Supabase

```sql
alter table public.certificates enable row level security;
-- Sin políticas → solo service role.
```

- El cliente de Supabase se instancia con `persistSession: false`.
- La clave anon no se usa actualmente; se reserva para futuras consultas con políticas explícitas.
- La migración crea constraints de formato para `sha256`, `certificate_id` y coherencia de fechas.

## 7. Rate limiting

Implementado en `src/lib/rate-limit.ts` con ventanas fijas en memoria:

| Endpoint | Límite |
| --- | --- |
| Login | 5 / 10 min |
| Emisión | 20 / hora |
| Verificación | 20 / min |
| Búsqueda | 60 / min |
| Agente | 15 / min |

**Limitación:** en Vercel cada instancia tiene su propio `Map`; no hay coordinación global. Para producción de alto tráfico, sustituir por Upstash Redis o Vercel KV manteniendo la misma interfaz `checkRateLimit`.

## 8. Cabeceras y transporte

`next.config.ts` aplica:

- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `X-DNS-Prefetch-Control: on`
- `poweredByHeader: false`

Vercel sirve HTTPS con HSTS a nivel de plataforma. La protección SSO de Vercel está desactivada para que la verificación pública y los previews sean accesibles sin autenticación; las rutas de emisión siguen protegidas por la sesión HMAC de la aplicación. No se ha definido una CSP estricta todavía; es una mejora pendiente porque Next.js requiere nonces para scripts inline.

## 9. Validación de entrada

- Zod en todos los cuerpos y formularios (`src/lib/validation.ts`).
- Límite de 4 MB por archivo y tipos MIME permitidos.
- Hash de 64 hex, ID con formato `CC-AAAA-XXXXXXXX`.
- Correos validados y opcionales.
- Fechas ISO y coherencia emisión/expiración.
- El agente limita mensajes a 20 y 4.000 caracteres por mensaje.
- Argumentos de herramientas parseados con Zod; errores devueltos como datos, nunca ejecutados.

## 10. Respuesta a incidentes

1. **Contener:** rotar `SOLANA_ISSUER_SECRET_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `AUTH_SECRET`, `ADMIN_PASSWORD`, `OPENAI_API_KEY` según el alcance.
2. **Evaluar:** revisar transacciones de la wallet en Solana Explorer y registros de Supabase.
3. **Corregir:** revocar certificados afectados desde el panel; si hay anclajes fraudulentos, documentarlos públicamente.
4. **Notificar:** informar a las instituciones y titulares afectados si hubo exposición de datos.
5. **Aprender:** añadir prueba de regresión y actualizar este documento.

## 11. Reporte de vulnerabilidades

Abre un issue privado o contacta al mantenedor del repositorio. No publiques secretos ni datos personales en issues públicos.
