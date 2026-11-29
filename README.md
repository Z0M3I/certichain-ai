# CertiChain AI

**Credenciales académicas verificables en Solana, con un agente de IA que comprueba en lugar de adivinar.**

CertiChain AI convierte un certificado académico en una huella SHA-256, ancla esa huella en Solana Devnet mediante una transacción Memo firmada por la institución y publica una página de verificación con QR. Cualquier empleador puede comprobar la autenticidad sin crear una cuenta y sin confiar en una captura de pantalla.

[![CI](https://github.com/Z0M3I/certichain-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/Z0M3I/certichain-ai/actions/workflows/ci.yml)
[![Live](https://img.shields.io/badge/live-certichain--ai--three.vercel.app-2ea44f?logo=vercel)](https://certichain-ai-three.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org)
[![Solana](https://img.shields.io/badge/Solana-Devnet-9945FF)](https://solana.com)
[![Tests](https://img.shields.io/badge/tests-63%20passing-brightgreen)](#pruebas)
[![Release](https://img.shields.io/badge/release-v0.1.0-blue)](https://github.com/Z0M3I/certichain-ai/releases/tag/v0.1.0)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

> **Despliegue verificado:** <https://certichain-ai-three.vercel.app>  
> Supabase (São Paulo) · Solana Devnet · `/api/health` → `ok`  
> Certificado de demostración verificado on-chain: [CC-2026-KZ9M5LM7](https://certichain-ai-three.vercel.app/verify/CC-2026-KZ9M5LM7)  
> El agente opera en modo offline hasta configurar `OPENAI_API_KEY`. Detalles en [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Demo en vivo

| Recurso | Enlace |
| --- | --- |
| Aplicación | <https://certichain-ai-three.vercel.app> |
| Verificador | <https://certichain-ai-three.vercel.app/verify> |
| Certificado de demostración | <https://certichain-ai-three.vercel.app/verify/CC-2026-KZ9M5LM7> |
| Transacción en Solana | <https://explorer.solana.com/tx/2ohqMC4N67CqCtdDJsD7zEqFpmHed7N1NwMHuYYnrvLpbE4ZSh8L3ZFEw7p5uGrKxFaG15u2CS1EYb47oYMAnMZZ?cluster=devnet> |
| Agente IA | <https://certichain-ai-three.vercel.app/agent> |
| Estado del sistema | <https://certichain-ai-three.vercel.app/api/health> |
| Video de demostración | [certichain-ai-demo.mp4](https://github.com/Z0M3I/certichain-ai/releases/download/v0.1.0/certichain-ai-demo.mp4) |
| Video de presentación (2:35) | [certichain-demo-3min.mp4](https://github.com/Z0M3I/certichain-ai/releases/download/v0.1.0/certichain-demo-3min.mp4) |
| Panel para jurados | <https://certichain-ai-three.vercel.app/login> · contraseña `CertiChain-Jury-2026` (solo lectura) |
| Release v0.1.0 | <https://github.com/Z0M3I/certichain-ai/releases/tag/v0.1.0> |

### Capturas

| Landing | Verificación pública |
| --- | --- |
| ![Landing de CertiChain AI](docs/screenshots/01-landing.png) | ![Credencial verificada on-chain](docs/screenshots/02-public-verification.png) |

| Agente IA | Panel del emisor |
| --- | --- |
| ![Agente verificando un certificado real](docs/screenshots/03-ai-agent.png) | ![Panel con métricas y estado de infraestructura](docs/screenshots/04-issuer-dashboard.png) |

## Dev3pack Global Hackathon 2026

Proyecto construido y desplegado durante el hackathon **27–29 de noviembre de 2026**. El commit inicial del repositorio es del **28 de noviembre de 2026**; todas las funcionalidades se implementaron, probaron y desplegaron durante el evento. No hay código preexistente de otro proyecto. Se usaron herramientas de IA para acelerar la implementación; el código fue revisado, probado y es explicable.

- Open source bajo licencia MIT.
- Participación individual (1 persona; el máximo permitido es 4).
- Solana Devnet real, no una maqueta: [transacción verificable](https://explorer.solana.com/tx/2ohqMC4N67CqCtdDJsD7zEqFpmHed7N1NwMHuYYnrvLpbE4ZSh8L3ZFEw7p5uGrKxFaG15u2CS1EYb47oYMAnMZZ?cluster=devnet).
- Paquete de envío y mapeo de criterios: [docs/HACKATHON_SUBMISSION.md](docs/HACKATHON_SUBMISSION.md).

---

## Índice

- [Demo en vivo](#demo-en-vivo)
- [Dev3pack Global Hackathon 2026](#dev3pack-global-hackathon-2026)
- [Qué resuelve](#qué-resuelve)
- [Funcionalidades](#funcionalidades)
- [Arquitectura](#arquitectura)
- [Stack](#stack)
- [Inicio rápido](#inicio-rápido)
- [Variables de entorno](#variables-de-entorno)
- [Scripts](#scripts)
- [API](#api)
- [Pruebas y calidad](#pruebas-y-calidad)
- [Despliegue](#despliegue)
- [Flujo de trabajo en GitHub](#flujo-de-trabajo-en-github)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Seguridad y privacidad](#seguridad-y-privacidad)
- [Limitaciones conocidas](#limitaciones-conocidas)
- [Roadmap](#roadmap)
- [Licencia](#licencia)

## Qué resuelve

La verificación de títulos depende hoy de correos, llamadas y PDFs que cualquiera puede editar. CertiChain separa dos cosas que suelen confundirse:

1. **El documento** — nunca se sube a un servidor permanente. Se procesa en memoria y solo se guarda su hash.
2. **La prueba** — el hash y el ID se escriben en Solana. La cadena actúa como registro público, fechado e inmutable.

El resultado es una verificación de segundos, independiente de la disponibilidad del portal de la universidad, y auditable por terceros.

### Impacto y modelo

- **Problema:** el fraude de credenciales académicas escala con PDFs editables y procesos manuales de verificación.
- **Usuarios:** universidades que emiten, empleadores que verifican y egresados que comparten su credencial.
- **Diferenciación:** verificación pública sin cuenta, prueba on-chain independiente del emisor y minimización de datos (el documento nunca se almacena).
- **Modelo:** SaaS por institución para emisión y panel; verificación pública gratuita; API para portales de empleo y sistemas académicos.
- **Siguiente paso:** piloto con universidades de LatAm y un programa Anchor con PDA por certificado para revocación on-chain.

## Funcionalidades

| Módulo | Qué hace |
| --- | --- |
| **Emisión** | Formulario protegido con hash SHA-256 en el navegador y en el servidor, validación con Zod y anclaje on-chain. |
| **Anclaje Solana** | Transacción Memo `certichain:v1:<id>:<sha256>` firmada por la wallet emisora, con confirmación y slot. |
| **Verificación** | Por archivo, hash o ID. Relee la transacción desde la RPC y compara el memo exacto. |
| **Página pública** | Diploma renderizado, QR, prueba on-chain, estado de vigencia y enlaces al explorador. |
| **Panel emisor** | Métricas, últimas 25 emisiones, revocación/reactivación y salud de la infraestructura. |
| **Agente IA** | Copilot con function calling (OpenAI) y modo offline determinista si no hay clave. |
| **API** | Endpoints documentados para emisión, verificación, estadísticas y salud. |
| **Seguridad** | Sesión HMAC, cookies httpOnly, rate limiting, RLS en Supabase y cabeceras seguras. |

## Arquitectura

```text
┌──────────────────────────── Vercel (Next.js 16) ────────────────────────────┐
│                                                                             │
│  Browser            Route Handlers / Server Components                      │
│  ───────            ───────────────────────────────────                    │
│  /register  ──────▶ POST /api/certificates ──┐                              │
│  /verify    ──────▶ POST /api/verify         │                              │
│  /agent     ──────▶ POST /api/agent/chat     │                              │
│  /verify/:id ────▶ page + chain re-check     │                              │
│                                              ▼                              │
│                                    ┌──────────────────┐                     │
│                                    │  Certificate     │                     │
│                                    │  service         │                     │
│                                    └────┬────────┬────┘                     │
│                                         │        │                          │
│                              ┌──────────▼──┐  ┌──▼──────────────┐           │
│                              │  Supabase   │  │  Solana Devnet  │           │
│                              │  Postgres   │  │  Memo program   │           │
│                              │  RLS + svc  │  │  signed tx      │           │
│                              └─────────────┘  └─────────────────┘           │
│                                         │        │                          │
│                              ┌──────────▼────────▼───────┐                  │
│                              │  OpenAI gpt-4o-mini       │                  │
│                              │  tools → DB + chain       │                  │
│                              └───────────────────────────┘                  │
└─────────────────────────────────────────────────────────────────────────────┘
```

Decisiones clave y sus motivos están en [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). El modelo de amenazas, en [docs/SECURITY.md](docs/SECURITY.md).

## Stack

- **Framework:** Next.js 16 (App Router, React 19, TypeScript estricto, Turbopack).
- **Estilos:** Tailwind CSS 4, lucide-react, tipografía Instrument Serif + Inter.
- **Persistencia:** Supabase Postgres (service role, RLS sin políticas públicas) con fallback en memoria para desarrollo.
- **Blockchain:** `@solana/web3.js` 1.x, SPL Memo program, Solana Devnet.
- **IA:** OpenAI `gpt-4o-mini` con function calling; motor offline determinista.
- **Calidad:** ESLint 9, Vitest 5 (63 pruebas), GitHub Actions, TypeScript.
- **Deploy:** Vercel (producción = `main`, previews = cada rama/PR).

## Inicio rápido

Requisitos: Node.js ≥ 20.9 y npm.

```bash
git clone https://github.com/Z0M3I/certichain-ai.git
cd certichain-ai
npm install
cp .env.example .env.local
```

### 1. Configurar autenticación local

```bash
# Genera un secreto de sesión
openssl rand -base64 48
```

Edita `.env.local`:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
ADMIN_PASSWORD=una-contraseña-local
AUTH_SECRET=<resultado-de-openssl>
ALLOW_SIMULATED_ANCHOR=true
```

`ALLOW_SIMULATED_ANCHOR=true` permite probar la emisión sin wallet. La UI marca esos registros como **simulados**; nunca se presentan como prueba on-chain.

### 2. (Opcional) Supabase

Sin Supabase la app usa un repositorio en memoria (se pierde al reiniciar). Para persistencia real:

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. Ejecuta [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) en el SQL Editor.
3. Copia la URL del proyecto y la **service role key** en `.env.local`.

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

### 3. (Opcional) Anclaje real en Solana Devnet

```bash
npm run solana:keygen     # imprime la clave pública y el secreto
# pega SOLANA_ISSUER_SECRET_KEY en .env.local
npm run solana:airdrop    # solicita 1 SOL de Devnet
```

### 4. Arrancar

```bash
npm run dev
# http://localhost:3000
```

La emisión está en `/register`, la verificación en `/verify` y el copiloto en `/agent`.

## Variables de entorno

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Sí | URL pública sin barra final. Se usa en QR, metadatos y enlaces. |
| `ADMIN_PASSWORD` | Producción | Contraseña de la consola emisora. Sin ella, la emisión se bloquea en producción. |
| `AUTH_SECRET` | Producción | Secreto HMAC de ≥ 32 caracteres para firmar sesiones. |
| `NEXT_PUBLIC_SUPABASE_URL` | Producción | URL del proyecto Supabase. |
| `SUPABASE_SERVICE_ROLE_KEY` | Producción | Clave de servicio **solo servidor**. Nunca la expongas al cliente. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | No | Reservada para futuras consultas desde el navegador. |
| `SOLANA_RPC_URL` | No | Por defecto `https://api.devnet.solana.com`. |
| `SOLANA_NETWORK` | No | `devnet` (por defecto) o `mainnet-beta`. |
| `SOLANA_ISSUER_SECRET_KEY` | Producción | Wallet emisora en base58, base64 o array JSON. Solo servidor. |
| `ALLOW_SIMULATED_ANCHOR` | No | `true` solo para demos locales. Debe ser `false` en producción. |
| `OPENAI_API_KEY` | No | Habilita el agente con LLM. Sin clave usa el motor offline. |
| `OPENAI_MODEL` | No | Por defecto `gpt-4o-mini`. |

Copia siempre [`.env.example`](.env.example). **Nunca** hagas commit de `.env.local` ni de claves.

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo. |
| `npm run build` | Build de producción. |
| `npm start` | Sirve el build. |
| `npm run lint` | ESLint. |
| `npm run typecheck` | TypeScript sin emitir. |
| `npm test` | Suite de Vitest (63 pruebas). |
| `npm run solana:keygen` | Genera una wallet emisora de Devnet. |
| `npm run solana:airdrop` | Fondea la wallet con 1 SOL de Devnet. |
| `npm run verify:deploy -- <url>` | Comprueba rutas y APIs de un despliegue. |

## API

Documentación completa con ejemplos en [docs/API.md](docs/API.md).

| Método | Ruta | Auth | Descripción |
| --- | --- | --- | --- |
| `GET` | `/api/health` | — | Estado de base de datos, Solana y IA. |
| `GET` | `/api/stats` | — | Métricas agregadas. |
| `GET` | `/api/certificates` | Emisor | Lista las últimas emisiones. |
| `POST` | `/api/certificates` | Emisor | Emite y ancla un certificado (multipart). |
| `GET` | `/api/certificates/:id` | — | Datos públicos + verificación on-chain. |
| `PATCH` | `/api/certificates/:id` | Emisor | Revoca o reactiva. |
| `POST` | `/api/verify` | — | Verifica por archivo, hash o ID. |
| `POST` | `/api/agent/chat` | — | Conversación con el copiloto. |
| `POST` | `/api/auth/login` | — | Crea la sesión del emisor. |
| `POST` | `/api/auth/logout` | — | Cierra la sesión. |

## Pruebas y calidad

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

Cobertura actual de la suite:

- Hash SHA-256, IDs públicos y comparación de secretos.
- Base58 y serialización del memo on-chain.
- Validación de formularios, fechas y documentos.
- Repositorio en memoria (altas, duplicados, métricas, revocación).
- Flujo completo de emisión/verificación (simulado) y proyección pública sin email.
- Sesiones HMAC (firma, manipulación, expiración, configuración débil).
- Rate limiting y herramientas del agente (incluido el modo offline).
- Build de producción verificado en CI.

## Despliegue

**Estado: desplegado y verificado** en <https://certichain-ai-three.vercel.app>.

Guía paso a paso en [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). El procedimiento aplicado fue:

1. Conectar el repositorio a Vercel con producción en `main`.
2. Configurar las variables de entorno de producción y preview (Supabase, Solana, sesión).
3. Ejecutar la migración `0001_init.sql` en Supabase (`sa-east-1`).
4. Desplegar y verificar con `npm run verify:deploy -- https://certichain-ai-three.vercel.app`.
5. Emitir y verificar un certificado real en Solana Devnet (`CC-2026-KZ9M5LM7`).

## Flujo de trabajo en GitHub

El proyecto usa un modelo con `main` estable y `develop` como integración. Las funcionalidades viven en ramas `feat/*`, las correcciones en `fix/*` y se integran por Pull Request.

```text
main      ●──────────────●──────────────●   producción
           \            / \            /
develop     ●──●──●──●─●───●──●──●──●─●     integración
               \    /       \    /
feat/*          ●──●         ●──●           trabajo real por módulo
```

Convenciones de commits, roles de trabajo y checklist de PR en [docs/TEAM_WORKFLOW.md](docs/TEAM_WORKFLOW.md).

## Estructura del proyecto

```text
src/
  app/                    Rutas y Route Handlers
    api/                  health, stats, certificates, verify, agent, auth
    dashboard/            Panel del emisor (protegido)
    register/             Emisión (protegida)
    verify/               Verificador y página pública
    agent/                Copiloto
  components/             UI, formularios, chat, diploma, QR
  lib/
    agent/                Prompt, herramientas, bucle del agente
    repositories/         Implementaciones Supabase y memoria
    solana/               Conexión, memo, anclaje, verificación, salud
    auth.ts               Sesiones HMAC
    certificates.ts       Lógica de emisión y verificación
    validation.ts         Esquemas Zod
supabase/migrations/      SQL versionado
scripts/                  Keygen, airdrop, verificación de despliegue
tests/                    63 pruebas unitarias/integración
docs/                     Arquitectura, API, seguridad, despliegue, workflow
```

## Seguridad y privacidad

- El documento original **no se almacena**; solo hash, metadatos y prueba.
- La service role key y la clave de Solana solo existen en el servidor.
- Supabase tiene RLS activo y ninguna política pública.
- Las respuestas públicas omiten el correo del titular y los IDs internos.
- La verificación relee la cadena; un registro manipulado en la base no pasa como válido.
- Cabeceras `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy` y `Permissions-Policy`.
- Rate limiting en login, emisión, verificación y agente.

Detalles y limitaciones en [docs/SECURITY.md](docs/SECURITY.md).

## Limitaciones conocidas

- **Devnet por defecto.** No se declara aptitud para mainnet; requiere auditoría y una wallet financiada.
- **Un único emisor.** El modelo actual es mono-institución; el multitenancy está en el roadmap.
- **Rate limiting en memoria.** En serverless es por instancia; para límites globales usa Upstash Redis.
- **Fallback en memoria.** Sin Supabase, los datos no persisten ni se comparten entre instancias.
- **Sin verificación de identidad del titular.** La confianza recae en la institución emisora.

## Roadmap

- [ ] Multitenancy de instituciones con Supabase Auth.
- [ ] Programa Anchor propio (PDA por certificado) en lugar del Memo program.
- [ ] Revocación on-chain además de la base de datos.
- [ ] Webhooks y API keys por institución.
- [ ] Verificación de lote y exportación CSV.
- [ ] Panel de analíticas con series temporales.

## Licencia

MIT — ver [LICENSE](LICENSE).
