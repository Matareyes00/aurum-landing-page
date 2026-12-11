import { Card, Stepper } from '../ui'
import { LeadForm } from '../forms/LeadForm'
import { BookCall } from '../forms/BookCall'
import { CONTACT_EMAIL as CONTACT } from '../forms/submitLead'

/* Academy public page (Fase 3). English only, design system only.
   The demo portal (/academy/app/) exists only in dev or the internal demo build. */
const PORTAL_DEMO = import.meta.env.DEV || import.meta.env.VITE_PORTAL_DEMO === '1'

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
    a: 'No, and it costs nothing. The courses and the final assessment are free, and they are training, not paid work. Rates for any paid work are shared with every applicant before they start.',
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
                use, calibrate against a gold set, and earn a certificate that shows your score.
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
                <li>Part-time, about two weeks</li>
                <li>Remote</li>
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
          intro="Each course is a short sequence of modules with a quiz. Practice tasks are checked against a gold set and give you feedback; only the final assessment counts."
        >
          <div className="lp-cohort">
            <Stepper steps={PATH} current={0} label="Learning path" />
          </div>
        </Section>

        <Section
          id="certificate"
          eyebrow="First certification"
          title="QC Reviewer L1 — calibrated."
          intro="Issued after the final assessment of a cohort: a guideline you have not seen, scored against our gold set."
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
                  <dt>Gold Score</dt>
                  <dd>93%</dd>
                </div>
                <div>
                  <dt>Certificate ID</dt>
                  <dd>
                    <a href="/verify/?id=AQS1-C000-00-SMPL">AQS1-C000-00-SMPL</a>
                  </dd>
                </div>
              </dl>
            </Card>
            <ul className="acad-checklist">
              <li>Pass every T0 and T1 quiz (80% or more, retries allowed).</li>
              <li>Reach a Gold Score of 90% or more in the final assessment.</li>
              <li>Miss at most one Major error across the final clips.</li>
              <li>Every certificate has an ID and a public verification page.</li>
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
                Small cohorts and a clear bar for certification. Leave your details and we will
                write to you when applications open.
              </p>
              <div className="lp-actions">
                <BookCall label="Book a call first" subject="Aurum Academy — book a call" />
              </div>
            </div>
            <Card className="acad-apply-card">
              <LeadForm
                kind="academy-application"
                subject="Aurum Academy — cohort application"
                fields={APPLY_FIELDS}
                submitLabel="Apply to the next cohort"
                successTitle="Application received."
                successBody="Thank you. We will write to you when applications for the cohort open."
              />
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
