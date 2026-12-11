import { useState } from 'react'
import { Button, Input, Select } from '../ui'
import { CONTACT_EMAIL, formEndpoint, leadMailto, submitLead } from './submitLead'

const EMAIL_RE = /^\S+@\S+\.\S+$/

/**
 * Contact form shared by the landing (pilot request) and the Academy (application).
 * `fields`: [{ name, label, type?: 'text' | 'email' | 'select', required?, placeholder?, hint?, autoComplete?, options? }]
 */
export function LeadForm({ kind, subject, fields, submitLabel, successTitle, successBody }) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.name, ''])))
  const [website, setWebsite] = useState('') // honeypot
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | sent | error

  const set = (name) => (event) => setValues((current) => ({ ...current, [name]: event.target.value }))

  const validate = () => {
    const next = {}
    for (const field of fields) {
      const value = values[field.name].trim()
      if (field.required && !value) next[field.name] = `Enter your ${field.label.toLowerCase()}.`
      else if (field.type === 'email' && value && !EMAIL_RE.test(value)) next[field.name] = 'Enter a valid email address.'
    }
    return next
  }

  const labelled = () =>
    fields.map((field) => {
      const raw = values[field.name].trim()
      const shown = field.type === 'select' ? field.options.find((o) => o.value === raw)?.label : raw
      return shown ? [field.label, shown] : null
    }).filter(Boolean)

  const hasEndpoint = Boolean(formEndpoint(kind))

  const submit = async (event) => {
    event.preventDefault()
    if (website) return // bots fill the hidden field; drop silently
    const next = validate()
    setErrors(next)
    if (Object.keys(next).length) return

    if (!hasEndpoint) {
      window.location.href = leadMailto(subject, labelled().map(([label, value]) => `${label}: ${value}`))
      return
    }
    setStatus('sending')
    try {
      await submitLead(kind, Object.fromEntries(labelled()))
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return (
      <div className="lead-form-done" role="status">
        <h3 className="ds-h2">{successTitle}</h3>
        <p className="lp-card-body">{successBody}</p>
      </div>
    )
  }

  return (
    <form className="lead-form" onSubmit={submit} noValidate>
      {fields.map((field) =>
        field.type === 'select' ? (
          <Select
            key={field.name}
            label={field.label}
            hint={field.hint}
            required={field.required}
            error={errors[field.name]}
            placeholder={field.placeholder}
            options={field.options}
            value={values[field.name]}
            onChange={set(field.name)}
          />
        ) : (
          <Input
            key={field.name}
            label={field.label}
            hint={field.hint}
            type={field.type || 'text'}
            required={field.required}
            error={errors[field.name]}
            placeholder={field.placeholder}
            autoComplete={field.autoComplete}
            value={values[field.name]}
            onChange={set(field.name)}
          />
        ),
      )}
      <div className="lead-form-hp" aria-hidden="true">
        <label htmlFor={`${kind}-website`}>Website</label>
        <input id={`${kind}-website`} tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
      </div>
      <Button type="submit" variant="primary" size="lg" loading={status === 'sending'}>
        {submitLabel}
      </Button>
      {status === 'error' && (
        <p className="ds-field-error" role="alert">
          We could not send your details. Please try again, or write to {CONTACT_EMAIL}.
        </p>
      )}
      {!hasEndpoint && <p className="ds-meta">Opens your email app with these details.</p>}
    </form>
  )
}
