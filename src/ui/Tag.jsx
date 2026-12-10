import { cx } from './cx'

/**
 * Etiqueta de categoría (dominio, tipo de tarea, track).
 * Estática por defecto; con `onClick` es un toggle (`selected`); con `onRemove` muestra ×.
 */
export function Tag({ children, onClick, selected = false, disabled = false, onRemove, tone = 'neutral', className }) {
  const classes = cx('ds-tag', `ds-tag--${tone}`, onClick && 'ds-tag--interactive', selected && 'is-selected', className)
  if (onClick) {
    return (
      <button type="button" className={classes} aria-pressed={selected} disabled={disabled} onClick={onClick}>
        {children}
      </button>
    )
  }
  return (
    <span className={cx(classes, disabled && 'is-disabled')}>
      {children}
      {onRemove && (
        <button type="button" className="ds-tag-remove" aria-label={`Quitar ${children}`} onClick={onRemove} disabled={disabled}>
          ×
        </button>
      )}
    </span>
  )
}
