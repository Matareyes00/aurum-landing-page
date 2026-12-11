import { useEffect, useState } from 'react'
import { Card, SegmentTimeline, SeverityBadge, Stepper, Table, Tag } from './ui'
import { BookCall } from './forms/BookCall'
import { LeadForm } from './forms/LeadForm'
import { CONTACT_EMAIL as CONTACT } from './forms/submitLead'

/* Landing (Fase 3). English only, built with the design system (src/ui + tokens).
   One page, two audiences: AI teams (QC service) and reviewers (Academy).
   Rule: never name an employer, a client or a lab. */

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

const CLIP = [
  { id: 's1', start: 0.4, end: 3.1, label: 'Reach for kettle', severity: 'pass' },
  { id: 's2', start: 3.1, end: 6.8, label: 'Pick up kettle — wrong hand labeled', severity: 'major' },
  { id: 's3', start: 6.8, end: 12.2, label: 'Pour water — late boundary', severity: 'minor' },
  { id: 's4', start: 12.2, end: 15.0, label: 'Set kettle down', severity: 'pass' },
  { id: 's5', start: 15.0, end: 18.6, label: 'Missing step: close the lid', severity: 'note' },
]

const DOMAINS = [
  {
    tag: 'Egocentric & robotics',
    title: 'Hands, objects and steps',
    body: 'First-person and teleoperation video segmented into steps. We check every boundary, which hand did what, the object, and steps that are missing or spurious.',
  },
  {
    tag: 'Video annotation',
    title: 'Captions against the video',
    body: 'Dense captions, timestamps and labels reviewed against what actually happens on screen, not against what the model expected to see.',
  },
  {
    tag: 'Generative video',
    title: 'Preference and artifacts',
    body: 'Pairwise preference, prompt adherence, temporal consistency and physical plausibility, with a written rationale for every call.',
  },
  {
    tag: 'Evals',
    title: 'Rubrics and human baselines',
    body: 'Rubric grading, error taxonomies and human baselines for model and agent evaluations, with agreement tracked against a gold set.',
  },
]

const METHOD = [
  { id: 'checks', label: 'Checks', body: 'Automated passes catch what is cheap to catch: gaps, overlaps, missing fields, out-of-range timestamps.' },
  { id: 'flags', label: 'Flags', body: 'Every suspect segment gets a typed flag from your taxonomy and a proposed severity.' },
  { id: 'review', label: 'Human review', body: 'Human reviewers confirm, fix or reject each flag, and write down why.' },
  { id: 'report', label: 'Report', body: 'Findings by severity, examples, agreement with the gold set and what to fix upstream.' },
]

const FINDINGS = [
  { id: 'F-014', clip: 'kitchen_pour_014', ts: '00:03.10', issue: 'Wrong hand labeled on grasp', severity: 'major' },
  { id: 'F-015', clip: 'kitchen_pour_014', ts: '00:06.80', issue: 'Step boundary 0.6 s late', severity: 'minor' },
  { id: 'F-022', clip: 'desk_cable_003', ts: '00:04.91', issue: 'Object mislabeled: charger as cable', severity: 'major' },
  { id: 'F-023', clip: 'desk_cable_003', ts: '00:09.33', issue: 'Spurious step: “adjust grip”', severity: 'minor' },
  { id: 'F-031', clip: 'shelf_stock_011', ts: '00:12.02', issue: 'Caption omits the second item placed', severity: 'note' },
]

const TRACKS = [
  { tag: 'T0', title: 'Human data fundamentals', body: 'How AI teams use human data, working from a guideline, confidentiality and the basics of quality.' },
  { tag: 'T1', title: 'Egocentric data & QC', body: 'Segment QC on first-person video: steps, hands, objects and boundaries, graded Major or Minor.' },
  { tag: 'T2', title: 'Generative video evaluation', body: 'Pairwise preference, artifacts and prompt adherence for video models.' },
]

const COHORT = [
  { id: 'apply', label: 'Apply', hint: 'Short form and entry test' },
  { id: 'calibrate', label: 'Calibrate', hint: 'Paid, against a gold set' },
  { id: 'review', label: 'Review', hint: 'Practice tasks, written feedback' },
  { id: 'certify', label: 'Get certified', hint: 'Reviewer L1' },
]

function useScrolled() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return scrolled
}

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

function ProductCard() {
  return (
    <Card className="lp-product">
      <div className="lp-frame" aria-hidden="true">
        <span className="ds-meta">kitchen_pour_014 · ego_cam_01 · 30 fps</span>
        <span className="lp-hand">
          <span className="lp-hand-label">R hand · Major</span>
        </span>
        <span className="lp-object" />
      </div>
      <SegmentTimeline title="Segment QC · 5 steps" duration={18.6} segments={CLIP} />
      <div className="lp-product-foot">
        <SeverityBadge level="major" count={1} />
        <SeverityBadge level="minor" count={1} />
        <SeverityBadge level="note" count={1} />
        <span className="ds-meta lp-push">illustrative</span>
      </div>
    </Card>
  )
}

export default function App() {
  const scrolled = useScrolled()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="ds-root lp">
      <a className="lp-skip" href="#main">
        Skip to content
      </a>
      <nav className={`lp-nav ${scrolled ? 'is-scrolled' : ''}`} aria-label="Main">
        <div className="lp-container lp-nav-inner">
          <a className="lp-brand" href="#top" aria-label="Aurum, back to top">
            <img src="/brand/aurum-lockup.svg" alt="Aurum" />
          </a>
          <button
            type="button"
            className="lp-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="lp-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span aria-hidden="true">{menuOpen ? '×' : '≡'}</span>
          </button>
          <div id="lp-menu" className={`lp-menu ${menuOpen ? 'is-open' : ''}`}>
            {NAV.map((item) => (
              <a key={item.href} className="lp-menu-link" href={item.href} onClick={() => setMenuOpen(false)}>
                {item.label}
              </a>
            ))}
            <a className="ds-btn ds-btn--primary ds-btn--sm" href={PILOT_HREF}>
              Request a pilot
            </a>
          </div>
        </div>
      </nav>

      <main id="main">
        <header className="lp-hero" id="top">
          <div className="lp-container lp-hero-grid">
            <div className="lp-hero-copy">
              <p className="ds-eyebrow">Human data quality for AI</p>
              <h1 className="ds-display">Every step, every hand, reviewed by people.</h1>
              <p className="ds-lead">
                Human QC for egocentric video, robotics, generative video and evals. We review your data step by
                step and catch the Major issues before they reach your model.
              </p>
              <div className="lp-actions">
                <a className="ds-btn ds-btn--primary ds-btn--lg" href={PILOT_HREF}>
                  Request a free pilot
                </a>
                <BookCall size="lg" subject="Aurum — book a call (AI team)" />
                <a className="ds-btn ds-btn--ghost ds-btn--lg" href="#sample">
                  See a sample report →
                </a>
              </div>
              <ul className="lp-proof" aria-label="What every review includes">
                <li>Typed flags from your taxonomy</li>
                <li>Major / Minor severity</li>
                <li>Agreement vs. gold set</li>
              </ul>
            </div>
            <ProductCard />
          </div>
        </header>

        <Section
          id="teams"
          eyebrow="For AI teams"
          title="What we review."
          intro="Automated annotation scales, and so do its mistakes. We put human review on top of your pipeline, in the domains where judgment matters."
        >
          <div className="lp-grid lp-grid--4">
            {DOMAINS.map((d) => (
              <Card key={d.tag} className="lp-domain">
                <Tag tone="accent">{d.tag}</Tag>
                <h3 className="lp-card-title">{d.title}</h3>
                <p className="lp-card-body">{d.body}</p>
              </Card>
            ))}
          </div>
        </Section>

        <Section
          id="method"
          eyebrow="How it works"
          title="Checks, flags, review, report."
          intro="Machines do the cheap part. People make the calls that need judgment, and write down why."
        >
          <ol className="lp-method">
            {METHOD.map((m, i) => (
              <li key={m.id} className="lp-method-step">
                <span className="lp-method-num" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="lp-card-title">{m.label}</h3>
                <p className="lp-card-body">{m.body}</p>
              </li>
            ))}
          </ol>
        </Section>

        <Section
          id="sample"
          eyebrow="Sample report"
          title="What you get back."
          intro="Every finding is typed, timed and graded. Illustrative example, not client data."
        >
          <div className="ds-root lp-paper" data-theme="paper">
            <div className="lp-paper-head">
              <div>
                <p className="ds-eyebrow">QC report · example</p>
                <h3 className="ds-h2">Findings by severity</h3>
                <p className="ds-meta">Example data · not a client project</p>
              </div>
              <div className="lp-actions">
                <SeverityBadge level="major" count={9} />
                <SeverityBadge level="minor" count={31} />
                <SeverityBadge level="pass" count={80} />
              </div>
            </div>
            <Table
              caption="Example findings"
              columns={[
                { key: 'id', header: 'ID', mono: true },
                { key: 'clip', header: 'Clip', mono: true },
                { key: 'ts', header: 'Time', mono: true, align: 'end' },
                { key: 'issue', header: 'Finding' },
                { key: 'severity', header: 'Severity', render: (r) => <SeverityBadge level={r.severity} /> },
              ]}
              rows={FINDINGS}
            />
          </div>
          <div className="lp-cta-row">
            <p>Send us a batch. We return a report like this one, free, so you can judge the work.</p>
            <div className="lp-actions">
              <a className="ds-btn ds-btn--primary ds-btn--md" href={PILOT_HREF}>
                Request a free pilot
              </a>
              <BookCall subject="Aurum — book a call (AI team)" />
            </div>
          </div>
        </Section>

        <Section
          id="academy"
          eyebrow="Join the Academy"
          title="Learn to review AI training data."
          intro="Aurum Academy trains reviewers in small cohorts. You learn the guidelines and error taxonomies, calibrate against a gold set, and earn a certificate that shows your score."
        >
          <div className="lp-grid lp-grid--3">
            {TRACKS.map((t) => (
              <Card key={t.tag}>
                <p className="ds-eyebrow">Track {t.tag}</p>
                <h3 className="lp-card-title">{t.title}</h3>
                <p className="lp-card-body">{t.body}</p>
              </Card>
            ))}
          </div>
          <div className="lp-cohort">
            <Stepper steps={COHORT} current={0} label="How the cohort works" />
          </div>
          <div className="lp-cta-row">
            <p>The courses are free. Calibration time is paid; the rate is shared with every applicant before they start.</p>
            <div className="lp-actions">
              <a className="ds-btn ds-btn--primary ds-btn--md" href="/academy/">
                Apply to the next cohort
              </a>
            </div>
          </div>
        </Section>

        <Section id="about" eyebrow="About" title="A small, senior team.">
          <div className="lp-about">
            <p className="lp-about-lead">Our background is in running human data programs for AI models.</p>
            <p className="lp-card-body">
              Aurum brings that experience to teams that need human judgment on their data without building a
              review operation from scratch: clear guidelines, calibrated reviewers, gold sets, and reports written
              in plain language.
            </p>
          </div>
        </Section>

        <section className="lp-final" id="pilot" aria-labelledby="pilot-title">
          <div className="lp-container lp-pilot">
            <div className="lp-pilot-copy">
              <p className="ds-eyebrow">Free pilot</p>
              <h2 className="ds-h1" id="pilot-title">
                Have data you don&apos;t fully trust?
              </h2>
              <p className="ds-lead">Send us a small batch. We review it and return a report you can act on.</p>
              <ul className="lp-pilot-list">
                <li>A small batch of your clips. We sign an NDA first if you need one.</li>
                <li>Findings typed with your taxonomy and graded Major or Minor.</li>
                <li>No cost and no commitment for the pilot.</li>
              </ul>
            </div>
            <Card className="lp-pilot-card">
              <LeadForm
                kind="pilot-request"
                subject="Pilot request"
                fields={PILOT_FIELDS}
                submitLabel="Request a free pilot"
                successTitle="Request received."
                successBody="Thank you. We will reply by email to scope the pilot."
              />
            </Card>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-container lp-footer-inner">
          <img src="/brand/aurum-lockup.svg" alt="Aurum" className="lp-footer-logo" />
          <nav aria-label="Footer" className="lp-footer-links">
            <a href="#teams">For AI teams</a>
            <a href="/academy/">Academy</a>
            <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
          </nav>
          <p className="ds-meta">© 2026 Aurum</p>
        </div>
      </footer>
    </div>
  )
}
