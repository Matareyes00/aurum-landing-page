import { cx } from './cx'

/**
 * Pasos de un flujo (p. ej. Calibración → Práctica → Evaluación).
 * `steps`: [{ id, label, hint?, error? }]. `current`: índice activo.
 * Con `onSelect`, los pasos ya completados son navegables.
 */
export function Stepper({ steps, current = 0, onSelect, label = 'Progreso', className }) {
  return (
    <nav aria-label={label} className={cx('ds-stepper', className)}>
      <ol>
        {steps.map((step, i) => {
          const state = step.error ? 'error' : i < current ? 'done' : i === current ? 'current' : 'upcoming'
          const content = (
            <>
              <span className="ds-step-mark" aria-hidden="true">
                {state === 'done' ? '✓' : state === 'error' ? '!' : i + 1}
              </span>
              <span className="ds-step-copy">
                <span className="ds-step-label">{step.label}</span>
                {step.hint && <span className="ds-step-hint">{step.hint}</span>}
              </span>
            </>
          )
          const canSelect = onSelect && i < current
          return (
            <li key={step.id} className={cx('ds-step', `is-${state}`)} aria-current={state === 'current' ? 'step' : undefined}>
              {canSelect ? (
                <button type="button" className="ds-step-inner" onClick={() => onSelect(i)}>
                  {content}
                </button>
              ) : (
                <span className="ds-step-inner" aria-disabled={state === 'upcoming' || undefined}>
                  {content}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
