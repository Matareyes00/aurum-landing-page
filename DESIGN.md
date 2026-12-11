# Aurum — Sistema de diseño (v0.2, propuesta)

> **Estado:** aprobado por JC el 10/12 y aplicado en lo visual a las tres páginas (landing, `/academy/` y portal): fuentes, colores, tamaños, logo y motion.
> **Fase 3 aplicada el 10/12:** la landing (`src/App.jsx` + `src/styles/landing.css`) y `/academy/` (`src/academy/AcademyApp.jsx` + `academy.css`) se reescribieron con los componentes de `src/ui`. El sitio es **solo en inglés** y no hay selector de idioma.
> **Fase 4 aplicada el 10/12:** portal con el modelo Track → Course → Module → Quiz → Practice (el repo solo trae un curso de muestra; el material real vive fuera), 3 tipos de tarea, Codex de muestra con Major/Minor (la taxonomía real vive fuera del repo), página `/verify/<id>` y formularios y botón de agenda configurables por variables de entorno (ver README). Se borró el código de cine (`src/components`, `src/fx`, `src/i18n`, `global.css`, GSAP, Lenis).
> Fuente de verdad de los valores: [`src/styles/tokens.css`](src/styles/tokens.css). Componentes: [`src/ui/`](src/ui/).

## Cómo verlo

```bash
npm install
npm run dev          # → http://localhost:5173/design/
```

También en build: `npm run preview:demo` → http://localhost:4173/design/.
La página **no** entra al build de producción (`npm run build`, el que corre Vercel): solo se incluye con el flag `VITE_PORTAL_DEMO=1` (modo `demo`, ver `.env.demo`), igual que el portal demo.

## Principios

1. **Datos primero, no cine.** La interfaz tiene que leerse como una herramienta de trabajo: densa, clara y tranquila. El dorado señala, no decora.
2. **Solo tokens.** Ninguna vista nueva usa hex, px de tipografía, sombras o easings sueltos. Si falta un valor, se agrega a `tokens.css` y a este documento.
3. **Componentes antes que CSS nuevo.** Una vista nueva se arma con `src/ui/` y tokens de layout. Si hace falta un componente, se agrega a `src/ui/` con sus estados y su test.
4. **Accesible por defecto.** AA en todo texto, foco visible en todo control, nada que dependa solo del color, y respeto de `prefers-reduced-motion`.

---

## 0. Logo

Rediseño limpio, en SVG plano (sin texturas doradas, brillos ni Cinzel):

- **Símbolo** (`public/brand/aurum-symbol.svg`): el mismo concepto del original —dos escuadras de encuadre y un punto en el centro, "lo que se mira de cerca"— redibujado con geometría exacta: grilla de 48, brazos de 7, cortes a 45° y un único color plano.
- **Wordmark** (`public/brand/aurum-wordmark.svg`): AURUM dibujado a mano con trazo geométrico uniforme, en la familia visual de Inter. No depende de ninguna fuente cargada.
- **Lockups:** `aurum-lockup.svg` (oscuro: símbolo dorado + palabra marfil) y `aurum-lockup-paper.svg` (papel: símbolo `#7a5716` + palabra tinta).
- **Favicon:** `public/favicon.svg` (símbolo sobre negro con radio 10). Se mantiene `favicon.png` como respaldo.
- Reglas: el símbolo va siempre en dorado sólido (o en el color de texto si es monocromo); nada de degradados, sombras ni brillos; tamaño mínimo 16 px el símbolo y 72 px de ancho el lockup; aire alrededor igual al ancho de un brazo.
- Los PNG viejos (`aurum-word.png`, `symbol-*.png`, `lockup-footer.png`, `aurum-visual-word.png`) quedan en `public/` solo por compatibilidad con `og.png`; ya no se usan en la UI.

## 1. Auditoría (estado al 10/12)

| Área | Hoy | Problema |
|---|---|---|
| **Fuentes** | 5 familias: Cinzel (`--trajan`, 10 usos), Cormorant Garamond (`--serif`, 61), Courier Prime (`--mono`, 152), Inter (`--sans`, 3) y Manrope (`--portal-sans`, solo portal). Las tres páginas cargan todas desde Google Fonts | Serif como voz principal; el mono de máquina de escribir hace todo el trabajo de UI; carga pesada |
| **Tamaños** | 117 `font-size` distintos; los más usados son 0.52–0.62rem (**8–10 px**) | Ilegible y debajo de cualquier mínimo razonable; sin escala |
| **Color** | Base bien definida (`--black`, `--ivory`, `--gold`, `--gold-hi`, `--gold-deep`, `--muted`, `--faint`), pero **83 hex distintos** y **163 `rgba()` distintos** en CSS y JSX | Grises y dorados casi iguales repetidos; verdes y rojos funcionales improvisados (`#8fb489`, `#93b894`, `#d36e63`, `#e0563c`…) sin semántica |
| **Severidad** | El portal usa `low / medium / high / critical` en `IssueDialog`; no hay colores de severidad definidos | No coincide con Major/Minor de la demo de QC |
| **Espaciado** | ~40 valores de `gap`/`padding` (0.3rem, 0.35rem, 0.45rem, 0.65rem…) | Sin escala; todo a ojo |
| **Radios** | 0, 2, 3, 4, 7 y 10 px, 50 % y 999 px | Mezcla sin regla |
| **Sombras** | 12 sombras distintas, todas únicas (glows dorados, viñetas internas, 140 px de blur) | Efecto "cine", no jerarquía |
| **Motion** | `--ease-cinema`, letterbox, dust, light sweep, cursor frame, scramble de texto y sonido | Pensado para cine; pesa y distrae en una herramienta |
| **CSS** | `global.css` (2852 líneas), `portal.css` (1834) y `workflows.css` (579), sin tokens compartidos | El portal redefine paneles y bordes por su cuenta |

**Componentes que se repiten** (y que pasan a `src/ui/`): botones (`btn`, `wf-btn`, `link-btn`: 3 sistemas), campos (`field`, `pfield`, `wf-field`, `hp-field`: 4), paneles/cards (`Panel`, `course-card`, `profile-card`), `ProgressBar` (2 versiones: portal y `process-progress`), `stage-stepper`, `wf-modal`, `StatPill`, badges/tags (`course-card-badge`, `take-tag`).

---

## 2. Tipografía

**Decisión: Inter + JetBrains Mono.**

- **Inter** para todo: títulos, cuerpo y UI. Frente a Outfit: está diseñada para pantalla y tamaños chicos (x-height alta, buena en 12–14 px), tiene **números tabulares** (`tnum`), que importan en tablas de QC, scores y timestamps, cubre más idiomas (incluye los acentos de ES y la tipografía que necesite una cohorte multilingüe) y ya se carga en la landing. Outfit es geométrica y linda en display, pero pierde legibilidad en UI densa y no tiene tabulares.
- **JetBrains Mono** solo para datos: timestamps, IDs de clip, scores, códigos. Ceros con barra y `l/1/I` distinguibles, que es justo lo que un revisor necesita al copiar un ID.
- **Cinzel** queda **solo en el logotipo**, como imagen (`/aurum-word.png`, `/symbol-*.png`). No se carga como fuente web.
- Se eliminan Cormorant Garamond, Courier Prime y Manrope.

| Token | Tamaño | Uso | Peso | Interlineado |
|---|---|---|---|---|
| `--text-display` | 39→61 px (clamp) | Hero de la landing (`.ds-display`) | **500** (`--weight-display`) | `--leading-tight` 1.15 |
| `--text-3xl` | 39 px | H1 de vista (`.ds-h1`) | 500 | tight |
| `--text-2xl` | 31 px | H2 de sección (`.ds-h2`) | 500 | tight |
| `--text-xl` | 25 px | H3, título de modal | 600 | tight |
| `--text-lg` | 20 px | Lead, título de card | 400–600 | `--leading-snug` 1.35 |
| `--text-md` | 16 px | Cuerpo | 400 | `--leading-normal` 1.6 |
| `--text-sm` | 14 px | UI densa: labels, tablas, botones | 500 | snug |
| `--text-xs` | 12 px | Metadatos, eyebrows, ayuda | 500 | snug |

Escala modular 1.25 sobre 16 px. **Mínimo absoluto: 12 px** (`--text-xs`).

- **Titulares grandes y livianos:** display, h1 y h2 en peso 500 con `--tracking-display` (-0.03em) o `--tracking-tight` (-0.02em). El peso 600 queda para títulos chicos (h3, cards, modal).
- **La mono es la voz de los datos:** eyebrows (`.ds-eyebrow`), encabezados de tabla, metadatos (`.ds-meta`), timestamps, IDs y scores van en JetBrains Mono. Las eyebrows y los encabezados de tabla van en mayúsculas con `--tracking-caps`.
- **Titular con promesa concreta:** qué hacemos y qué evita el cliente, en una línea ("Every step, every hand, reviewed by people.").

## 3. Color

Tema oscuro único. Negro, marfil y dorado son la identidad; el resto es funcional.

| Token | Hex | Uso | Contraste |
|---|---|---|---|
| `--black` / `--surface-0` | `#070503` | Fondo de página | — |
| `--surface-1` | `#110d09` | Cards, paneles, tablas | — |
| `--surface-2` | `#1a1510` | Inputs, hover de fila | — |
| `--surface-3` | `#26201a` | Modales, popovers | — |
| `--ivory` / `--text-primary` | `#f1e9da` | Texto principal | 16.9 (s0) · 13.4 (s3) |
| `--text-secondary` | `#b7aa97` | Texto de apoyo | 8.9 (s0) · 7.1 (s3) |
| `--text-muted` | `#968b7b` | Ayuda, placeholders | 6.1 (s0) · **4.8 (s3)** |
| `--text-disabled` | `#6b6152` | Solo controles deshabilitados (exentos) | 3.0 (s2) |
| `--gold` | `#d4a94e` | Acento, CTA primario, foco | 9.3 (s0) · 7.4 (s3); negro sobre dorado 9.3 |
| `--gold-hi` | `#f6e2a0` | Hover del primario, texto seleccionado | 15.8 (s0) |
| `--gold-deep` | `#8a6420` | Pasos completados, bordes de tag acento | decorativo |
| `--border-strong` | `#86775f` | Borde de inputs y selects | 4.4 (s1) · 3.7 (s3) ≥ 3:1 (WCAG 1.4.11) |
| `--border-default` / `--border-subtle` | `#3a3127` / `#2a231b` | Cards, divisores | decorativo |
| `--success` / `-bg` | `#8fbf87` / `#23261b` | Pass, completado | 9.7 (s0) · 7.3 sobre su tinte |
| `--warning` / `-bg` | `#eb9a54` / `#302114` | **Minor** | 9.0 (s0) · 6.9 sobre su tinte |
| `--error` / `-bg` | `#ef7a6c` / `#301c17` | **Major**, errores de formulario | 7.4 (s0) · 5.9 sobre su tinte |
| `--info` / `-bg` | `#8db4dc` / `#222427` | Notas, información | 9.4 (s0) · 7.2 sobre su tinte |

**Acción primaria:** `--action-bg` / `--action-bg-hover` / `--action-text`. En oscuro es dorado con texto negro (9.3:1). En el tema papel pasa a tinta `#1d1710` con texto crema (16.6:1), porque el dorado sobre crema no llega a 3:1 de borde.

**Dorado como texto:** usar `--accent-text`, nunca `--gold` directo. En oscuro es `#d4a94e`; en papel, `#7a5716` (5.3:1). El foco usa `--focus-color` con la misma lógica.

**Severidad de QC:** `--severity-major` → error, `--severity-minor` → warning, `--severity-pass` → success, `--severity-note` → info. El warning es naranja y no amarillo, para que no se confunda con el dorado de marca.

### Tema papel (`data-theme="paper"`)

Claro y cálido, **solo para documentos** que se comparten o imprimen: reporte de QC, caso de muestra y certificado. La interfaz de producto y la landing siguen en oscuro. Los mismos componentes funcionan sin cambios porque solo cambian los tokens.

| Token | Hex | Contraste |
|---|---|---|
| `--surface-0` … `-3` | `#f6f0e4` · `#fbf7ef` · `#efe7d8` · `#ffffff` | — |
| `--text-primary` / `-secondary` / `-muted` | `#1d1710` / `#4f4536` / `#6b604f` | 14.5 / 7.6 / 5.0 sobre surface-2 |
| `--border-strong` | `#8c7d66` | 3.3 sobre surface-2 |
| `--success` · `--warning` · `--error` · `--info` | `#2f6b2a` · `#9a4f0e` · `#b1372a` · `#2c5a8a` | ≥ 4.9 sobre su tinte y sobre surface-2; texto blanco encima ≥ 6.0 |

Reglas:
- El dorado es **acento**: un CTA primario por vista, foco, selección. No se usa para texto largo ni para fondos grandes.
- Un color funcional siempre va con texto o ícono (el `SeverityBadge` lleva ícono + palabra).
- Las ratios se calcularon con la fórmula de luminancia relativa de WCAG 2.1. Todo texto ≥ 4.5:1 en cualquier superficie; controles ≥ 3:1.

## 4. Espaciado, radios, sombras, bordes y motion

- **Espaciado** (escala de 4): `--space-1` 4 · `-2` 8 · `-3` 12 · `-4` 16 · `-5` 24 · `-6` 32 · `-7` 48 · `-8` 64 · `-9` 96 px. Dentro de un componente: 1–4. Entre componentes: 4–6. Entre secciones: 8–9.
- **Radios:** `--radius-sm` 4 px (inputs, badges), `--radius-md` 8 px (botones, cards), `--radius-lg` 12 px (modales), `--radius-full` (tags, barras).
- **Sombras:** `--shadow-sm/md/lg`, solo para lo que flota (modal, popover, menú). La jerarquía normal se marca con superficie y borde, no con sombra ni glow.
- **Bordes:** 1 px (`--border-width`); foco con `--focus-ring` (anillo dorado de 2 px separado del control).
- **Motion:** `--duration-fast` 150 ms (hover, foco), `-base` 220 ms (aparición), `-slow` 360 ms (modales). Easings `--ease-standard`, `--ease-out` y `--ease-in`. Con `prefers-reduced-motion` las duraciones pasan a 0. **Se retiran** de la UI de producto: letterbox, dust, light sweep, cursor frame, scramble de texto y sonido.
- **Capas:** `--z-sticky` 100, `--z-overlay` 900, `--z-modal` 1000, `--z-toast` 1100.

## 5. Componentes (`src/ui/`)

Importar `src/ui/ui.css` una vez (ya importa los tokens) y los componentes desde `src/ui`. El contenedor raíz lleva `className="ds-root"`.

| Componente | Variantes / props | Estados cubiertos |
|---|---|---|
| `Button` | `primary` · `secondary` · `ghost` · `danger`; `sm` · `md` · `lg`; `loading` | hover, focus, disabled, loading (`aria-busy`) |
| `Input` / `Select` (+ `Field`) | `label`, `hint`, `error`, `required`, `options`, `placeholder` | hover, focus, disabled, error (`aria-invalid` + mensaje con `role="alert"` conectado por `aria-describedby`) |
| `Card` / `CardHeader` | estática; interactiva con `href` u `onClick`; `selected` | hover, focus, selected, disabled |
| `Table` | `columns` (`align`, `mono`, `render`), `rows`, `onRowClick`, `selectedId`, `empty` | hover de fila, focus y Enter/Espacio, seleccionada, fila con error, vacía |
| `SeverityBadge` | `major` · `minor` · `pass` · `note`; `count` | ícono + texto (no depende solo del color) |
| `Tag` | `neutral` · `accent`; toggle con `onClick` + `selected`; removible con `onRemove` | hover, focus, selected (`aria-pressed`), disabled |
| `Modal` | `title`, `description`, `footer`, `sm` · `md` · `lg` | foco atrapado, Escape, devuelve el foco, bloquea scroll, click en el fondo cierra |
| `Stepper` | `steps` (`label`, `hint`, `error`), `current`, `onSelect` | done (navegable), current (`aria-current="step"`), upcoming (disabled), error |
| `ProgressBar` | `value`, `label`, `tone` (`accent` · `success` · `warning` · `error`); sin `value` = indeterminada | determinada, indeterminada, acotada 0–100 |
| `SegmentTimeline` | `duration`, `segments` (`start`, `end`, `label`, `severity`), `title`, `showList` | pasos coloreados por severidad, lista con tiempos en mono; funciona en oscuro y en papel |

Clases de texto: `.ds-display`, `.ds-h1`, `.ds-h2`, `.ds-lead`, `.ds-eyebrow`, `.ds-meta`.

### Patrones

- **Hero con producto:** titular liviano a la izquierda y, a la derecha, una card con el trabajo real (frame del clip con la caja de la mano marcada, `SegmentTimeline` y conteo de severidades). Mostrar el producto en vez de atmósfera.
- **Reporte en papel:** encabezado con eyebrow mono, `.ds-h1`, metadatos mono y conteo de severidades; debajo, las líneas de tiempo y las acciones.

Ambos están en la página de muestra (`/design/`). El frame del clip en el hero es un placeholder (gradiente) hasta tener un clip propio con consentimiento.

El certificado no es un componente: es la página `/verify/<id>` (`src/verify/`), en tema papel. `Avatar` y `StatPill` siguen en `src/academy/app/components/ui.jsx`.

Tests: `src/ui/ui.test.jsx` (vitest + Testing Library).

### Referencias

v0.2 se ajustó con un benchmark de webs **públicas** del rubro (titulares livianos, mono para datos, mostrar el producto, tema claro para documentos) y con sistemas de diseño públicos como referencia general: IBM Carbon (tablas densas, steppers), Vercel Geist, Radix y GitHub Primer. No se usaron herramientas ni plataformas internas de terceros.

## 6. Revisión de escenas y vistas (Fase 3 y Fase 4)

Decisión: **se queda**, **se reescribe** o **se elimina**. Landing, Academy y portal: aplicado el 10/12. Las tablas quedan como registro de lo decidido.

### Landing `/`

| Escena (componente) | Hoy | Decisión | Qué cambia |
|---|---|---|---|
| Intro / ident (`Ident`) | Countdown "Aurum Visual presenta" | **Se elimina** | Es cine; retrasa el contenido |
| ESC. 00 Hero (`Hero`) | "La máquina ya aprendió a generar…", cine y "pagado en dólares" | **Se reescribe** | *Human data quality for AI*: manos, objetos, pasos y juicio. Logo como imagen; titular en Inter `--text-display` |
| ESC. 01 La escena que conocés (`Tension`) | Guion "cineasta a las 3:47 AM" (hoy no se monta en `App.jsx`) | **Se elimina** | Borrar el componente |
| Marquee (`Marquee`) | Transición con palabras de oficio | **Se elimina** | Decorativo |
| ESC. 02 El trabajo (`Mechanism`) | Codex de cine: Fotografía, Montaje, Color, Sonido | **Se reescribe** | "What we review": egocéntrico y robótica, video, video generativo, evals. Cards de `src/ui` |
| ESC. 03 El entrenamiento (`Training`) | Formación de cine (hoy no se monta) | **Se reescribe** | Bloque "Join the Academy", puente a `/academy/` |
| ESC. 04 El recorrido (`Process`) | Aplicás → Calibrás → Evaluás | **Se queda** | Copy nuevo; el travelling pasa a `Stepper` |
| ESC. 05 La comunidad (`Community`) | "Casa de cine" (hoy no se monta) | **Se elimina** | Volver solo cuando exista algo real (p. ej. Aurum for Africa) |
| ESC. 06 La promesa (`Promise`) | "Financiación: tu ojo", créditos rodantes | **Se elimina** | Promesa sin respaldo |
| ESC. 07 Casting (`Apply`) | `mailto` | **Se reescribe** | Formulario real (Tally) que guarde contactos; `Input`/`Select`/`Button` |
| Nueva: For AI teams | — | **Nueva** | QC humano sobre anotación automática; método checks → flags → revisión → reporte; caso de muestra anonimizado (`Table` + `SeverityBadge`); CTA "Request a pilot" |
| Nueva: Quiénes somos | — | **Nueva** | Fórmula aprobada, sin nombres |
| Nav, Footer | Cine + `LangToggle` | **Se quedan** | Restilo con tokens; footer con `hello@` |
| HUD, ScrollRail, StickyCTA | Contador "ESC 0X / 07", riel | **HUD y ScrollRail se eliminan**; StickyCTA **se queda** | El contador de escenas es cine |
| FX: Letterbox, Dust, LightSweep, CursorFrame, scramble, sound, grain, vignette | Atmósfera de cine | **Se eliminan** | Motion sobrio de tokens |

### Academy `/academy/`

| Sección | Decisión | Qué cambia |
|---|---|---|
| Hero "El nuevo oficio de mirar" | **Se reescribe** | Formación para datos humanos en varios dominios |
| AC. 01 El programa | **Se reescribe** | Tracks T0 / T1 / T2 como `Card` |
| AC. 02 Cómo funciona (filmstrip) | **Se queda** con otra forma | `Stepper` (Track → Curso → Módulo → Quiz → Práctica → Certificado) |
| AC. 03 Primera certificación (ticket) | **Se reescribe** | "Reviewer L1 — calibrated" |
| AC. 04 Función privada (reserva) | **Se reescribe** | Aplicación a la cohorte con pago publicado |

### Portal `/academy/app/` (demo, fuera de producción)

| Vista (ruta) | Decisión | Qué cambia |
|---|---|---|
| Login (`Login`) | **Se reescribe** | Hoy es auth de prototipo en el bundle. Para la cohorte 001: acceso por invitación (Fase 4.8); backend real es P2 |
| Inicio (`HomeView`, `#/`) | **Se queda** | Tokens + `Card`, `ProgressBar` |
| Cursos (`CoursesView`, `#/cursos`) | **Se reescribe** | Agrupado por track; el dominio es un dato |
| Curso (`CoursePlayer`, `#/curso/:id`) | **Se queda** | Tokens + `Stepper`; contenido de T0/T1 nuevo |
| Mesa de workflows (`WorkflowQueue`, `#/workflows`) | **Se reescribe** | De 10 workflows a 3 tipos: Segment QC, Caption QC, Pairwise preference (los otros 7 se borraron) |
| Workspace (`WorkflowWorkspace`, `#/workflow/:id`) | **Se queda** | Tokens; `IssueDialog` pasa a `Modal` + severidad **Major/Minor** (hoy low/medium/high/critical) |
| Codex (`CodexView`, `#/codex`) | **Se reescribe** | Taxonomía por track activo (acción, objeto, mano, borde, paso faltante o espurio) |
| Perfil (`ProfileView`, `#/perfil`) | **Se queda** | Tokens |
| Certificado (`Certificate`) | **Se reescribe** | "Reviewer L1" por dominio, score vs gold set, ID y `/verify/<id>` |
| Admin (`AdminHub`, `#/admin`) | **Se queda** (interno) | Tokens + `Table` |

---

## 7. Portal demo fuera de producción (Fase 0.3.1)

`/academy/app/` trae un login de prototipo en el bundle. Desde esta rama:

- `npm run build` (producción, Vercel) **no** incluye `academy/app/` ni `design/`, y el link "El Aula" de `/academy/` no se renderiza.
- `npm run build:demo` (modo `demo`, `VITE_PORTAL_DEMO=1` en `.env.demo`) los incluye para pruebas internas. `npm run verify:academy` usa este build.
- `npm run dev` sirve las dos rutas igual que antes.

## 8. Migración (hecha el 10/12)

- El portal carga `tokens.css` desde `src/academy/app/base.css`; las variables heredadas (`--serif`, `--mono`, `--muted`, `--hairline`, `--panel-*`…) apuntan a tokens.
- Los ~80 hex sueltos se reemplazaron por el token más cercano; las tipografías bajo 12 px pasaron a `--text-xs`; el tracking mayor a 0.12em pasó a `--tracking-caps`; sin cursivas; degradados dorados planos.
- Se borró todo el motion de cine y su código (intro, HUD, riel de scroll, letterbox, dust, light sweep, cursor, viñeta, grano, scramble, Lenis, GSAP).
- Deuda P1 (backend): el portal es client-only. Las respuestas de los quizzes, los candados y el tiempo por ítem viven en el navegador; el gold no entra al bundle y el Gold Score se calcula afuera con `scripts/score-gold.mjs`. Detalle en el README, sección "Claves y gold".
- Pendiente: los `rgba()` sueltos de `portal.css` y `workflows.css`, y pasar la mesa de tareas y el admin a los componentes de `src/ui/` (los cursos ya los usan).

## 9. Decisiones aprobadas (10/12)

1. **Tipografía:** Inter + JetBrains Mono; Cinzel solo como imagen del logo. Titulares grandes en peso 500 y mono para etiquetas y datos.
2. **Paleta:** los hex de superficies y los cuatro funcionales, en especial warning naranja para Minor y error coral para Major.
3. **Tema oscuro para producto y landing, y tema papel solo para documentos** (reporte, caso de muestra, certificado).
4. **Retiro del motion de cine** (ident, letterbox, dust, light sweep, cursor, scramble, sonido, HUD).
5. **Severidad Major/Minor** en el portal, reemplazando low/medium/high/critical.
6. **La tabla de la sección 6** (qué escena se queda, se reescribe o se elimina).
7. **Hero con producto** como dirección para la portada de la Fase 3 (y el titular de ejemplo, que es provisorio).
8. **Orden de migración** propuesto: (a) cargar `tokens.css` y las fuentes nuevas en las tres páginas; (b) portal (más denso, más ganancia); (c) `/academy/`; (d) landing junto con el copy nuevo de la Fase 3.
9. **Solo inglés** (10/12): se quita el español de todo el sitio, también del portal demo.

## 10. Landing v2 (10/12): nivel visual

Reemplaza las decisiones de §2 (tipografía) y la regla "dorado solo en CTA" **para la landing**. Referencia de nivel: la versión generada en Lovable con el mismo copy. Capturas comparadas en `Desktop\Aurum\design-system-screens\v07\` (`lovable/` y `aurum/`).

- **Tipografía (todo el sitio):** Geist, Geist Mono e Instrument Serif itálica solo para palabras clave ("reviewed by people.", "don't fully trust?"). H1 de 76 px y H2 de 46 px, peso 400, tracking −0,03em.
- **Paleta (tokens):** oklch cálida. Fondo `oklch(13.7% .011 70)`, superficies 16,7% / 19,1% / 23,5%, texto `oklch(95% .015 84)`, dorado `oklch(74.9% .123 82)`, papel `oklch(95.4% .013 82)`.
- **Efectos** (`src/landing/landing.css` y `effects.jsx`), todos en CSS y un `requestAnimationFrame`:
  - `cursor-light`: radial dorado al 10%, 600 px, blur 35 px, lerp 0,08. En pantallas táctiles no hay cursor: la luz (420 px) se mueve con el scroll.
  - Film grain: `feTurbulence` al 2,5%, `steps(3)`.
  - Spotlight en el borde de las cards con `mask-composite: exclude` y `--mouse-x` / `--mouse-y`.
  - Aurora del hero (26 s), nav en píldora flotante desde 40 px de scroll, marquee de tipos de dato (48 s).
  - Reveal palabra por palabra: blur 8 px → 0, y 12 px → 0, stagger 40 ms, 0,55 s (más corto que la referencia para que el título no quede ilegible).
  - Línea dorada de How it works: `scaleX` en 2,2 s; en mobile es vertical.
  - Reporte en papel: inclinado (−7° en Y, 2,4° de giro) y se endereza con el scroll.
- **Hero:** frame de video dibujado en SVG (manos como keypoints, sin metraje ni nombres de archivo), timeline de 5 segmentos, playhead de 12 s y chips de flag sincronizados con el segmento que cruza. La caja dice "HAND · LEFT" sobre la mano derecha: es el error que marca el chip.
- **Método:** mini gráfico animado de acuerdo contra el gold set por ronda de calibración, sin cifras.
- **Academy:** tres capas (Foundations / Domain tracks / Project calibration) en la landing y en `/academy/`.
- **`prefers-reduced-motion`:** sin luz, sin animaciones ni transiciones; todo visible; playhead fijo con el chip Major a la vista; el marquee pasa a lista.
- **Regla de trabajo:** todo cambio de UI se cierra con capturas desktop y mobile comparadas contra la referencia, no solo con tests.
- **`/academy/`:** mismo lenguaje que la landing (`src/academy/academy.css` solo agrega lo propio, prefijo `lxa-`): hero con la serif y una ronda de práctica contra el gold set, tres capas apiladas, camino Apply → Calibrate → Review → Get certified con la línea dorada, certificado en papel que se endereza, preguntas en cards con spotlight y formulario en vidrio. `src/styles/landing.css` (clases `lp-*`) se eliminó.
- **Frame del hero:** gradiente cálido de fondo, luz sobre la mesa y viñeta; los keypoints y la caja siguen siendo lo más contrastado.
- **Accesibilidad medida (landing y `/academy/`, desktop y mobile):** ningún texto bajo AA (4,5:1; 3:1 en texto grande), placeholders 5,5:1, borde de campos 4,3:1, todos los enlaces y controles de al menos 24 px de alto, foco visible en todo el recorrido con teclado, un solo `h1`, campos con etiqueta e imágenes con `alt`. Con `prefers-reduced-motion` no queda ninguna animación corriendo y no hay contenido oculto.
- **Primer paint (11/12):** las dos páginas públicas se prerenderizan en el build (`build/prerender.js`) y el cliente las hidrata, así el H1, el texto y los CTA están en el HTML y no esperan a JS. Nada se oculta hasta que JS corre (`.is-ready`): los reveals con scroll solo aplican a lo que está bajo el pliegue. El reveal del hero es una animación CSS que arranca en el primer paint y termina antes de 500 ms. Las fuentes se sirven desde `/fonts/` (subset latin, `font-display: swap`, `preload` de Geist e Instrument Serif); ya no se usa Google Fonts.
- **Medición** (Chrome headless, mobile 390 px, 4G lento de Lighthouse: 1,6 Mbps y 150 ms de RTT, CPU 4x, mediana de 3, servidor local): landing LCP 2,70 s → 1,41 s; `/academy/` LCP 1,44 s → 1,24 s; CLS 0,001 → 0,000 en las dos. Antes el LCP de la landing variaba entre 1,4 y 4,2 s según cuánto tardara Google Fonts.

