# Dev3pack Global Hackathon 2026 — paquete de envío

> **Entrega:** domingo 29 de noviembre de 2026. Confirma la hora UTC exacta en el dashboard de Dev3pack y envía con margen. El video debe durar **menos de 3 minutos**.

## Veredicto rápido

El proyecto **cumple los requisitos principales**: es un proyecto Solana real, open source, desplegado, con repositorio público, video de demo y participación individual permitida. Antes de enviar, cierra estos puntos:

| Punto | Estado | Acción |
| --- | --- | --- |
| Proyecto sobre Solana | ✅ Real | Transacción confirmada en Devnet |
| Open source | ✅ MIT | Repo público |
| Desplegado | ✅ Vercel | URL pública verificada |
| Video < 3 min | ✅ 45 s | Asset del release |
| Equipo | ✅ Solo | 1 persona |
| AI tools | ✅ Permitido | Uso declarado en README |
| Contract/program address | ⚠️ | Usar el ID del SPL Memo program + tx de prueba |
| Agente IA | ⚠️ | Modo offline; activar `OPENAI_API_KEY` si tienes una |
| Imágenes | ✅ | `docs/screenshots/` |
| Categoría / hub | ⚠️ | Elegir en el formulario |

## Datos para copiar y pegar

**Project name:** CertiChain AI

**One-liner (≤ 140 caracteres):**

> Credenciales académicas verificables: hash SHA-256 + anclaje real en Solana, con verificación pública y un agente que comprueba on-chain.

**Categoría sugerida:** Education · Identity · Infrastructure (elige la más cercana en el formulario).

**Hub:** Buenos Aires / Online (cámbialo si tu build station es otra).

**Contract / program address:**

```text
MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr
```

> CertiChain no despliega un programa propio: compone y verifica transacciones del **SPL Memo program** canónico. La prueba es la transacción firmada por la wallet emisora. Si el formulario exige un programa propio, indícalo en la descripción; no inventes una dirección.

**Acceso para jurados (solo lectura):**

```text
URL: https://certichain-ai-three.vercel.app/login
Contraseña: CertiChain-Jury-2026
```

> Este rol puede ver el panel, las métricas y los certificados, pero **no puede emitir ni revocar**. La emisión usa la contraseña privada del emisor.

**Proof transaction (Devnet):**

```text
2ohqMC4N67CqCtdDJsD7zEqFpmHed7N1NwMHuYYnrvLpbE4ZSh8L3ZFEw7p5uGrKxFaG15u2CS1EYb47oYMAnMZZ
```

**Links:**

- Live: https://certichain-ai-three.vercel.app
- Repo: https://github.com/Z0M3I/certichain-ai
- Video: https://github.com/Z0M3I/certichain-ai/releases/download/v0.1.0/certichain-ai-demo.mp4
- Certificado demo: https://certichain-ai-three.vercel.app/verify/CC-2026-KZ9M5LM7
- Transacción: https://explorer.solana.com/tx/2ohqMC4N67CqCtdDJsD7zEqFpmHed7N1NwMHuYYnrvLpbE4ZSh8L3ZFEw7p5uGrKxFaG15u2CS1EYb47oYMAnMZZ?cluster=devnet
- Health: https://certichain-ai-three.vercel.app/api/health

**Descripción corta (≈ 300 caracteres):**

> CertiChain AI convierte un certificado académico en una huella SHA-256 y la ancla en Solana Devnet con una transacción Memo firmada. Cualquier empleador sube el documento original y comprueba en segundos que coincide con la prueba on-chain, sin cuenta ni intermediarios. Incluye emisión, revocación, QR público y un agente con herramientas.

**Descripción larga:**

> La verificación de títulos depende de correos, llamadas y PDFs que cualquiera puede editar. CertiChain AI separa el documento de la prueba: el archivo se procesa en memoria y solo se persiste su hash SHA-256 y los metadatos académicos; la huella y el ID se escriben en Solana Devnet mediante una transacción del SPL Memo program firmada por la institución.
>
> El verificador puede subir el documento, pegar el hash o abrir la página pública con QR. La aplicación relee la transacción desde la RPC, comprueba que no tenga error y compara el memo exacto; si el registro fue manipulado, el resultado es `chain_mismatch`. El panel del emisor permite emitir, revocar y ver métricas. El agente consulta Supabase y Solana mediante cinco herramientas de solo lectura, con un motor offline determinista cuando no hay clave de LLM.
>
> Stack: Next.js 16, TypeScript, Tailwind 4, Supabase Postgres con RLS, @solana/web3.js, SPL Memo, Vercel, Vitest y GitHub Actions. 63 pruebas, build de producción y un despliegue verificado de punta a punta.

**Equipo:** Solo (1 persona). Cumple el mínimo de 1 y el máximo de 4.

**Built during the hackathon:** Sí. El commit inicial del repositorio es del **28 de noviembre de 2026**; todas las funcionalidades se implementaron y probaron durante el hackathon (27–29 nov 2026). No hay código preexistente de otro proyecto. Se usaron herramientas de IA para acelerar la implementación; el código fue revisado, probado y es explicable.

## Mapeo con los criterios de jueces

| Señal | Evidencia |
| --- | --- |
| Eligibility | Solana Devnet real, open source MIT, solo, video 45 s, Devnet permitido |
| Product clarity | Landing, demo de 3 pasos, verificador y página pública |
| Real-world impact | Fraude de credenciales, verificación para empleadores, universidades de LatAm |
| Demo quality | Video real (no pitch deck): landing, certificado verificado, agente, panel |
| Deployment | Vercel producción + preview, `/api/health` OK, Supabase y Solana operativos |
| Repo quality | README, arquitectura, API, seguridad, deployment, PRs, CI, 63 tests |
| Solana/SDK depth | Keypair, transacción Memo, confirmación, slot, relectura on-chain, memo exacto, explorer |
| Supabase | Persistencia real, migración SQL, RLS, service role solo servidor |

## Riesgos y cómo mitigarlos

1. **El agente está en modo offline.** Es un agente con herramientas reales y fallback determinista, pero no está llamando a un LLM en la demo. Si tienes una API key de OpenAI/Groq/DeepSeek/NoahAI, añádela antes de enviar y dilo en la descripción. Si no, describe honestamente el fallback; no afirmes que hay LLM en producción.
2. **No hay programa Anchor propio.** La integración usa el SPL Memo program. Es una decisión de arquitectura defendible para un MVP: menos superficie de ataque, coste mínimo y verificación con cualquier explorador. El roadmap incluye un programa Anchor con PDA por certificado y revocación on-chain.
3. **El video es silencioso.** Cumple duración y muestra el producto real. Si tienes 10 minutos, graba una versión con voz o añade subtítulos; no es obligatorio.
4. **Categoría/hub.** Elige la opción más cercana del formulario; no dejes campos vacíos.
5. **Deadline.** Confirma la hora UTC en el dashboard y envía el formulario completo, no solo el repo.

## Checklist de envío

- [ ] Confirmar hora límite en el dashboard.
- [ ] Paso 1: nombre, one-liner, categoría, contract address (Memo program), hub, descripción.
- [ ] Paso 2: subir `docs/screenshots/01-landing.png`, `02-public-verification.png`, `03-ai-agent.png`, `04-issuer-dashboard.png`, `05-architecture.png`.
- [ ] Paso 3: video, repo y live link.
- [ ] Paso 4: equipo (solo).
- [ ] Paso 5: revisar y enviar.
- [ ] Verificar el link del video en una ventana privada.
- [ ] Verificar la URL pública y el certificado demo.
