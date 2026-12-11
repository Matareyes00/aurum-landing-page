import { issueLoad, suggestedVerdict, verdictOptions } from '../../workflows'
import { severityParamsFor } from '../../tasks'
import { WORKFLOW_FORM, ENUM_LABELS } from '../../copy'

const CAPTION_VERDICTS = ['accurate', 'minor_fix', 'rewrite']

function Field({ label, children, pending }) {
  return <label className="wf-field"><span>{label}{pending ? <em className="score-pending"> {pending}</em> : null}</span>{children}</label>
}

function Select({ value, onChange, options, disabled, placeholder }) {
  return <select value={value ?? ''} onChange={(event) => onChange(event.target.value)} disabled={disabled}><option value="">{placeholder}</option>{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>
}

// Sin respuesta precargada: ningún botón queda activo hasta que el revisor elige.
function Choice({ label, value, options, onChange, disabled, t }) {
  return <div className="wf-field"><span>{label}{value ? null : <em className="score-pending"> {t.unanswered}</em>}</span><div className="segmented">{options.map((option) => <button type="button" disabled={disabled} aria-pressed={value === option} className={value === option ? 'is-active' : ''} key={option} onClick={() => onChange(option)}>{ENUM_LABELS[option]}</button>)}</div></div>
}

function SegmentForm({ params, result, issues, onChange, disabled, t }) {
  const load = issueLoad(issues, params)
  const suggested = suggestedVerdict(load, params)
  return <>
    <div className="load-meter" data-verdict={suggested}>
      <div><span>{t.load}</span><strong>{load.load}</strong></div>
      <p>{load.weight} × {load.major} {ENUM_LABELS.major} + 1 × {load.minor} {ENUM_LABELS.minor}</p>
      <div><span>{t.suggestedVerdict}</span><strong>{ENUM_LABELS[suggested]}</strong></div>
      <small>{t.loadRule}</small>
    </div>
    <Choice label={t.clipVerdict} value={result.verdict} options={verdictOptions(params)} disabled={disabled} t={t} onChange={(verdict) => onChange({ ...result, verdict })} />
    <Field label={t.verdictNote}><textarea disabled={disabled} rows="3" value={result.note || ''} onChange={(event) => onChange({ ...result, note: event.target.value })} placeholder={t.verdictNotePlaceholder} /></Field>
  </>
}

function CaptionForm({ result, onChange, disabled, t }) {
  return <>
    <Choice label={t.captionVerdict} value={result.verdict} options={CAPTION_VERDICTS} disabled={disabled} t={t} onChange={(verdict) => onChange({ ...result, verdict })} />
    <Field label={t.correctedCaption}><textarea disabled={disabled} rows="3" value={result.correctedCaption || ''} onChange={(event) => onChange({ ...result, correctedCaption: event.target.value })} placeholder={t.correctedCaptionPlaceholder} /></Field>
    <Field label={t.verdictNote}><textarea disabled={disabled} rows="3" value={result.note || ''} onChange={(event) => onChange({ ...result, note: event.target.value })} placeholder={t.captionNotePlaceholder} /></Field>
  </>
}

function PreferenceForm({ task, result, onChange, disabled, reasons, t }) {
  const verdictOptions = [...task.outputs.map((output) => ({ value: output.id, label: output.label })), { value: 'tie', label: ENUM_LABELS.tie }, { value: 'neither', label: ENUM_LABELS.neither }]
  return <>
    <Field label={t.preferredOutput}><Select disabled={disabled} placeholder={t.select} value={result.verdict} options={verdictOptions} onChange={(verdict) => onChange({ ...result, verdict, preferredOutputId: task.outputs.some((output) => output.id === verdict) ? verdict : null })} /></Field>
    <Field label={t.primaryReason}><Select disabled={disabled} placeholder={t.select} value={result.primaryReason} options={reasons.map((reason) => ({ value: reason, label: reason }))} onChange={(primaryReason) => onChange({ ...result, primaryReason })} /></Field>
    <Field label={t.justification}><textarea disabled={disabled} rows="4" value={result.justification || ''} onChange={(event) => onChange({ ...result, justification: event.target.value })} placeholder={t.justificationPlaceholder} /></Field>
  </>
}

export default function WorkflowForm({ task, config, result, issues, onChange, disabled }) {
  const t = WORKFLOW_FORM
  switch (task.workflowId) {
    case 'segment_qc':
      return <SegmentForm params={severityParamsFor(task)} result={result} issues={issues} onChange={onChange} disabled={disabled} t={t} />
    case 'caption_qc':
      return <CaptionForm result={result} onChange={onChange} disabled={disabled} t={t} />
    case 'pairwise_preference':
      return <PreferenceForm task={task} result={result} onChange={onChange} disabled={disabled} reasons={config?.primaryReasons || []} t={t} />
    default:
      return null
  }
}
