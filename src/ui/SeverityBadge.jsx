import { cx } from './cx'

/** Severidades de QC. El texto siempre acompaña al color (no depende solo del color). */
export const SEVERITY = {
  major: { label: 'Major', icon: '!' },
  minor: { label: 'Minor', icon: '–' },
  pass: { label: 'Pass', icon: '✓' },
  note: { label: 'Note', icon: 'i' },
}

export function SeverityBadge({ level = 'minor', label, count, className }) {
  const meta = SEVERITY[level] || SEVERITY.minor
  return (
    <span className={cx('ds-severity', `ds-severity--${level}`, className)}>
      <span className="ds-severity-icon" aria-hidden="true">
        {meta.icon}
      </span>
      <span>{label || meta.label}</span>
      {typeof count === 'number' && <span className="ds-severity-count">{count}</span>}
    </span>
  )
}
