import { useEffect, useRef, useState } from 'react'
import { SeverityBadge } from './ui'
import { BookCall } from './forms/BookCall'
import { LeadForm } from './forms/LeadForm'
import { CONTACT_EMAIL as CONTACT } from './forms/submitLead'
import { CursorLight, Reveal, usePageEffects } from './landing/effects'
import HeroScene from './landing/HeroScene'
import GoldChart from './landing/GoldChart'

/* Landing. English only. One page, two audiences: AI teams (QC service) and
   reviewers (Academy). Rule: never name an employer, a client or a lab. */

const PILOT_HREF = '#pilot'

const PILOT_FIELDS = [
  { name: 'name', label: 'Name', required: true, autoComplete: 'name', placeholder: 'Your name' },
  { name: 'email', label: 'Work email', type: 'email', required: true, autoComplete: 'email', placeholder: 'you@company.com' },
  { name: 'company', label: 'Company', required: true, autoComplete: 'organization', placeholder: 'Company or lab' },
  {
    name: 'data',
    label: 'Data type',
    type: 'select',
    hint: 'Optional',
    placeholder: 'Choose one',
    options: [
      { value: 'egocentric', label: 'Egocentric or robotics video' },
      { value: 'annotation', label: 'Video annotation or captions' },
      { value: 'genvideo', label: 'Generative video' },
      { value: 'evals', label: 'Evals' },
      { value: 'other', label: 'Something else' },
    ],
  },
]

const NAV = [
  { href: '#teams', label: 'For AI teams' },
  { href: '#method', label: 'How it works' },
  { href: '#academy', label: 'Academy' },
  { href: '#about', label: 'About' },
]

const DATA_TYPES = [
  'Egocentric video', 'Robotics', 'Teleoperation', 'Video captions',
  'Generative video', 'Pairwise preference', 'Rubric evals', 'Agent trajectories',
]

const ICONS = {
  frame: <path d="M4 9V5h4M16 5h4v4M20 15v4h-4M8 19H4v-4M9.5 12a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0" />,
  captions: <path d="M3.5 6.5h17v11h-17zM7 11h4M13.5 11H17M7 14h7" />,
  pair: <path d="M3.5 5.5h7v13h-7zM13.5 5.5h7v13h-7zM6 15l1.5-2 1.5 2M16 9.5l1 1 2-2" />,
  rubric: <path d="M4 7l1.5 1.5L8 6M4 12.5l1.5 1.5L8 11.5M4 18l1.5 1.5L8 17M11.5 7.5H20M11.5 13H20M11.5 18.5H17" />,
}

const DOMAINS = [
  {
    icon: 'frame',
    title: 'Egocentric & robotics.',
    sub: 'Hands, objects and steps',
    body: 'First-person and teleoperation video segmented into steps. We check every boundary, which hand did what, the object, and steps that are missing or spurious.',
  },
  {
    icon: 'captions',
    title: 'Video annotation.',
    sub: 'Captions against the video',
    body: 'Dense captions, timestamps and labels reviewed against what actually happens on screen, not against what the model expected to see.',
  },
  {
    icon: 'pair',
    title: 'Generative video.',
    sub: 'Preference and artifacts',
    body: 'Pairwise preference, prompt adherence, temporal consistency and physical plausibility, with a written rationale for every call.',
  },
  {
    icon: 'rubric',
    title: 'Evals.',
    sub: 'Rubrics and human baselines',
    body: 'Rubric grading, error taxonomies and human baselines for model and agent evaluations, with agreement tracked against a gold set.',
  },
]

const METHOD = [
  { id: 'checks', label: 'Checks', body: 'Automated passes catch what is cheap to catch: gaps, overlaps, missing fields, out-of-range timestamps.' },
  { id: 'flags', label: 'Flags', body: 'Every suspect segment gets a typed flag from your taxonomy and a proposed severity.' },
  { id: 'review', label: 'Human review', body: 'Human reviewers confirm, fix or reject each flag, and write down why.' },
  { id: 'report', label: 'Report', body: 'Findings by severity, examples, agreement with the gold set and what to fix upstream.' },
]

const PROOF = ['Typed flags from your taxonomy', 'Major / Minor severity', 'Agreement vs. gold set']

const FINDINGS = [
  { id: 'F-014', time: '00:03.10', issue: 'Wrong hand labeled on grasp', severity: 'major' },
  { id: 'F-015', time: '00:06.80', issue: 'Step boundary 0.6 s late', severity: 'minor' },
  { id: 'F-022', time: '00:04.91', issue: 'Object mislabeled: charger as cable', severity: 'major' },
  { id: 'F-023', time: '00:09.33', issue: 'Spurious step: “adjust grip”', severity: 'minor' },
]

const LAYERS = [
  { title: 'Foundations.', body: 'How AI teams use human data, working from a guideline, confidentiality and the basics of quality.' },
  { title: 'Domain tracks.', body: 'Egocentric video, generative video and evals: the error types and judgment calls of each domain.' },
  { title: 'Project calibration.', body: 'Before any project, a short course on that project’s guideline and a calibration round against its gold set.' },
]

const COHORT = ['Apply', 'Calibrate', 'Review', 'Get certified']

const PILOT_POINTS = [
  'A small batch of your clips. We sign an NDA first if you need one.',
  'Findings typed with your taxonomy and graded Major or Minor.',
  'No cost and no commitment for the pilot.',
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

function PilotLink({ children = 'Request a free pilot', size = 'lg' }) {
  return (
    <a className={`ds-btn ds-btn--primary ds-btn--${size}`} href={PILOT_HREF} data-magnetic>
      {children}
      <Arrow />
    </a>
  )
}

export default function App() {
  const scrolled = useScrolled()
  const [menuOpen, setMenuOpen] = useState(false)
  const rootRef = useRef(null)
  usePageEffects(rootRef)

  return (
    <div className="ds-root lx" ref={rootRef}>
      <CursorLight />
      <div className="lx-grain" aria-hidden="true" />
      <a className="lx-skip" href="#main">
        Skip to content
      </a>

      <div className="lx-nav-wrap">
        <nav className={`lx-shell lx-nav ${scrolled || menuOpen ? 'is-scrolled' : ''}`} aria-label="Main">
          <a className="lx-brand" href="#top" aria-label="Aurum, back to top">
            <img src="/brand/aurum-lockup.svg" alt="Aurum" width="124" height="32" />
          </a>
          <div className="lx-nav-links">
            {NAV.map((item) => (
              <a key={item.href} href={item.href}>{item.label}</a>
            ))}
          </div>
          <div className="lx-nav-actions">
            <BookCall size="sm" subject="Aurum — book a call (AI team)" />
            <PilotLink size="sm">Request a pilot</PilotLink>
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
          <BookCall subject="Aurum — book a call (AI team)" />
        </div>
      </div>

      <main id="main">
        <header className="lx-hero" id="top">
          <div className="lx-aurora" aria-hidden="true" />
          <div className="lx-shell lx-hero-grid">
            <div className="lx-hero-copy">
              <Eyebrow dot>Human data quality for AI</Eyebrow>
              <Reveal as="h1" className="lx-h1" parts={['Every step, every hand,', { em: 'reviewed by people.' }]} />
              <p className="lx-lead lx-hero-lead" data-reveal>
                Human QC for egocentric video, robotics, generative video and evals. We review your data step by
                step and catch the Major issues before they reach your model.
              </p>
              <div className="lx-actions" data-reveal>
                <PilotLink />
                <BookCall size="lg" subject="Aurum — book a call (AI team)" />
              </div>
              <a className="lx-text-link" href="#sample" data-reveal>
                See a sample report <span aria-hidden="true">→</span>
              </a>
            </div>
            <div className="lx-hero-visual" data-reveal>
              <HeroScene />
            </div>
          </div>
          <div className="lx-marquee" aria-label="Data types we review">
            <ul className="lx-marquee-track">
              {[0, 1].map((copy) =>
                DATA_TYPES.map((type) => (
                  <li key={`${copy}-${type}`} aria-hidden={copy === 1 || undefined}>{type}</li>
                )),
              )}
            </ul>
          </div>
        </header>

        <section id="teams" className="lx-shell lx-section" aria-labelledby="teams-title">
          <SectionHead
            id="teams"
            eyebrow="For AI teams"
            title="What we review."
            lead="Automated annotation scales, and so do its mistakes. We put human review on top of your pipeline, in the domains where judgment matters."
          />
          <div className="lx-cards" data-reveal="stagger">
            {DOMAINS.map((domain, index) => (
              <article key={domain.title} className="lx-spot lx-card" style={{ '--i': index }}>
                <span className="lx-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24">{ICONS[domain.icon]}</svg>
                </span>
                <h3 className="lx-card-title">{domain.title}</h3>
                <p className="lx-card-sub">{domain.sub}</p>
                <p className="lx-card-body">{domain.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="method" className="lx-shell lx-section" aria-labelledby="method-title">
          <SectionHead
            id="method"
            eyebrow="How it works"
            title="Checks, flags, review, report."
            lead="Machines do the cheap part. People make the calls that need judgment, and write down why."
          />
          <ol className="lx-flow" data-reveal="stagger">
            {METHOD.map((step, index) => (
              <li key={step.id} style={{ '--i': index }}>
                <span className="lx-flow-num" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <h3 className="lx-card-title">{step.label}</h3>
                <p className="lx-card-body">{step.body}</p>
              </li>
            ))}
          </ol>
          <div className="lx-spot lx-measure">
            <div>
              <Eyebrow>What every review includes</Eyebrow>
              <ul className="lx-proof">
                {PROOF.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
            <GoldChart />
          </div>
        </section>

        <section id="sample" className="lx-shell lx-section lx-report" aria-labelledby="sample-title">
          <div>
            <SectionHead id="sample" eyebrow="Sample report" title="What you get back." lead="Every finding is typed, timed and graded." />
            <p className="lx-lead" data-reveal>
              Send us a batch. We return a report like this one, free, so you can judge the work.
            </p>
            <div className="lx-actions" data-reveal>
              <PilotLink />
              <BookCall size="lg" subject="Aurum — book a call (AI team)" />
            </div>
          </div>
          <div className="lx-paper-wrap">
            <div className="ds-root lx-paper" data-theme="paper" data-straighten>
              <div className="lx-paper-top">
                <img src="/brand/aurum-lockup-paper.svg" alt="Aurum" width="93" height="24" />
                <span>Quality review report</span>
              </div>
              <p className="lx-paper-label">Findings by severity</p>
              <div className="lx-severity-bar" aria-hidden="true">
                <span className="is-major" />
                <span className="is-minor" />
                <span className="is-pass" />
              </div>
              <ul className="lx-severity-key">
                <li className="is-major">Major</li>
                <li className="is-minor">Minor</li>
                <li className="is-pass">Pass</li>
              </ul>
              <table className="lx-findings">
                <caption className="ds-sr-only">Example findings</caption>
                <thead>
                  <tr>
                    <th scope="col">ID</th>
                    <th scope="col">Time</th>
                    <th scope="col">Finding</th>
                    <th scope="col">Severity</th>
                  </tr>
                </thead>
                <tbody>
                  {FINDINGS.map((finding) => (
                    <tr key={finding.id}>
                      <td>{finding.id}</td>
                      <td>{finding.time}</td>
                      <td>{finding.issue}</td>
                      <td><SeverityBadge level={finding.severity} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="lx-paper-note">Example data</p>
            </div>
          </div>
        </section>

        <section id="academy" className="lx-shell lx-section lx-academy" aria-labelledby="academy-title">
          <div>
            <SectionHead
              id="academy"
              eyebrow="Aurum Academy"
              title="Learn to review AI training data."
              lead="Aurum Academy trains reviewers in small cohorts. You learn how to work from a guideline, calibrate against a gold set and earn a certificate that shows your score."
            />
            <ol className="lx-path" aria-label="How the cohort works" data-reveal>
              {COHORT.map((step) => <li key={step}>{step}</li>)}
            </ol>
            <p className="lx-note" data-reveal>
              The courses are free. Calibration time is paid; the rate is shared with every applicant before they start.
            </p>
            <div className="lx-actions" data-reveal>
              <a className="ds-btn ds-btn--secondary ds-btn--lg" href="/academy/">
                Apply to the next cohort
                <Arrow />
              </a>
            </div>
          </div>
          <ol className="lx-layers" data-reveal="stagger">
            {LAYERS.map((layer, index) => (
              <li key={layer.title} className="lx-layer" style={{ '--i': index }}>
                <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="lx-card-title">{layer.title}</h3>
                  <p className="lx-card-body">{layer.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="about" className="lx-shell lx-about" aria-labelledby="about-title">
          <div>
            <Eyebrow>About</Eyebrow>
            <Reveal parts="A small, senior team." className="lx-h2" id="about-title" />
          </div>
          <div data-reveal>
            <p className="lx-about-lead">Our background is in running human data programs for AI models.</p>
            <p className="lx-lead">
              Aurum brings that experience to teams that need human judgment on their data without building a
              review operation from scratch: clear guidelines, calibrated reviewers, gold sets, and reports written
              in plain language.
            </p>
          </div>
        </section>

        <section className="lx-pilot" id="pilot" aria-labelledby="pilot-title">
          <div className="lx-pilot-glow" aria-hidden="true" />
          <div className="lx-shell">
            <header className="lx-pilot-head">
              <Eyebrow dot>Free pilot</Eyebrow>
              <Reveal parts={['Have data you', { em: 'don’t fully trust?' }]} className="lx-h2 lx-h2--xl" id="pilot-title" />
              <p className="lx-lead" data-reveal>Send us a small batch. We review it and return a report you can act on.</p>
            </header>
            <div className="lx-pilot-grid">
              <ul className="lx-checks" data-reveal="stagger">
                {PILOT_POINTS.map((point, index) => (
                  <li key={point} style={{ '--i': index }}>
                    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" /></svg>
                    {point}
                  </li>
                ))}
                <li className="lx-checks-call" style={{ '--i': 3 }}>
                  <BookCall subject="Aurum — book a call (AI team)" />
                </li>
              </ul>
              <div className="lx-spot lx-form" data-reveal>
                <LeadForm
                  kind="pilot-request"
                  subject="Pilot request"
                  fields={PILOT_FIELDS}
                  submitLabel="Request a free pilot"
                  successTitle="Request received."
                  successBody="Thank you. We will reply by email to scope the pilot."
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
            <a href="#teams">For AI teams</a>
            <a href="/academy/">Academy</a>
            <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
          </nav>
          <p>© 2026 Aurum</p>
        </div>
      </footer>
    </div>
  )
}
