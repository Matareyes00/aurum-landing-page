import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { cx } from './cx'

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

/**
 * Diálogo modal accesible: foco atrapado, Escape cierra, devuelve el foco al
 * elemento que lo abrió y bloquea el scroll. `footer` va alineado a la derecha.
 */
export function Modal({ open, onClose, title, description, footer, size = 'md', children }) {
  const ref = useRef(null)
  const titleId = useId()
  const descId = useId()
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    if (!open) return undefined
    const previous = document.activeElement
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    const nodes = () => Array.from(ref.current?.querySelectorAll(FOCUSABLE) || [])
    ;(nodes()[0] || ref.current)?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        closeRef.current?.()
        return
      }
      if (e.key !== 'Tab') return
      const list = nodes()
      if (!list.length) return
      const first = list[0]
      const last = list[list.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      if (previous instanceof HTMLElement) previous.focus()
    }
  }, [open])

  if (!open) return null
  return createPortal(
    <div className="ds-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div
        ref={ref}
        className={cx('ds-modal', `ds-modal--${size}`)}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descId : undefined}
        tabIndex={-1}
      >
        <div className="ds-modal-head">
          <h2 className="ds-modal-title" id={titleId}>
            {title}
          </h2>
          <button type="button" className="ds-modal-close" aria-label="Cerrar" onClick={onClose}>
            ×
          </button>
        </div>
        {description && (
          <p className="ds-modal-desc" id={descId}>
            {description}
          </p>
        )}
        <div className="ds-modal-body">{children}</div>
        {footer && <div className="ds-modal-footer">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}
