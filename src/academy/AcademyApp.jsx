import { useEffect, useRef, useState } from 'react'
import { LeadForm } from '../forms/LeadForm'
import { BookCall } from '../forms/BookCall'
import { CONTACT_EMAIL as CONTACT } from '../forms/submitLead'
import { CursorLight, Reveal, usePageEffects } from '../landing/effects'

/* Academy public page. English only. Same visual language as the landing
   (`src/landing/landing.css`); what is specific to this page is in `academy.css`.
   The demo portal (/academy/app/) exists only in dev or the internal demo build. */
const PORTAL_DEMO = import.meta.env.DEV || import.meta.env.VITE_PORTAL_DEMO === '1'

const NAV = [
  { href: '#program', label: 'Program' },
  { href: '#how', label: 'How it works' },
  { href: '#certificate', label: 'Certificate' },
  { href: '#faq', label: 'Questions' },
  ...(PORTAL_DEMO ? [{ href: '/academy/app/', label: 'Classroom' }] : []),
]

const AT_A_GLANCE = ['Free courses', 'Paid calibration time', 'Remote']

const LAYERS = [
  {
    title: 'Foundations.',
    body: 'How AI teams use human data, working from a guideline, confidentiality and the basics of quality.',
    meta: 'Required for everyone',
  },
  {
    title: 'Domain tracks.',
    body: 'Egocentric video, generative video and evals: the error types and judgment calls of each domain.',
    meta: 'Pick a domain',
  },
  {
    title: 'Project calibration.',
    body: 'Before any project, a short course on that project’s guideline and a calibration round against its gold set.',
    meta: 'Before every project',
  },
]

const PATH = [
  { label: 'Apply', body: 'Leave your details. We write to you when applications for the cohort open.' },
  { label: 'Calibrate', body: 'Short modules with a quiz, then practice tasks checked against a gold set, with feedback.' },
  { label: 'Review', body: 'The final assessment: a guideline you have not seen, scored against our gold set.' },
  { label: 'Get certified', body: 'A certificate that shows your score, with an ID and a public verification page.' },
]

/* Hero visual: one practice round, the reviewer's call next to the gold set. */
const ROUND = [
  { item: 'Step boundary', call: 'Minor', gold: 'Minor' },
  { item: 'Hand label', call: 'Major', gold: 'Major' },
  { item: 'Object label', call: 'Pass', gold: 'Minor' },
  { item: 'Caption timing', call: 'Minor', gold: 'Minor' },
  { item: 'Missing step', call: 'Major', gold: 'Major' },
]

const CERT_POINTS = [
  'Pass the quizzes of your courses. Retries are allowed.',
  'Reach the bar in the final assessment, scored against our gold set.',
  'Catch the Major errors: a missed Major weighs more than a Minor.',
  'Every certificate has an ID and a public verification page.',
]

const FAQ = [
  {
    q: 'Do I need an annotation or film background?',
    a: 'No. You need a careful eye, good written English and the patience to follow a guideline. The program teaches the rest.',
  },
  {
    q: 'Is the program paid?',
    a: 'The courses are free. Calibration time is paid. The rate is shared with every applicant before they start.',
  },
  {
    q: 'What happens after I get certified?',
    a: 'You keep your certificate and your score. If we have paid projects, we invite calibrated reviewers first. We do not promise work.',
  },
  {
    q: 'How much time does it take?',
    a: 'It is part-time over about two weeks, remote and mostly on your own schedule, with live calibration sessions. We send the exact schedule before you start.',
  },
  {
    q: 'Is the certificate an accreditation?',
    a: 'No. It is assessed under AQS-01, our internal quality framework. No university, government or standards body has reviewed it. It shows your score against our gold set, on a guideline you had not seen before.',
  },
]

const BACKGROUND_OPTIONS = [
  { value: 'annotation', label: 'Data annotation or QC' },
  { value: 'video', label: 'Video, film or photography' },
  { value: 'research', label: 'Research or engineering' },
  { value: 'other', label: 'Something else' },
]

const APPLY_FIELDS = [
  { name: 'name', label: 'Name', required: true, autoComplete: 'name', placeholder: 'Your name' },
  { name: 'email', label: 'Email', type: 'email', required: true, autoComplete: 'email', placeholder: 'you@example.com' },
  { name: 'country', label: 'Country', required: true, autoComplete: 'country-name', placeholder: 'Where you live' },
  { name: 'background', label: 'Background', type: 'select', hint: 'Optional', placeholder: 'Choose one', options: BACKGROUND_OPTIONS },
]

function useScrolled(offset = 40) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > offset)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [offset])
  return scrolled
}

const Arrow = () => (
  <svg className="lx-arrow" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M5 11l6-6M6 5h5v5" />
  </svg>
)

function Eyebrow({ children, dot }) {
  return (
    <p className="lx-eyebrow">
      {dot && <span className="lx-eyebrow-dot" aria-hidden="true" />}
      {children}
    </p>
  )
}

function SectionHead({ id, eyebrow, title, lead }) {
  return (
    <header className="lx-head">
      <Eyebrow>{eyebrow}</Eyebrow>
      <Reveal parts={title} className="lx-h2" id={`${id}-title`} />
      {lead && <p className="lx-lead" data-reveal>{lead}</p>}
    </header>
  )
}

function ApplyLink({ children = 'Apply to the next cohort', size = 'lg' }) {
  return (
    <a className={`ds-btn ds-btn--primary ds-btn--${size}`} href="#apply" data-magnetic>
      {children}
      <Arrow />
    </a>
  )
}

function CalibrationRound() {
  return (
    <div className="lx-qc lxa-round" aria-hidden="true">
      <div className="lxa-round-top">
        <span>Practice round</span>
        <span>Your call · Gold set</span>
      </div>
      <ul className="lxa-round-rows">
        {ROUND.map((row, index) => {
          const match = row.call === row.gold
          return (
            <li key={row.item} className={match ? 'is-match' : 'is-miss'} style={{ '--i': index }}>
              <span className="lxa-round-item">{row.item}</span>
              <span className={`lxa-call is-${row.call.toLowerCase()}`}>{row.call}</span>
              <span className={`lxa-call is-${row.gold.toLowerCase()}`}>{row.gold}</span>
              <svg viewBox="0 0 16 16">
                <path d={match ? 'M3 8.5l3.2 3L13 4.5' : 'M4 4l8 8M12 4l-8 8'} />
              </svg>
            </li>
          )
        })}
      </ul>
      <div className="lxa-round-foot">
        <div className="lxa-round-bar">
          {ROUND.map((row, index) => (
            <span key={row.item} className={row.call === row.gold ? '' : 'is-miss'} style={{ '--i': index }} />
          ))}
        </div>
        <div className="lx-qc-meta">
          <span>Agreement with the gold set</span>
          <span>Rule to review: object label</span>
        </div>
      </div>
    </div>
  )
}

export default function AcademyApp() {
  const scrolled = useScrolled()
  const [menuOpen, setMenuOpen] = useState(false)
  const rootRef = useRef(null)
  usePageEffects(rootRef)

  return (
    <div className="ds-root lx lxa" ref={rootRef}>
      <CursorLight />
      <div className="lx-grain" aria-hidden="true" />
      <a className="lx-skip" href="#main">
        Skip to content
      </a>

      <div className="lx-nav-wrap">
        <nav className={`lx-shell lx-nav ${scrolled || menuOpen ? 'is-scrolled' : ''}`} aria-label="Main">
          <a className="lx-brand lxa-brand" href="/" aria-label="Aurum home">
            <img src="/brand/aurum-lockup.svg" alt="Aurum" width="124" height="32" />
            <span>Academy</span>
          </a>
          <div className="lx-nav-links">
            {NAV.map((item) => (
              <a key={item.href} href={item.href}>{item.label}</a>
            ))}
          </div>
          <div className="lx-nav-actions">
            <ApplyLink size="sm">Apply</ApplyLink>
            <button
              type="button"
              className="lx-menu-btn"
              aria-expanded={menuOpen}
              aria-controls="lx-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span aria-hidden="true" className={menuOpen ? 'is-open' : ''} />
            </button>
          </div>
        </nav>
        <div id="lx-menu" className="lx-shell lx-menu" hidden={!menuOpen}>
          {NAV.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}</a>
          ))}
          <a href="/">For AI teams</a>
        </div>
      </div>

      <main id="main">
        <header className="lx-hero" id="top">
          <div className="lx-aurora" aria-hidden="true" />
          <div className="lx-shell lx-hero-grid">
            <div className="lx-hero-copy">
              <Eyebrow dot>Aurum Academy · Cohort 001</Eyebrow>
              <Reveal as="h1" className="lx-h1" parts={['Learn to review', { em: 'AI training data.' }]} />
              <p className="lx-lead lx-hero-lead" data-reveal>
                A cohort-based program for human data quality. Learn the guidelines and error taxonomies AI teams
                use, calibrate against a gold set, and earn a certificate that shows your score.
              </p>
              <div className="lx-actions" data-reveal>
                <ApplyLink />
                <a className="ds-btn ds-btn--secondary ds-btn--lg" href="#program">See the program</a>
              </div>
              <ul className="lxa-glance" aria-label="Program at a glance" data-reveal>
                {AT_A_GLANCE.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
            <div className="lx-hero-visual" data-reveal>
              <CalibrationRound />
            </div>
          </div>
        </header>

        <section id="program" className="lx-shell lx-section lx-academy" aria-labelledby="program-title">
          <div>
            <SectionHead
              id="program"
              eyebrow="The program"
              title="Three layers, one standard."
              lead="Everyone starts with the foundations. Then you specialize in a domain, and calibrate on each project before you work on it."
            />
            <p className="lx-note" data-reveal>
              The courses are free. Calibration time is paid; the rate is shared with every applicant before they start.
            </p>
          </div>
          <ol className="lx-layers" data-reveal="stagger">
            {LAYERS.map((layer, index) => (
              <li key={layer.title} className="lx-layer" style={{ '--i': index }}>
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="lx-card-title">{layer.title}</h3>
                  <p className="lx-card-body">{layer.body}</p>
                  <p className="lxa-layer-meta">{layer.meta}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="how" className="lx-shell lx-section" aria-labelledby="how-title">
          <SectionHead
            id="how"
            eyebrow="How it works"
            title="From first module to certificate."
            lead="Each course is a short sequence of modules with a quiz. Practice tasks are checked against a gold set and give you feedback; only the final assessment counts."
          />
          <ol className="lx-flow" data-reveal="stagger">
            {PATH.map((step, index) => (
              <li key={step.label} style={{ '--i': index }}>
                <span className="lx-flow-num" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <h3 className="lx-card-title">{step.label}</h3>
                <p className="lx-card-body">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="certificate" className="lx-shell lx-section lx-report lxa-cert" aria-labelledby="certificate-title">
          <div>
            <SectionHead
              id="certificate"
              eyebrow="First certification"
              title={['Reviewer L1,', { em: 'calibrated.' }]}
              lead="Issued after the final assessment of a cohort: a guideline you have not seen, scored against our gold set."
            />
            <ul className="lx-checks lxa-cert-points" data-reveal="stagger">
              {CERT_POINTS.map((point, index) => (
                <li key={point} style={{ '--i': index }}>
                  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" /></svg>
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <div className="lx-paper-wrap">
            <div className="ds-root lx-paper lxa-cert-paper" data-theme="paper" data-straighten>
              <div className="lx-paper-top">
                <img src="/brand/aurum-lockup-paper.svg" alt="Aurum" width="93" height="24" />
                <span>Certificate · sample</span>
              </div>
              <p className="lx-paper-label">This certifies the level</p>
              <h3 className="lxa-cert-title">Reviewer L1</h3>
              <dl className="lxa-cert-meta">
                <div>
                  <dt>Domain</dt>
                  <dd>Sample domain</dd>
                </div>
                <div>
                  <dt>Scored against</dt>
                  <dd>Our gold set</dd>
                </div>
                <div>
                  <dt>Certificate ID</dt>
                  <dd>
                    <a href="/verify/?id=AQS1-C000-00-SMPL">AQS1-C000-00-SMPL</a>
                  </dd>
                </div>
              </dl>
              <span className="lxa-cert-seal" aria-hidden="true">
                <img src="/brand/aurum-symbol.svg" alt="" width="36" height="36" />
              </span>
            </div>
          </div>
        </section>

        <section id="faq" className="lx-shell lx-section" aria-labelledby="faq-title">
          <SectionHead id="faq" eyebrow="Questions" title="Before you apply." />
          <dl className="lxa-faq" data-reveal="stagger">
            {FAQ.map((item, index) => (
              <div key={item.q} className="lx-spot lxa-faq-item" style={{ '--i': index }}>
                <dt>{item.q}</dt>
                <dd>{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="lx-pilot" id="apply" aria-labelledby="apply-title">
          <div className="lx-pilot-glow" aria-hidden="true" />
          <div className="lx-shell">
            <header className="lx-pilot-head">
              <Eyebrow dot>Apply</Eyebrow>
              <Reveal parts={['Join', { em: 'cohort 001.' }]} className="lx-h2 lx-h2--xl" id="apply-title" />
              <p className="lx-lead" data-reveal>
                Small cohorts and a clear bar for certification. Leave your details and we will write to you when
                applications open.
              </p>
            </header>
            <div className="lx-pilot-grid">
              <div data-reveal>
                <ol className="lx-path lxa-path" aria-label="How the cohort works">
                  {PATH.map((step) => <li key={step.label}>{step.label}</li>)}
                </ol>
                <ul className="lxa-glance" aria-label="Program at a glance">
                  {AT_A_GLANCE.map((item) => <li key={item}>{item}</li>)}
                </ul>
                <div className="lx-actions">
                  <BookCall label="Book a call first" subject="Aurum Academy — book a call" />
                </div>
              </div>
              <div className="lx-spot lx-form" data-reveal>
                <LeadForm
                  kind="academy-application"
                  subject="Aurum Academy — cohort application"
                  fields={APPLY_FIELDS}
                  submitLabel="Apply to the next cohort"
                  successTitle="Application received."
                  successBody="Thank you. We will write to you when applications for the cohort open."
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="lx-footer">
        <div className="lx-shell lx-footer-inner">
          <img src="/brand/aurum-lockup.svg" alt="Aurum" width="93" height="24" />
          <nav aria-label="Footer">
            <a href="/">For AI teams</a>
            <a href="#program">Program</a>
            <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
          </nav>
          <p>© 2026 Aurum</p>
        </div>
      </footer>
    </div>
  )
}
