import { useState } from 'react'
import { Button, Card, Input, Select, Stepper } from '../ui'

/* Academy public page (Fase 3). English only, design system only.
   The demo portal (/academy/app/) exists only in dev or the internal demo build. */
const PORTAL_DEMO = import.meta.env.DEV || import.meta.env.VITE_PORTAL_DEMO === '1'

const CONTACT = 'hello@aurumvisual.com'

const TRACKS = [
  {
    tag: 'T0',
    title: 'Human data fundamentals',
    body: 'How AI teams use human data, how to work from a guideline, confidentiality, and what quality means in practice.',
    meta: 'Required for everyone',
  },
  {
    tag: 'T1',
    title: 'Egocentric data & QC',
    body: 'Segment QC on first-person and robotics video: steps, hands, objects and boundaries, graded Major or Minor.',
    meta: 'First certification',
  },
  {
    tag: 'T2',
    title: 'Generative video evaluation',
    body: 'Pairwise preference, artifacts, temporal consistency and prompt adherence for video models.',
    meta: 'Next track',
  },
]

const PATH = [
  { id: 'track', label: 'Track', hint: 'Pick a domain' },
  { id: 'course', label: 'Course', hint: 'Short modules' },
  { id: 'quiz', label: 'Quiz', hint: 'Check each module' },
  { id: 'practice', label: 'Practice', hint: 'Against a gold set' },
  { id: 'certificate', label: 'Certificate', hint: 'Verifiable ID' },
]

const FAQ = [
  {
    q: 'Do I need an annotation or film background?',
    a: 'No. You need a careful eye, good written English and the patience to follow a guideline. The program teaches the rest.',
  },
  {
    q: 'Is the program paid?',
    a: 'The courses are free. Calibration work against the gold set is paid, and rates are published before you commit any time.',
  },
  {
    q: 'What happens after I get certified?',
    a: 'Certified reviewers can be invited to real QC projects. Certification does not guarantee a fixed amount of work.',
  },
  {
    q: 'How much time does it take?',
    a: 'Plan for a few hours a week over a cohort of two to three weeks. Everything is remote and asynchronous.',
  },
]

const BACKGROUND_OPTIONS = [
  { value: 'annotation', label: 'Data annotation or QC' },
  { value: 'video', label: 'Video, film or photography' },
  { value: 'research', label: 'Research or engineering' },
  { value: 'other', label: 'Something else' },
]

function Section({ id, eyebrow, title, intro, children }) {
  return (
    <section id={id} className="lp-section" aria-labelledby={`${id}-title`}>
      <div className="lp-container">
        <header className="lp-section-head">
          {eyebrow && <p className="ds-eyebrow">{eyebrow}</p>}
          <h2 className="ds-h1" id={`${id}-title`}>
            {title}
          </h2>
          {intro && <p className="ds-lead">{intro}</p>}
        </header>
        {children}
      </div>
    </section>
  )
}

function ApplyForm() {
  const [form, setForm] = useState({ name: '', email: '', background: '', website: '' })
  const [errors, setErrors] = useState({})
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    if (form.website) return // honeypot: silently drop bot submissions
    const next = {}
    if (!form.name.trim()) next.name = 'Enter your name.'
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Enter a valid email address.'
    setErrors(next)
    if (Object.keys(next).length) return
    const bg = BACKGROUND_OPTIONS.find((o) => o.value === form.background)?.label
    const body = [`Name: ${form.name.trim()}`, `Email: ${form.email.trim()}`, bg ? `Background: ${bg}` : '']
      .filter(Boolean)
      .join('\n')
    window.location.href = `mailto:${CONTACT}?subject=${encodeURIComponent(
      'Aurum Academy — cohort application'
    )}&body=${encodeURIComponent(body)}`
  }

  return (
    <form className="acad-form" onSubmit={submit} noValidate>
      <Input
        label="Name"
        required
        error={errors.name}
        value={form.name}
        onChange={set('name')}
        autoComplete="name"
        placeholder="Your name"
      />
      <Input
        label="Email"
        required
        type="email"
        error={errors.email}
        value={form.email}
        onChange={set('email')}
        autoComplete="email"
        placeholder="you@example.com"
      />
      <Select
        label="Background"
        hint="Optional"
        placeholder="Choose one"
        options={BACKGROUND_OPTIONS}
        value={form.background}
        onChange={set('background')}
      />
      <div className="acad-hp" aria-hidden="true">
        <label htmlFor="acad-website">Website</label>
        <input id="acad-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
      </div>
      <Button type="submit" variant="primary" size="lg">
        Apply to the next cohort
      </Button>
      <p className="ds-meta">Opens your email app. We write once, when applications open.</p>
    </form>
  )
}

export default function AcademyApp() {
  return (
    <div className="ds-root lp">
      <a className="lp-skip" href="#main">
        Skip to content
      </a>
      <nav className="lp-nav is-scrolled" aria-label="Main">
        <div className="lp-container lp-nav-inner">
          <a className="lp-brand acad-brand" href="/" aria-label="Aurum home">
            <img src="/brand/aurum-lockup.svg" alt="Aurum" />
            <span className="acad-brand-sub">Academy</span>
          </a>
          <div className="acad-menu">
            <a className="lp-menu-link acad-menu-hide" href="#program">
              Program
            </a>
            {PORTAL_DEMO && (
              <a className="lp-menu-link acad-menu-hide" href="/academy/app/">
                Classroom
              </a>
            )}
            <a className="ds-btn ds-btn--primary ds-btn--sm" href="#apply">
              Apply
            </a>
          </div>
        </div>
      </nav>

      <main id="main">
        <header className="lp-hero acad-hero" id="top">
          <div className="lp-container">
            <div className="lp-hero-copy acad-hero-copy">
              <p className="ds-eyebrow">Aurum Academy · Cohort 001</p>
              <h1 className="ds-display">Learn to review AI training data.</h1>
              <p className="ds-lead">
                A cohort-based program for human data quality. Learn the guidelines and error taxonomies AI teams
                use, calibrate against a gold set, and get certified to work on real projects.
              </p>
              <div className="lp-actions">
                <a className="ds-btn ds-btn--primary ds-btn--lg" href="#apply">
                  Apply to the next cohort
                </a>
                <a className="ds-btn ds-btn--ghost ds-btn--lg" href="#program">
                  See the program →
                </a>
              </div>
              <ul className="lp-proof" aria-label="Program at a glance">
                <li>Free courses</li>
                <li>Paid calibration</li>
                <li>Remote, asynchronous</li>
              </ul>
            </div>
          </div>
        </header>

        <Section
          id="program"
          eyebrow="The program"
          title="Three tracks, one standard."
          intro="Everyone starts with the fundamentals. Then you specialize in a domain where AI teams need human judgment."
        >
          <div className="lp-grid lp-grid--3">
            {TRACKS.map((t) => (
              <Card key={t.tag} className="lp-domain">
                <p className="ds-eyebrow">Track {t.tag}</p>
                <h3 className="lp-card-title">{t.title}</h3>
                <p className="lp-card-body">{t.body}</p>
                <p className="ds-meta">{t.meta}</p>
              </Card>
            ))}
          </div>
        </Section>

        <Section
          id="how"
          eyebrow="How it works"
          title="From first module to certificate."
          intro="Each course is a short sequence of modules with a quiz. Practice tasks are scored against a gold set, so you always know where you stand."
        >
          <div className="lp-cohort">
            <Stepper steps={PATH} current={0} label="Learning path" />
          </div>
        </Section>

        <Section
          id="certificate"
          eyebrow="First certification"
          title="QC Reviewer L1 — calibrated."
          intro="Awarded when your agreement with the gold set clears the bar on T0 and T1."
        >
          <div className="acad-cert-grid">
            <Card className="acad-cert">
              <div className="acad-cert-head">
                <img src="/brand/aurum-symbol.svg" alt="" width="32" height="32" />
                <p className="ds-eyebrow">Certificate · sample</p>
              </div>
              <h3 className="ds-h2">QC Reviewer L1</h3>
              <dl className="acad-cert-meta">
                <div>
                  <dt>Track</dt>
                  <dd>T1 · Egocentric data & QC</dd>
                </div>
                <div>
                  <dt>Agreement vs. gold set</dt>
                  <dd>0.92</dd>
                </div>
                <div>
                  <dt>Certificate ID</dt>
                  <dd>AUR-L1-0001</dd>
                </div>
              </dl>
            </Card>
            <ul className="acad-checklist">
              <li>Complete the T0 and T1 modules and quizzes.</li>
              <li>Pass the paid calibration batch against the gold set.</li>
              <li>Keep your Major calls precise: wrong ones count against you.</li>
              <li>Every certificate has a public ID that teams can verify.</li>
            </ul>
          </div>
        </Section>

        <Section id="faq" eyebrow="Questions" title="Before you apply.">
          <dl className="acad-faq">
            {FAQ.map((f) => (
              <div key={f.q} className="acad-faq-item">
                <dt>{f.q}</dt>
                <dd>{f.a}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <section className="lp-final" id="apply" aria-labelledby="apply-title">
          <div className="lp-container acad-apply">
            <div className="acad-apply-copy">
              <p className="ds-eyebrow">Apply</p>
              <h2 className="ds-h1" id="apply-title">
                Join cohort 001.
              </h2>
              <p className="ds-lead">
                Small cohorts, published rates and a clear bar for certification. Leave your details and we will
                write to you when applications open.
              </p>
            </div>
            <Card className="acad-apply-card">
              <ApplyForm />
            </Card>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-container lp-footer-inner">
          <img src="/brand/aurum-lockup.svg" alt="Aurum" className="lp-footer-logo" />
          <nav aria-label="Footer" className="lp-footer-links">
            <a href="/">For AI teams</a>
            <a href="#program">Program</a>
            <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
          </nav>
          <p className="ds-meta">© 2026 Aurum</p>
        </div>
      </footer>
    </div>
  )
}
