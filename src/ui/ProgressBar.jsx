import { cx } from './cx'

/**
 * Barra de progreso. `value` 0–100. `tone`: accent | success | warning | error.
 * Sin `value` es indeterminada.
 */
export function ProgressBar({ value, label, showValue = true, tone = 'accent', className }) {
  const determinate = typeof value === 'number'
  const pct = determinate ? Math.max(0, Math.min(100, Math.round(value))) : undefined
  return (
    <div className={cx('ds-progress', `ds-progress--${tone}`, !determinate && 'is-indeterminate', className)}>
      {(label || (showValue && determinate)) && (
        <div className="ds-progress-meta">
          {label && <span>{label}</span>}
          {showValue && determinate && <span className="ds-progress-value">{pct}%</span>}
        </div>
      )}
      <div
        className="ds-progress-track"
        role="progressbar"
        aria-label={label || 'Progress'}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
      >
        <span className="ds-progress-fill" style={determinate ? { width: `${pct}%` } : undefined} />
      </div>
    </div>
  )
}
