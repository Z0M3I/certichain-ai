# Guion para el video de demostración

El video debe mostrar el sistema real, con una transacción verificable en Solana Devnet. No se deben usar capturas falsas ni datos inventados presentados como reales.

## Preparación

1. `.env.local` con Supabase, wallet fondeada y (opcional) OpenAI.
2. `npm run dev` funcionando en `http://localhost:3000`.
3. Un PDF de prueba (`diploma-demo.pdf`) y una copia alterada del mismo.
4. Navegador con la consola cerrada y sin datos personales reales.
5. Grabar pantalla con OBS o similar; 3–5 minutos.

## Escenas

### 1. Problema (20 s)

- Landing en `/`.
- Voz: “Un PDF se puede editar en segundos. CertiChain convierte cada certificado en una huella SHA-256 y la ancla en Solana.”

### 2. Emisión (60 s)

- `/login` → contraseña → `/dashboard`.
- Mostrar métricas y estado de infraestructura (`Supabase`, `Solana`, `OpenAI`).
- `/register`: completar datos de ejemplo, adjuntar `diploma-demo.pdf`.
- Mostrar el hash calculado en el navegador.
- Confirmar emisión.
- Señalar: ID público, red Devnet, enlace a la transacción, “página pública”.
- Abrir el enlace de Solana Explorer y mostrar el memo `certichain:v1:...`.

### 3. Verificación pública (45 s)

- Abrir `/verify/<ID>` en una ventana privada (sin sesión).
- Mostrar diploma, QR y estado “Verificado on-chain”.
- Volver a `/verify` y subir el mismo PDF → `verified`.
- Subir `diploma-demo-alterado.pdf` → `not_found`.
- Resaltar: “el documento nunca se almacena”.

### 4. Revocación (30 s)

- En el dashboard, revocar el certificado.
- Recargar `/verify/<ID>` → estado `revoked`.
- Explicar que la prueba on-chain permanece, pero la vigencia institucional cambia.

### 5. Agente IA (45 s)

- `/agent`.
- Preguntar: “Verifica el certificado <ID>”.
- Mostrar la etiqueta de herramienta `verificación on-chain` y la respuesta con la firma.
- Preguntar: “¿Cuántos certificados hay?” → estadísticas reales.
- Si no hay OpenAI: indicar que está en modo offline determinista, no fingir IA.

### 6. Arquitectura y cierre (30 s)

- Sección `/#arquitectura`.
- Mostrar `/api/health` con `status: ok`.
- Cerrar con la URL pública de producción y el repositorio.

## Lista de comprobación antes de publicar

- [ ] La transacción del video existe en Devnet y el memo coincide.
- [ ] La URL mostrada abre sin sesión y funciona.
- [ ] No aparecen claves, tokens ni correos reales.
- [ ] El dashboard muestra `supabase` como backend.
- [ ] El agente indica `IA activa` solo si realmente usa OpenAI.
- [ ] El video no afirma que Devnet es producción.
