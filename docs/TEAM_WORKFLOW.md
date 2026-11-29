# Flujo de trabajo de equipo — CertiChain AI

El proyecto se organiza como si lo desarrollara un equipo de ingeniería, aunque el mantenimiento lo realice una sola persona. Las responsabilidades son **áreas de trabajo**, no identidades ni colaboradores ficticios. Todos los commits pertenecen al usuario real autenticado en Git.

## 1. Ramas

| Rama | Propósito | Protección recomendada |
| --- | --- | --- |
| `main` | Código estable desplegado en producción. | PR obligatorio, CI verde, sin force-push. |
| `develop` | Integración de funcionalidades verificadas. | PR obligatorio, CI verde. |
| `feat/dashboard` | Panel del emisor y métricas. | — |
| `feat/certificate-registration` | Formulario, hash y emisión. | — |
| `feat/certificate-verification` | Verificación por archivo/hash/ID. | — |
| `feat/ai-agent` | Copiloto, tools y prompt. | — |
| `feat/solana-integration` | Anclaje y re-verificación on-chain. | — |
| `feat/supabase` | Persistencia, migraciones y RLS. | — |
| `feat/public-verification` | Página pública y QR. | — |
| `feat/ui-improvements` | Landing, diseño y accesibilidad. | — |
| `fix/build-errors` | Correcciones de compilación/tipos. | — |
| `fix/security` | Endurecimiento y auditoría. | — |
| `fix/solana-transactions` | Confirmación, reintentos y errores RPC. | — |
| `fix/ui-bugs` | Regresiones visuales. | — |

Reglas:

- No se trabaja directamente en `main` para funcionalidades nuevas.
- Cada rama nace de `develop` y se integra por Pull Request.
- Una rama debe contener cambios reales y verificables; no se crean ramas ni commits vacíos.
- Los merges a `develop` usan `--no-ff` para conservar el contexto; `develop → main` se hace por PR.
- Tras fusionar, borrar la rama remota.

## 2. Responsabilidades

| Rol | Módulos | Criterio de aceptación |
| --- | --- | --- |
| **Frontend Engineer** | `src/app/**`, `src/components/**` | Accesible, responsive, estados de carga/error/vacío. |
| **Backend Engineer** | `src/app/api/**`, `src/lib/certificates.ts`, repositorios | Validación, errores tipados, idempotencia. |
| **Blockchain Engineer** | `src/lib/solana/**`, scripts | Transacción confirmada, memo exacto, manejo de fondos. |
| **AI Engineer** | `src/lib/agent/**` | Tools reales, sin alucinaciones, límites de uso. |
| **QA Engineer** | `tests/**`, verificación manual | Cobertura de flujos y regresiones. |
| **DevOps Engineer** | `.github/**`, `vercel.json`, docs de deploy | CI verde, previews, rollback documentado. |

Una misma persona puede asumir varios roles; lo importante es que cada cambio tenga un responsable claro en la descripción del PR.

## 3. Commits

Conventional Commits, en inglés, en imperativo y sin periodos finales:

```text
feat: implement certificate registration interface
feat: add sha256 document hashing service
feat: integrate solana devnet memo anchoring
feat: implement agent tool calling
feat: add public certificate verification page
fix: resolve transaction confirmation timeout
security: harden issuer session cookies
docs: document deployment architecture
test: cover certificate revocation flow
chore: configure vercel production environment
```

Buenas prácticas:

- Un commit = un cambio coherente que compila.
- No se fragmenta artificialmente una modificación para simular actividad.
- No se cambian fechas ni autores (`--date`, `--author`) ni se crean commits vacíos.
- No se hace commit de `.env.local`, claves, tokens ni artefactos de build.
- El historial debe poder verificarse con `git log --graph --oneline`.

## 4. Ciclo de una funcionalidad

```bash
git checkout develop && git pull
git checkout -b feat/certificate-registration

# implementación + pruebas
npm run lint
npm run typecheck
npm test
npm run build
git diff --stat

git add <archivos>
git commit -m "feat: implement certificate registration flow"
git push -u origin feat/certificate-registration
gh pr create --base develop --fill
```

Checklist antes del PR:

- [ ] `npm run lint`
- [ ] `npm run typecheck`
- [ ] `npm test`
- [ ] `npm run build`
- [ ] Pruebas manuales del flujo tocado
- [ ] Sin secretos (`git diff`, archivos `.env`)
- [ ] Variables nuevas documentadas en `.env.example` y `docs/DEPLOYMENT.md`
- [ ] Respuestas públicas sin correo del titular
- [ ] Rate limiting en endpoints nuevos
- [ ] Migración SQL versionada si cambia el esquema

## 5. Revisión en solitario

Al no haber un segundo revisor, el PR incluye una autoevaluación explícita:

1. Leer el diff completo antes de fusionar.
2. Verificar que el preview de Vercel funciona.
3. Comprobar que el CI está verde.
4. Confirmar que no se rompió una ruta existente.
5. Dejar en el PR las pruebas realizadas y sus resultados.

No se autoaprueba un PR sin haber ejecutado la checklist. La trazabilidad del PR y del CI sustituye a la firma de un compañero.

## 6. Promoción a producción

```bash
# develop verificado en preview
gh pr create --base main --head develop --title "release: promote verified integration"
# merge del PR
npm run verify:deploy -- https://<produccion>
```

Criterios:

- CI verde en `develop`.
- Preview de `develop` probado.
- Health check `ok`.
- Una emisión y una verificación reales comprobadas.
- Sin migraciones destructivas pendientes.

## 7. Releases

- Etiquetas semánticas cuando se estabilice una versión: `v0.1.0`, `v0.2.0`.
- El changelog se deriva de los commits; no se inventan entradas.
- Un release incluye: URL de producción, commit desplegado y resultado de la verificación.
