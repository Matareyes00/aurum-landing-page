import { useState } from 'react'
import { Button, Input } from '../ui'
import { FRAMEWORK_NOTE, LEVELS, TRACKS, findCertificate, idFromLocation, statusOf } from './registry'

const STATUS = {
  valid: { label: 'Valid', tone: 'ok' },
  expired: { label: 'Expired', tone: 'warn' },
  revoked: { label: 'Revoked', tone: 'bad' },
  withdrawn: { label: 'Withdrawn by holder', tone: 'warn' },
  sample: { label: 'Sample — not a real certificate', tone: 'warn' },
}

function Lookup({ initial }) {
  const [value, setValue] = useState(initial)
  const submit = (event) => {
    event.preventDefault()
    const id = value.trim().toUpperCase()
    if (id) window.location.assign(`/verify/?id=${encodeURIComponent(id)}`)
  }
  return (
    <form className="vf-lookup" onSubmit={submit}>
      <Input label="Certificate ID" value={value} onChange={(event) => setValue(event.target.value)} placeholder="AQS1-C001-07-K4P9" autoComplete="off" spellCheck={false} />
      <Button type="submit">Verify</Button>
    </form>
  )
}

function Certificate({ certificate }) {
  const status = STATUS[statusOf(certificate)] || STATUS.revoked
  const showScore = certificate.level !== 'completion' && certificate.gold_score != null
  const rows = [
    ['Holder', certificate.holder],
    ['Level', LEVELS[certificate.level] || certificate.level],
    ['Track', TRACKS[certificate.track] || certificate.track],
    showScore ? ['Score', `Gold Score ${certificate.gold_score}% · Annotation Score ${certificate.annotation_score}%`] : null,
    ['Assessed on', certificate.assessment],
    ['Issued', certificate.issued],
    ['Valid until', certificate.valid_until],
    ['Framework', certificate.framework],
  ].filter(Boolean)

  return (
    <article className="vf-card">
      <p className={`vf-status vf-status--${status.tone}`} role="status">{status.label}</p>
      <p className="vf-id">{certificate.id}</p>
      <dl className="vf-fields">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="vf-note">{FRAMEWORK_NOTE}</p>
    </article>
  )
}

export default function VerifyPage() {
  const id = idFromLocation(window.location)
  const certificate = id && id !== 'invalid' ? findCertificate(id) : null

  return (
    <div className="ds-root vf-page" data-theme="paper">
      <header className="vf-header">
        <a href="/" aria-label="Aurum — Home"><img src="/brand/aurum-lockup-paper.svg" alt="Aurum" height="28" /></a>
        <span className="ds-meta">Certificate verification</span>
      </header>
      <main className="vf-main">
        <h1 className="ds-h1">Verify a certificate</h1>
        {certificate ? <Certificate certificate={certificate} /> : null}
        {id && !certificate ? <p className="vf-missing" role="status">No certificate found with this ID.</p> : null}
        <Lookup initial={id && id !== 'invalid' ? id : ''} />
      </main>
    </div>
  )
}
