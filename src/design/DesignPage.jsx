import { useState } from 'react'
import { Button, Card, CardHeader, Input, Modal, ProgressBar, SegmentTimeline, Select, SeverityBadge, Stepper, Table, Tag } from '../ui'

/* Página de muestra del sistema de diseño (/design/). No es pública:
   se sirve en `npm run dev` y en el build interno (`npm run build:demo`). */

const COLORS = [
  { group: 'Identidad', items: [
    ['--black', '#070503'], ['--ivory', '#f1e9da', true], ['--gold', '#d4a94e', true], ['--gold-hi', '#f6e2a0', true], ['--gold-deep', '#8a6420'],
  ] },
  { group: 'Superficies', items: [
    ['--surface-0', '#070503'], ['--surface-1', '#110d09'], ['--surface-2', '#1a1510'], ['--surface-3', '#26201a'],
  ] },
  { group: 'Texto y bordes', items: [
    ['--text-primary', '#f1e9da', true], ['--text-secondary', '#b7aa97', true], ['--text-muted', '#968b7b', true], ['--text-disabled', '#6b6152'],
    ['--border-default', '#3a3127'], ['--border-strong', '#86775f'],
  ] },
  { group: 'Funcionales', items: [
    ['--success', '#8fbf87', true], ['--warning', '#eb9a54', true], ['--error', '#ef7a6c', true], ['--info', '#8db4dc', true],
    ['--success-bg', '#23261b'], ['--warning-bg', '#302114'], ['--error-bg', '#301c17'], ['--info-bg', '#222427'],
  ] },
]

const TYPE = [
  ['--text-display', 'Human data quality for AI', 'var(--weight-display)'],
  ['--text-3xl', 'Egocentric data & QC', 'var(--weight-display)'],
  ['--text-2xl', 'Segment QC', 'var(--weight-display)'],
  ['--text-xl', 'Revisión de pasos, mano y objeto', 'var(--weight-semibold)'],
  ['--text-lg', 'Lead: cada clip pasa por checks, flags y revisión humana.', 'var(--weight-regular)'],
  ['--text-md', 'Cuerpo: el revisor marca el error, elige la severidad y deja una nota breve.', 'var(--weight-regular)'],
  ['--text-sm', 'UI densa: labels, celdas de tabla, botones.', 'var(--weight-medium)'],
  ['--text-xs', 'Metadatos y eyebrows — nunca más chico que esto.', 'var(--weight-medium)'],
]

const SPACE = [1, 2, 3, 4, 5, 6, 7, 8, 9]
const RADII = ['--radius-sm', '--radius-md', '--radius-lg', '--radius-full']
const SHADOWS = ['--shadow-sm', '--shadow-md', '--shadow-lg']
const MOTION = [
  ['--duration-fast', '--ease-standard'],
  ['--duration-base', '--ease-out'],
  ['--duration-slow', '--ease-standard'],
]

const ROWS = [
  { id: 'c-0141', clip: 'kitchen_pour_014', step: 'Pick up kettle', ts: '00:12.40', severity: 'major', reviewer: 'R-07' },
  { id: 'c-0142', clip: 'kitchen_pour_014', step: 'Pour water', ts: '00:18.02', severity: 'minor', reviewer: 'R-07' },
  { id: 'c-0143', clip: 'desk_cable_003', step: 'Plug charger', ts: '00:04.91', severity: 'pass', reviewer: 'R-02' },
  { id: 'c-0144', clip: 'desk_cable_003', step: 'Coil cable', ts: '00:09.33', severity: 'note', reviewer: 'R-02', error: true },
]

const CLIP = [
  { id: 's1', start: 0.4, end: 3.1, label: 'Reach for kettle', severity: 'pass' },
  { id: 's2', start: 3.1, end: 6.8, label: 'Pick up kettle — wrong hand labeled', severity: 'major' },
  { id: 's3', start: 6.8, end: 12.2, label: 'Pour water into cup', severity: 'minor' },
  { id: 's4', start: 12.2, end: 15.0, label: 'Set kettle down', severity: 'pass' },
  { id: 's5', start: 15.0, end: 18.6, label: 'Missing step: lid closed', severity: 'note' },
]

const STEPS = [
  { id: 'cal', label: 'Calibración', hint: 'Gold set' },
  { id: 'prac', label: 'Práctica', hint: '3 tipos de tarea' },
  { id: 'eval', label: 'Evaluación', hint: 'Score vs gold' },
  { id: 'cert', label: 'Certificado', hint: 'QC Reviewer L1' },
]

function Swatch({ name, hex, light }) {
  return (
    <div className="dp-swatch">
      <div className="dp-swatch-chip" style={{ background: `var(${name})`, color: light ? 'var(--text-on-accent)' : 'var(--text-primary)' }}>
        Aa
      </div>
      <div className="dp-swatch-meta">
        <strong>{name}</strong>
        <code>{hex}</code>
      </div>
    </div>
  )
}

function Section({ id, title, intro, children }) {
  return (
    <section className="dp-section" id={id} aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`}>{title}</h2>
      {intro && <p>{intro}</p>}
      {children}
    </section>
  )
}

export default function DesignPage() {
  const [modalOpen, setModalOpen] = useState(false)
  const [step, setStep] = useState(1)
  const [selectedRow, setSelectedRow] = useState('c-0142')
  const [domains, setDomains] = useState(['egocentric'])
  const [email, setEmail] = useState('')
  const toggle = (d) => setDomains((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d]))

  return (
    <div className="ds-root">
      <main className="dp">
        <header className="dp-header">
          <img src="/aurum-word.png" alt="AURUM" />
          <p>Sistema de diseño · v0.1 · propuesta para aprobación (Fase 2). Reglas en DESIGN.md.</p>
        </header>


        <Section id="hero" title="Patrón: hero con producto" intro="La portada muestra el trabajo real (un clip revisado paso a paso), no atmósfera. Titular con una promesa concreta, liviano y con tracking cerrado; metadatos en mono.">
          <div className="dp-hero">
            <div className="dp-hero-copy">
              <p className="ds-eyebrow">Human data quality for AI</p>
              <h3 className="ds-display">Every step, every hand, reviewed by people.</h3>
              <p className="ds-lead">Human QC on egocentric, robotics and generative video data. We catch the Major issues before they reach your model.</p>
              <div className="dp-row">
                <Button size="lg">Request a pilot</Button>
                <Button size="lg" variant="ghost">
                  See a sample report →
                </Button>
              </div>
            </div>
            <Card className="dp-hero-product">
              <div className="dp-hero-frame" aria-hidden="true">
                <span className="ds-meta">kitchen_pour_014 · cam_ego_01</span>
                <span className="dp-hero-hand" />
              </div>
              <SegmentTimeline title="Segment QC · 5 steps" duration={18.6} segments={CLIP} />
              <div className="dp-row" style={{ marginTop: 'var(--space-3)' }}>
                <SeverityBadge level="major" count={1} />
                <SeverityBadge level="minor" count={1} />
                <SeverityBadge level="note" count={1} />
                <span className="ds-meta" style={{ marginLeft: 'auto' }}>
                  agreement vs gold · 0.91
                </span>
              </div>
            </Card>
          </div>
        </Section>

        <Section id="type" title="Tipografía" intro="Inter para todo (UI, títulos, cuerpo) y JetBrains Mono para datos: timestamps, IDs, scores. Cinzel vive solo dentro del logotipo, como imagen.">
          {TYPE.map(([token, sample, weight]) => (
            <div className="dp-type-row" key={token}>
              <code>{token}</code>
              <span style={{ fontSize: `var(${token})`, fontWeight: weight, lineHeight: 'var(--leading-tight)', letterSpacing: token.match(/3xl|display/) ? 'var(--tracking-display)' : token.match(/xl/) ? 'var(--tracking-tight)' : undefined }}>
                {sample}
              </span>
            </div>
          ))}
          <div className="dp-type-row">
            <code>--font-mono</code>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)' }}>clip_014 · 00:12.40 → 00:18.02 · score 0.87</span>
          </div>
          <div className="dp-type-row">
            <code>.ds-eyebrow</code>
            <p className="ds-eyebrow">For AI teams</p>
          </div>
        </Section>

        <Section id="color" title="Color" intro="Negro, marfil y dorado como identidad; cuatro superficies cálidas; funcionales mapeados a severidad de QC. Todas las combinaciones de texto pasan AA.">
          {COLORS.map((g) => (
            <div key={g.group}>
              <h3 className="dp-sub">{g.group}</h3>
              <div className="dp-grid">
                {g.items.map(([name, hex, light]) => (
                  <Swatch key={name} name={name} hex={hex} light={light} />
                ))}
              </div>
            </div>
          ))}
        </Section>

        <Section id="space" title="Espaciado, radios y sombras" intro="Escala de 4 px. Radios chicos; la elevación se resuelve sobre todo con superficies, la sombra solo en overlays.">
          <div className="dp-stack">
            {SPACE.map((n) => (
              <div className="dp-space" key={n}>
                <span style={{ width: `var(--space-${n})` }} />
                <code className="dp-token">--space-{n}</code>
              </div>
            ))}
          </div>
          <h3 className="dp-sub">Radios</h3>
          <div className="dp-grid">
            {RADII.map((r) => (
              <div key={r} className="dp-box" style={{ borderRadius: `var(${r})` }}>
                {r}
              </div>
            ))}
          </div>
          <h3 className="dp-sub">Sombras</h3>
          <div className="dp-grid">
            {SHADOWS.map((s) => (
              <div key={s} className="dp-box" style={{ boxShadow: `var(${s})`, borderRadius: 'var(--radius-md)' }}>
                {s}
              </div>
            ))}
          </div>
          <h3 className="dp-sub">Motion (pasá el mouse)</h3>
          <div className="dp-grid dp-grid--wide">
            {MOTION.map(([d, e]) => (
              <div key={d} className="dp-motion-lane">
                <div className="dp-motion" style={{ transition: `transform var(${d}) var(${e})` }} />
                <code className="dp-token">
                  {d} · {e}
                </code>
              </div>
            ))}
          </div>
        </Section>

        <Section id="button" title="Button" intro="Un solo primary por vista. Estados: hover, focus (anillo dorado), disabled y loading.">
          <div className="dp-row">
            <Button>Request a pilot</Button>
            <Button variant="secondary">Ver ejemplo</Button>
            <Button variant="ghost">Cancelar</Button>
            <Button variant="danger">Descartar</Button>
          </div>
          <h3 className="dp-sub">Tamaños y estados</h3>
          <div className="dp-row">
            <Button size="sm">Small</Button>
            <Button size="lg">Large</Button>
            <Button disabled>Disabled</Button>
            <Button variant="secondary" disabled>
              Disabled
            </Button>
            <Button loading>Enviando</Button>
          </div>
        </Section>

        <Section id="inputs" title="Input y Select" intro="Label siempre visible, ayuda debajo; el error reemplaza a la ayuda y se anuncia.">
          <div className="dp-grid dp-grid--wide">
            <Input label="Email" type="email" placeholder="name@company.com" hint="Te escribimos solo por esta prueba." value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input label="Clip ID" defaultValue="kitchen_pour_014" error="No existe un clip con ese ID." required />
            <Input label="Revisor" defaultValue="R-07" disabled />
            <Select
              label="Tipo de tarea"
              placeholder="Elegí uno"
              options={[
                { value: 'segment', label: 'Segment QC' },
                { value: 'caption', label: 'Caption QC' },
                { value: 'pairwise', label: 'Pairwise preference' },
              ]}
            />
            <Select label="Severidad" error="Elegí una severidad." options={[{ value: 'major', label: 'Major' }, { value: 'minor', label: 'Minor' }]} placeholder="—" required />
            <Select label="Track" disabled options={[{ value: 't1', label: 'T1 Egocentric data & QC' }]} />
          </div>
        </Section>

        <Section id="cards" title="Card" intro="Estática, interactiva (hover + focus), seleccionada y deshabilitada.">
          <div className="dp-grid dp-grid--wide">
            <Card>
              <CardHeader eyebrow="Track T0" title="Human data fundamentals" />
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>Industria, ética, confidencialidad y cómo se trabaja por guía.</p>
            </Card>
            <Card onClick={() => {}}>
              <CardHeader eyebrow="Track T1" title="Egocentric data & QC" action={<Tag tone="accent">Cohorte 001</Tag>} />
              <ProgressBar value={40} label="Progreso" />
            </Card>
            <Card onClick={() => {}} selected>
              <CardHeader eyebrow="Track T2" title="Generative video evaluation" />
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>Seleccionada.</p>
            </Card>
            <Card onClick={() => {}} disabled>
              <CardHeader eyebrow="Próximamente" title="Robotics & manipulation" />
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 'var(--text-sm)' }}>Deshabilitada.</p>
            </Card>
          </div>
        </Section>

        <Section id="table" title="Table" intro="Números tabulares, mono para IDs y tiempos. Filas navegables con teclado; borde rojo marca fila con error.">
          <Table
            caption="Hallazgos · lote de muestra (anonimizado)"
            selectedId={selectedRow}
            onRowClick={(row) => setSelectedRow(row.id)}
            columns={[
              { key: 'id', header: 'ID', mono: true },
              { key: 'clip', header: 'Clip', mono: true },
              { key: 'step', header: 'Paso' },
              { key: 'ts', header: 'Tiempo', mono: true, align: 'end' },
              { key: 'severity', header: 'Severidad', render: (r) => <SeverityBadge level={r.severity} /> },
              { key: 'reviewer', header: 'Revisor', mono: true },
            ]}
            rows={ROWS}
          />
          <h3 className="dp-sub">Vacía</h3>
          <Table columns={[{ key: 'a', header: 'Clip' }, { key: 'b', header: 'Estado' }]} rows={[]} empty="Todavía no hay clips en este lote." />
        </Section>

        <Section id="severity" title="SeverityBadge y Tag" intro="La severidad siempre lleva texto e ícono, no solo color. Major = error, Minor = warning.">
          <div className="dp-row">
            <SeverityBadge level="major" />
            <SeverityBadge level="minor" />
            <SeverityBadge level="pass" />
            <SeverityBadge level="note" />
            <SeverityBadge level="major" count={3} />
            <SeverityBadge level="minor" count={12} />
          </div>
          <h3 className="dp-sub">Tags</h3>
          <div className="dp-row">
            <Tag>Egocentric</Tag>
            <Tag tone="accent">Cohorte 001</Tag>
            <Tag onRemove={() => {}}>Mano</Tag>
            <Tag disabled>Archivado</Tag>
          </div>
          <h3 className="dp-sub">Tags como filtro (toggle)</h3>
          <div className="dp-row">
            {['egocentric', 'robotics', 'genvideo', 'evals'].map((d) => (
              <Tag key={d} onClick={() => toggle(d)} selected={domains.includes(d)}>
                {d}
              </Tag>
            ))}
            <Tag onClick={() => {}} disabled>
              audio
            </Tag>
          </div>
        </Section>

        <Section id="stepper" title="Stepper y ProgressBar" intro="Los pasos completados se pueden volver a abrir; un paso con error se marca en rojo.">
          <Stepper steps={STEPS} current={step} onSelect={setStep} />
          <div className="dp-row" style={{ marginTop: 'var(--space-4)' }}>
            <Button size="sm" variant="secondary" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
              Anterior
            </Button>
            <Button size="sm" disabled={step === STEPS.length - 1} onClick={() => setStep((s) => s + 1)}>
              Siguiente
            </Button>
          </div>
          <h3 className="dp-sub">Con error</h3>
          <Stepper steps={STEPS.map((s, i) => (i === 2 ? { ...s, error: true, hint: 'Score bajo el umbral' } : s))} current={2} />
          <h3 className="dp-sub">Progreso</h3>
          <div className="dp-stack">
            <ProgressBar value={62} label="Clips revisados" />
            <ProgressBar value={88} label="Acuerdo con gold set" tone="success" />
            <ProgressBar value={45} label="Tiempo usado" tone="warning" />
            <ProgressBar value={15} label="Flags Major" tone="error" />
            <ProgressBar label="Cargando lote" />
          </div>
        </Section>

        <Section id="modal" title="Modal" intro="Foco atrapado, Escape cierra y el foco vuelve al botón que lo abrió.">
          <Button variant="secondary" onClick={() => setModalOpen(true)}>
            Abrir modal
          </Button>
          <Modal
            open={modalOpen}
            onClose={() => setModalOpen(false)}
            title="Marcar hallazgo"
            description="kitchen_pour_014 · 00:12.40"
            footer={
              <>
                <Button variant="ghost" onClick={() => setModalOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={() => setModalOpen(false)}>Guardar</Button>
              </>
            }
          >
            <div className="dp-stack">
              <Select label="Tipo de error" placeholder="Elegí uno" options={[{ value: 'hand', label: 'Mano' }, { value: 'object', label: 'Objeto' }, { value: 'missing', label: 'Paso faltante' }]} />
              <Select label="Severidad" options={[{ value: 'major', label: 'Major' }, { value: 'minor', label: 'Minor' }]} />
            </div>
          </Modal>
        </Section>


        <Section id="paper" title="Tema papel: reporte de QC" intro="Claro y cálido, solo para documentos que se comparten o imprimen: reportes, caso de muestra y certificado. Mismos componentes, otros tokens (data-theme=&quot;paper&quot;).">
          <div className="ds-root dp-paper" data-theme="paper">
            <div className="dp-paper-head">
              <div>
                <p className="ds-eyebrow">QC report · batch 07</p>
                <h3 className="ds-h1">Sample findings</h3>
                <p className="ds-meta">120 clips · 3 reviewers · gold set v2 · anonymized</p>
              </div>
              <div className="dp-row">
                <SeverityBadge level="major" count={9} />
                <SeverityBadge level="minor" count={31} />
                <SeverityBadge level="pass" count={80} />
              </div>
            </div>
            <SegmentTimeline title="kitchen_pour_014" duration={18.6} segments={CLIP} />
            <div className="dp-row" style={{ marginTop: 'var(--space-5)' }}>
              <Button>Download PDF</Button>
              <Button variant="secondary">Share link</Button>
              <Tag tone="accent">QC Reviewer L1</Tag>
            </div>
          </div>
        </Section>

        <p className="dp-footer">Aurum · página interna, no se publica en producción.</p>
      </main>
    </div>
  )
}
