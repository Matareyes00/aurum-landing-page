import { cx } from './cx'

/**
 * Botón base. Variantes: primary (dorado, una por vista), secondary, ghost, danger.
 * Tamaños: sm | md | lg. `loading` deshabilita y anuncia el estado.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  className,
  children,
  ...rest
}) {
  return (
    <button
      type={type}
      className={cx('ds-btn', `ds-btn--${variant}`, `ds-btn--${size}`, loading && 'is-loading', className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <span className="ds-btn-spinner" aria-hidden="true" />}
      <span className="ds-btn-label">{children}</span>
    </button>
  )
}
