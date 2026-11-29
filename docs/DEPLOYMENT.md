# Despliegue — CertiChain AI

Esta guía cubre la preparación de producción, la conexión con GitHub y Vercel, las variables de entorno, la verificación del despliegue y el procedimiento de actualización.

> **Regla:** no se considera desplegado hasta que `npm run verify:deploy -- <url>` pase y `/api/health` devuelva `status: "ok"` con base de datos y Solana operativos.

## 1. Requisitos

- Cuenta de GitHub con acceso al repositorio `Z0M3I/certichain-ai`.
- Cuenta de Vercel con permiso para importar repositorios.
- Proyecto de Supabase (plan gratuito suficiente).
- Wallet de Solana Devnet financiada (`npm run solana:keygen` + `npm run solana:airdrop`).
- Clave de OpenAI (opcional; sin ella el agente funciona en modo offline).
- Node.js ≥ 20.9 y npm.

## 2. Preparar Supabase

1. Crear un proyecto en <https://supabase.com> (región más cercana).
2. Abrir **SQL Editor** y ejecutar el contenido de [`supabase/migrations/0001_init.sql`](../supabase/migrations/0001_init.sql).
3. Verificar en **Table Editor** que existe `public.certificates`.
4. Copiar de **Project Settings → API**:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `service_role` secret → `SUPABASE_SERVICE_ROLE_KEY`
   - `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY` (opcional)

La tabla tiene RLS activo y **ninguna** política: solo la service role puede acceder. No ejecutes consultas desde el navegador con la anon key.

## 3. Preparar la wallet emisora de Solana

```bash
npm install
npm run solana:keygen
```

El script imprime la clave pública y una línea `SOLANA_ISSUER_SECRET_KEY=...`. Guárdala directamente en Vercel (nunca en el repositorio).

```bash
# Añade la clave a .env.local para fondearla
npm run solana:airdrop
```

Si el faucet está limitado, usa <https://faucet.solana.com> con la clave pública. Verifica el saldo:

```bash
npx tsx -e "import {Connection,PublicKey,LAMPORTS_PER_SOL} from '@solana/web3.js'; const c=new Connection('https://api.devnet.solana.com'); console.log(await c.getBalance(new PublicKey('<PUBLIC_KEY>'))/LAMPORTS_PER_SOL)"
```

## 4. Variables de entorno

### Producción (Vercel → Settings → Environment Variables)

| Variable | Valor | Entornos |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | URL final de producción, sin `/` | Production |
| `ADMIN_PASSWORD` | Contraseña larga y única | Production, Preview |
| `DEMO_PASSWORD` | Credencial pública de jurado, solo lectura | Production, Preview |
| `AUTH_SECRET` | `openssl rand -base64 48` | Production, Preview |
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto | Production, Preview |
| `SUPABASE_SERVICE_ROLE_KEY` | service role (secreta) | Production, Preview |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon (opcional) | Production, Preview |
| `SOLANA_RPC_URL` | `https://api.devnet.solana.com` | Production, Preview |
| `SOLANA_NETWORK` | `devnet` | Production, Preview |
| `SOLANA_ISSUER_SECRET_KEY` | wallet emisora (secreta) | Production, Preview |
| `ALLOW_SIMULATED_ANCHOR` | `false` | Production, Preview |
| `OPENAI_API_KEY` | clave de OpenAI (secreta) | Production, Preview |
| `OPENAI_MODEL` | `gpt-4o-mini` | Production, Preview |

Notas:

- `NEXT_PUBLIC_APP_URL` debe ser la URL definitiva; se usa en QR y metadatos. Tras el primer deploy, asígnala y vuelve a desplegar.
- En Preview puedes usar una contraseña distinta y un proyecto Supabase de staging. **No** compartas la wallet de producción con previews si no es necesario.
- `ALLOW_SIMULATED_ANCHOR=true` solo para demos locales; en producción debe ser `false` para que no existan credenciales sin prueba on-chain.
- No marques ninguna variable como "Sensitive" si necesitas leerla en build; `NEXT_PUBLIC_*` debe estar disponible en build.

### CLI (alternativa)

```bash
npx vercel login
npx vercel link

# Repite para cada variable y entorno
npx vercel env add ADMIN_PASSWORD production
npx vercel env add AUTH_SECRET production
npx vercel env add NEXT_PUBLIC_SUPABASE_URL production
npx vercel env add SUPABASE_SERVICE_ROLE_KEY production
npx vercel env add SOLANA_ISSUER_SECRET_KEY production
npx vercel env add OPENAI_API_KEY production
npx vercel env add NEXT_PUBLIC_APP_URL production
```

Con token (CI o terminal no interactiva):

```bash
export VERCEL_TOKEN=...
npx vercel --prod --yes --token "$VERCEL_TOKEN"
```

## 5. Conectar GitHub con Vercel

### Opción A — Dashboard (recomendada)

1. Vercel → **Add New → Project** → importar `Z0M3I/certichain-ai`.
2. Framework preset: **Next.js** (detectado automáticamente).
3. Root directory: `./`.
4. Build command: `npm run build`; install: `npm install`; output: `.next`.
5. Añadir las variables del apartado 4.
6. **Deploy**.
7. En **Settings → Git**:
   - Production Branch: `main`.
   - Preview Deployments: todas las ramas (por defecto).
   - Pull Requests: habilitados.
8. En **Settings → Domains**, anotar la URL `*.vercel.app` o el dominio propio.

### Opción B — CLI

```bash
npx vercel link
npx vercel --prod
```

La integración Git se configura después en el dashboard para que los pushes y PRs generen previews automáticos.

## 6. Verificar el despliegue

```bash
npm run verify:deploy -- https://<tu-dominio>
```

El script comprueba:

- `/` (landing) contiene “CertiChain”.
- `/verify` y `/agent` responden `200`.
- `/dashboard` y `/register` responden `200` o redirección a `/login`.
- `/api/health` responde `200` (`ok`) o `503` con detalle.
- `/api/stats` devuelve métricas.

Comprobaciones manuales obligatorias:

1. **Salud:** abrir `/api/health` y confirmar `database.backend = "supabase"`, `database.ok = true`, `solana.reachable = true`.
2. **Autenticación:** `/login` con `ADMIN_PASSWORD`; acceso al dashboard.
3. **Emisión real:** subir un PDF en `/register`; confirmar `simulated: false` y enlace a Solana Explorer con transacción confirmada.
4. **Verificación:** subir el mismo PDF en `/verify` → `verified`; subir una versión alterada → `not_found`.
5. **Página pública:** `/verify/<ID>` muestra QR, hash y prueba on-chain.
6. **Revocación:** revocar desde el dashboard y verificar que la página pública pasa a `revoked`.
7. **Agente:** preguntar por el ID emitido; la respuesta debe citar la transacción real y marcar `mode: "ai"` si hay OpenAI.
8. **Secretos:** verificar que ninguna clave aparece en el HTML, en `/_next/static` ni en el repositorio.

## 7. Previews y promoción

Flujo esperado:

```text
feat/* ──PR──▶ develop ──preview──▶ QA
                  │
                  └──PR──▶ main ──▶ Production
```

- Cada push a una rama genera un Preview Deployment.
- Cada PR hacia `develop` o `main` recibe su propia URL; pruébala antes de fusionar.
- Solo se promociona a `main` cuando `develop` está verificado en preview.
- Tras fusionar a `main`, Vercel despliega producción automáticamente.

## 8. Actualización de la aplicación

```bash
git checkout develop
git pull origin develop
# trabajo en rama feat/*
npm run lint && npm run typecheck && npm test && npm run build
git push origin feat/mi-cambio
gh pr create --base develop
# tras revisión y merge:
git checkout main
git pull origin main
npm run verify:deploy -- https://<tu-dominio>
```

## 9. Rollback

- **Vercel:** Deployments → elegir un deployment estable → **Promote to Production** (instantáneo).
- **Git:** `git revert <commit>` en `main` y push; Vercel reconstruye.
- **Base de datos:** Supabase → Database → Backups. La migración es aditiva; no borra datos.

## 10. Solución de problemas

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| `/api/health` → `database.ok=false` | Migración no ejecutada o clave incorrecta | Ejecutar SQL y revisar `SUPABASE_SERVICE_ROLE_KEY`. |
| Emisión → `503 ANCHOR_UNAVAILABLE` | Wallet sin SOL o clave ausente | `npm run solana:airdrop`; revisar `SOLANA_ISSUER_SECRET_KEY`. |
| Emisión → `ALLOW_SIMULATED_ANCHOR` | Falta wallet en el entorno | Configurar la wallet; no activar simulación en producción. |
| Login → `503 AUTH_MISCONFIGURED` | `AUTH_SECRET` ausente o < 32 caracteres | Generar con `openssl rand -base64 48` y redeploy. |
| Build falla en Vercel | Variables de build o versión de Node | Revisar logs; Node 22 está probado en CI. |
| Agente responde en offline | `OPENAI_API_KEY` ausente o inválida | Configurar la clave y redeploy. |
| QR apunta a localhost | `NEXT_PUBLIC_APP_URL` incorrecta | Corregir y redeploy (se incrusta en build). |
| Preview sin datos | Supabase no configurado en Preview | Añadir variables al entorno Preview. |

## 11. Registro de despliegue

| Elemento | Valor |
| --- | --- |
| Repositorio | <https://github.com/Z0M3I/certichain-ai> |
| Producción | <https://certichain-ai-three.vercel.app> (verificada) |
| Preview | Generada por rama/PR, sin protección de autenticación |
| Proyecto Vercel | `remycopatiti-6757s-projects/certichain-ai` |
| Región de funciones | `gru1` (São Paulo) |
| Rama de producción | `main` |
| Rama de integración | `develop` |
| Supabase | proyecto `snkudmktdysahabjouej` · `sa-east-1` |
| Migración aplicada | `0001_init.sql` |
| Wallet emisora (pública) | `AeZ139er6fc95UGVPZGzGF7foZY7CxZKsnP5kyszNFnU` |
| Red Solana | Devnet · 5 SOL de prueba |
| Certificado demo | `CC-2026-KZ9M5LM7` |
| Transacción demo | <https://explorer.solana.com/tx/2ohqMC4N67CqCtdDJsD7zEqFpmHed7N1NwMHuYYnrvLpbE4ZSh8L3ZFEw7p5uGrKxFaG15u2CS1EYb47oYMAnMZZ?cluster=devnet> |
| Agente IA | Modo offline hasta configurar `OPENAI_API_KEY` |
| Última verificación | 2026-11-29 · 7/7 comprobaciones OK |

Este registro se actualiza únicamente con URLs comprobadas. No se anota una URL como activa sin que el script de verificación pase.

### Evidencia de la verificación

```text
✓ Landing              200
✓ Verificador          200
✓ Agente IA            200
✓ Panel (auth)         307
✓ Emisión (auth)       307
✓ Health API           200
✓ Stats API            200
```

- `/api/health`: `database.backend = supabase`, `database.ok = true`, `solana.reachable = true`.
- Emisión real: `CC-2026-KZ9M5LM7` anclada en el slot `527467796`, `simulated: false`.
- Lectura on-chain: la transacción existe, no tiene error y el memo coincide con
  `certichain:v1:CC-2026-KZ9M5LM7:a27f51dedff68a73eb9e8e0069ee871d6c4d74f3918ac0ebde2931a20f5a1dfb`.
- Supabase: la fila persiste con `status = active` y `solana_network = devnet`.
- El registro de prueba previo y la emisión simulada se eliminaron para dejar solo evidencia real.
