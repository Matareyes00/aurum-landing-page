import { useEffect, useRef } from 'react'

/* Landing effects. All of them are light (CSS transforms and custom properties)
   and all of them switch off under `prefers-reduced-motion`. */

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
const hasFinePointer = () => typeof window !== 'undefined' && window.matchMedia?.('(pointer: fine)').matches

/**
 * Gold light. With a mouse it follows the cursor (lerp 0.08). On touch screens
 * there is no cursor, so the light drifts across the page as the reader scrolls.
 */
export function CursorLight() {
  const ref = useRef(null)

  useEffect(() => {
    const node = ref.current
    if (!node || prefersReducedMotion()) return undefined
    const fine = hasFinePointer()
    const half = node.offsetWidth / 2
    let x = window.innerWidth * 0.72
    let y = window.innerHeight * 0.32
    let targetX = x
    let targetY = y
    let frame = 0

    const onMove = (event) => {
      targetX = event.clientX
      targetY = event.clientY
    }
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const progress = window.scrollY / max
      // Side to side four times over the page, a little lower each time.
      targetX = window.innerWidth * (0.5 + 0.38 * Math.cos(progress * Math.PI * 4))
      targetY = window.innerHeight * (0.22 + 0.4 * progress)
    }
    const tick = () => {
      const dx = targetX - x
      const dy = targetY - y
      if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) {
        x += dx * 0.08
        y += dy * 0.08
        node.style.transform = `translate3d(${x - half}px, ${y - half}px, 0)`
      }
      frame = requestAnimationFrame(tick)
    }

    node.style.transform = `translate3d(${x - half}px, ${y - half}px, 0)`
    node.style.opacity = '1'
    if (fine) window.addEventListener('pointermove', onMove, { passive: true })
    else {
      onScroll()
      window.addEventListener('scroll', onScroll, { passive: true })
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return <div ref={ref} className="lx-cursor-light" aria-hidden="true" />
}

/**
 * Page-level behaviour, wired once:
 * - `[data-reveal]` elements get `.is-in` when they enter the viewport;
 * - `.lx-spot` cards get the cursor position as `--mouse-x` / `--mouse-y`;
 * - `[data-magnetic]` buttons lean towards the cursor (6px at most);
 * - `[data-straighten]` (the report paper) straightens as it scrolls in.
 */
export function usePageEffects(rootRef) {
  useEffect(() => {
    const root = rootRef.current
    if (!root) return undefined
    const reduced = prefersReducedMotion()
    const cleanups = []

    // The page arrives prerendered and fully visible. Only now, with JS running,
    // do the elements still below the fold wait for their reveal (`.is-ready`
    // switches the hidden states on); what is already on screen stays as it is.
    const revealed = [...root.querySelectorAll('[data-reveal]')]
    if (reduced || typeof IntersectionObserver === 'undefined') {
      revealed.forEach((node) => node.classList.add('is-in'))
    } else {
      const fold = window.innerHeight * 0.94
      revealed.forEach((node) => { if (node.getBoundingClientRect().top < fold) node.classList.add('is-in') })
      root.classList.add('is-ready')
      const observer = new IntersectionObserver(
        (entries) => entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-in')
          observer.unobserve(entry.target)
        }),
        { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
      )
      revealed.filter((node) => !node.classList.contains('is-in')).forEach((node) => observer.observe(node))
      cleanups.push(() => observer.disconnect())
    }

    if (!reduced && hasFinePointer()) {
      const cards = [...root.querySelectorAll('.lx-spot')]
      const onMove = (event) => {
        for (const card of cards) {
          const rect = card.getBoundingClientRect()
          card.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`)
          card.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`)
        }
      }
      window.addEventListener('pointermove', onMove, { passive: true })
      cleanups.push(() => window.removeEventListener('pointermove', onMove))

      for (const button of root.querySelectorAll('[data-magnetic]')) {
        const lean = (event) => {
          const rect = button.getBoundingClientRect()
          const dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)
          const dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)
          button.style.transform = `translate(${(dx * 6).toFixed(1)}px, ${(dy * 4).toFixed(1)}px)`
        }
        const rest = () => { button.style.transform = '' }
        button.addEventListener('pointermove', lean)
        button.addEventListener('pointerleave', rest)
        cleanups.push(() => {
          button.removeEventListener('pointermove', lean)
          button.removeEventListener('pointerleave', rest)
        })
      }
    }

    const paper = root.querySelector('[data-straighten]')
    if (paper && !reduced) {
      let frame = 0
      const update = () => {
        frame = 0
        const rect = paper.getBoundingClientRect()
        const viewport = window.innerHeight
        // 0 when the top of the paper enters the screen, 1 when it reaches 35% of it.
        const progress = Math.min(1, Math.max(0, (viewport - rect.top) / (viewport * 0.65)))
        paper.style.setProperty('--tilt', (1 - progress).toFixed(3))
      }
      const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }
      update()
      window.addEventListener('scroll', onScroll, { passive: true })
      cleanups.push(() => {
        window.removeEventListener('scroll', onScroll)
        cancelAnimationFrame(frame)
      })
    }

    return () => cleanups.forEach((cleanup) => cleanup())
  }, [rootRef])
}

/**
 * Heading that reveals word by word. `parts`: strings, or `{ em: '…' }` for the
 * words set in the serif italic (revealed as one piece so the gradient stays whole).
 */
export function Reveal({ as: Tag = 'h2', parts, className, id }) {
  let index = 0
  return (
    <Tag className={className} id={id} data-reveal="words">
      {[].concat(parts).map((part, partIndex) => {
        if (typeof part !== 'string') {
          const step = index++
          return <em key={partIndex} className="lx-w lx-em" style={{ '--i': step }}>{part.em}</em>
        }
        return part.split(' ').filter(Boolean).map((word, wordIndex) => {
          const step = index++
          return (
            <span key={`${partIndex}-${wordIndex}`}>
              <span className="lx-w" style={{ '--i': step }}>{word}</span>{' '}
            </span>
          )
        })
      })}
    </Tag>
  )
}
