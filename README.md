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

Los cursos son markdown con frontmatter YAML en `src/academy/content/tracks/` (formato en `src/academy/content/README.md`).
`src/academy/app/content.js` los carga y arma Track → Course → Module → Quiz → Practice. Sumar un track es sumar una carpeta.

**El repo es público y solo trae un curso y un Codex de muestra.** El material real (cursos, taxonomía, guías, consignas de práctica) se guarda fuera del repo y no se escribe en el código.

## Certificados

`src/verify/certificates.json` es el registro. Para emitir uno: un fundador agrega la entrada, el otro la revisa contra la planilla de puntajes, y se despliega.
La página `/verify/<id>` muestra el estado y la nota de que AQS-01 es un marco interno, no una acreditación externa.
Hoy el registro solo tiene una entrada de muestra (`AQS1-C000-00-SMPL`).

## Portal (demo)

Todo vive en el navegador (`localStorage`, clave `aurum-academy-db:v3`). Las contraseñas del demo están en el bundle, por eso no se publica.
Para la cohorte 001 alcanza con formulario + planilla + invitación; el backend real queda para después.
