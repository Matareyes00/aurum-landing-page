import { cx } from './cx'

/**
 * Contenedor de superficie. Si recibe `href` o `onClick` es interactivo
 * (hover y focus visibles). `selected` marca la card activa con borde dorado.
 */
export function Card({ as, href, onClick, selected = false, disabled = false, className, children, ...rest }) {
  const interactive = Boolean(href || onClick)
  const Tag = as || (href ? 'a' : onClick ? 'button' : 'div')
  return (
    <Tag
      href={href}
      onClick={disabled ? undefined : onClick}
      type={Tag === 'button' ? 'button' : undefined}
      aria-disabled={disabled || undefined}
      aria-pressed={Tag === 'button' && onClick ? selected : undefined}
      className={cx(
        'ds-card',
        interactive && 'ds-card--interactive',
        selected && 'is-selected',
        disabled && 'is-disabled',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  )
}

export function CardHeader({ eyebrow, title, action }) {
  return (
    <div className="ds-card-header">
      <div>
        {eyebrow && <p className="ds-eyebrow">{eyebrow}</p>}
        {title && <h3 className="ds-card-title">{title}</h3>}
      </div>
      {action}
    </div>
  )
}
