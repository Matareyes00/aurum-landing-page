import { useId } from 'react'
import { cx } from './cx'

/**
 * Envoltorio de control: label, ayuda y error conectados por aria.
 * Recibe una función como children: ({ id, describedBy, invalid }) => control.
 */
export function Field({ label, hint, error, required = false, className, children }) {
  const id = useId()
  const hintId = hint && !error ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined
  return (
    <div className={cx('ds-field', error && 'has-error', className)}>
      <label className="ds-field-label" htmlFor={id}>
        {label}
        {required && <span className="ds-field-required" aria-hidden="true"> *</span>}
      </label>
      {children({ id, describedBy, invalid: Boolean(error), required })}
      {hint && !error && (
        <p className="ds-field-hint" id={hintId}>
          {hint}
        </p>
      )}
      {error && (
        <p className="ds-field-error" id={errorId} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

/** Input de texto con label. Props extra van al <input>. */
export function Input({ label, hint, error, required, className, ...rest }) {
  return (
    <Field label={label} hint={hint} error={error} required={required} className={className}>
      {({ id, describedBy, invalid }) => (
        <input
          id={id}
          className="ds-input"
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          required={required}
          {...rest}
        />
      )}
    </Field>
  )
}

/** Select nativo con label. `options`: [{ value, label }]. */
export function Select({ label, hint, error, required, options = [], placeholder, className, ...rest }) {
  return (
    <Field label={label} hint={hint} error={error} required={required} className={className}>
      {({ id, describedBy, invalid }) => (
        <div className="ds-select">
          <select
            id={id}
            className="ds-input ds-select-control"
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            required={required}
            {...rest}
          >
            {placeholder && <option value="">{placeholder}</option>}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <span className="ds-select-chevron" aria-hidden="true" />
        </div>
      )}
    </Field>
  )
}
