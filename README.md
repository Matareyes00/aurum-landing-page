# Aurum — sitio y Academy

Sitio de Aurum (*Human data quality for AI*). Vite + React, sitio estático, deploy en Vercel desde `main`.

| Ruta | Qué es | En producción |
|---|---|---|
| `/` | Landing para equipos de IA, con formulario de piloto | Sí |
| `/academy/` | Página pública de la Academy, con formulario de aplicación | Sí |
| `/verify/<id>` | Verificación pública de certificados (estática) | Sí |
| `/academy/app/` | Portal de la Academy: cursos, práctica, Codex, admin. Es un demo con login de prototipo | No |
| `/design/` | Muestra del sistema de diseño | No |

Las reglas visuales están en [DESIGN.md](DESIGN.md).

## Comandos

```bash
npm install
npm run dev            # http://localhost:5173 (sirve todas las rutas)
npm test               # vitest
npm run build          # build de producción: sin portal ni /design/
npm run build:demo     # build interno: suma /academy/app/ y /design/
npm run verify:academy # build demo + recorrido del portal con Chrome
```

## Variables de entorno (Vercel)

| Variable | Para qué | Si falta |
|---|---|---|
| `VITE_PILOT_FORM_URL` | Destino del formulario "Request a free pilot" | Abre el correo del visitante |
| `VITE_APPLY_FORM_URL` | Destino del formulario de aplicación a la Academy | Abre el correo del visitante |
| `VITE_BOOKING_URL` | Página de agenda (Calendly) del botón "Book a call" | El botón escribe a `hello@aurumvisual.com` |

Después de cargarlas hay que volver a desplegar.

**Formularios** (`src/forms/LeadForm.jsx`). Mandan un POST con JSON, así que el destino tiene que aceptar eso: un formulario de Formspree (`https://formspree.io/f/…`) sirve tal cual. Tally no recibe envíos de un formulario propio; para usar Tally habría que enlazar o incrustar su formulario.
La CSP de `vercel.json` permite `connect-src https://formspree.io`; con otro proveedor hay que cambiarla.

**Agenda** (`src/forms/BookCall.jsx`). Con una URL de `calendly.com` el botón abre el calendario en un modal (la CSP ya permite `frame-src https://calendly.com`). Con otra URL, abre esa página en una pestaña nueva.

## Contenido de la Academy

El contenido es dato, no código. Vive en `src/academy/content/` (formato en su `README.md`) y `build/academy-content.js` lo compila a JSON en el build: el navegador no descarga un parser de markdown ni de YAML.

Hay tres capas:

| Capa | Dónde | Qué es |
|---|---|---|
| `common` | `tracks/<track>/` con `layer: common` | Lo que vale para cualquier proyecto |
| `domain` | `tracks/<track>/` con `layer: domain` | La base de un dominio |
| `project` | `packs/<pack>/` | Un Project Pack: solo lo que cambia contra la guía base |

Un pack es una carpeta: `pack.yaml`, `rules.yaml`, `quiz.yaml` y `cards/*.md`. **Sumar un pack es copiar una carpeta**; no se toca ningún componente. El portal muestra primero el delta contra la guía base, después las rule cards y el quiz, y cada pregunta apunta a una regla (`rule:`), así el resultado dice qué reglas repasar.

Candados del pack: la práctica se abre al aprobar el quiz; la calificación se abre cuando un admin marca la sesión de calibración como hecha (Admin → People).

Severidad y veredicto son parámetros (`severity_params` en `pack.yaml`). Por defecto: Load = 4 × Major + Minor, y bandas 0–1 Ship, 2–3 Ship with notes, 4–7 Fix, 8+ Re-review.

**El repo es público y solo trae un curso, un pack y un Codex de muestra.** El material real (cursos, taxonomía, guías, consignas de práctica, gold) se guarda fuera del repo y no se escribe en el código.

### Claves y gold (límite conocido, deuda P1)

El portal no tiene backend: todo lo que usa llega al navegador. Lo que sí está hecho:

- El build descarta `gold_annotation`, `seed_log`, `answer_key`, `decoys`, `seeded_errors` y `expected_*`, y nunca lee la carpeta `gold/` de un pack. Hay tests que lo comprueban.
- El Gold Score no se calcula en el portal. Se calcula con un script sobre el JSON exportado y un archivo de gold que vive fuera del repo:
  `node scripts/score-gold.mjs <exports.json> <gold.yaml>` (regla y ejemplo de 88,2% en `build/gold-score.js` y su test).

Lo que **no** se puede garantizar sin backend:

- Las respuestas de los quizzes de lección y de pack viajan en el bundle, porque se corrigen en el navegador. Sirven para aprender, no para calificar.
- El progreso, los candados y el tiempo por ítem se guardan en `localStorage`: quien usa el navegador puede cambiarlos.
- El login es de prototipo.

Por eso una calificación real hoy se corre así: el portal captura las respuestas y el tiempo, se exporta el JSON y se puntúa afuera. Mover quizzes de calificación, candados y puntaje a un backend es deuda **P1**.

### Bajo ancho de banda

- Texto primero: en la mesa de tareas el clip no se pide hasta que la persona lo carga. Si la tarea tiene copia liviana (`proxySrc`), se ofrece esa primero.
- La mesa de tareas y el admin se descargan solo al abrirlos. Una lección sin video pesa unos 90 KB comprimida (límite 300 KB; `npm run verify:academy` lo mide y falla si se pasa). Las fuentes de Google van aparte y no entran en esa cuenta.
- Las respuestas de un quiz se guardan en el dispositivo a cada cambio: un corte de conexión o cerrar la pestaña no las pierde. Un guardado que falla se reintenta al volver la conexión o con el botón del aviso.
- Deuda: leer lecciones sin conexión desde cero (service worker) y generar las copias livianas de video.

## Certificados

`src/verify/certificates.json` es el registro. Para emitir uno: un fundador agrega la entrada, el otro la revisa contra la planilla de puntajes, y se despliega.
Un certificado es por **dominio y nivel** (`foundations`, `reviewer-l1`, `annotator-l1`, `l2`). La página solo muestra los campos de `PUBLIC_FIELDS` (`src/verify/registry.js`): un cliente, un proyecto o un pack nunca aparecen, aunque alguien los escriba en el archivo.

La página `/verify/<id>` muestra el estado y la nota de que AQS-01 es un marco interno, no una acreditación externa.
Hoy el registro solo tiene una entrada de muestra (`AQS1-C000-00-SMPL`).

## Portal (demo)

Todo vive en el navegador (`localStorage`, clave `aurum-academy-db:v3`). Las contraseñas del demo están en el bundle, por eso no se publica.
Para la cohorte 001 alcanza con formulario + planilla + invitación; el backend real queda para después.
