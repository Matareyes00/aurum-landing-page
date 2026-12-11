import { useEffect, useRef, useState } from 'react'
import { createTimer } from './timer'

/**
 * Timer of the item on screen. Runs while the tab is visible and the reviewer
 * has not paused; `stopped` (item submitted) freezes it.
 */
export function useItemTimer(itemKey, timing, stopped) {
  const timer = useRef(null)
  if (!timer.current) timer.current = createTimer(timing)
  const [paused, setPaused] = useState(false)
  const [, tick] = useState(0)

  useEffect(() => {
    timer.current = createTimer(timing)
    setPaused(false)
    // A new item starts its own timer; `timing` is only its saved starting point.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemKey])

  useEffect(() => {
    const sync = () => {
      if (stopped || paused || document.hidden) timer.current.pause()
      else timer.current.start()
      tick((value) => value + 1)
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    const interval = stopped || paused ? null : setInterval(() => tick((value) => value + 1), 1000)
    return () => {
      document.removeEventListener('visibilitychange', sync)
      if (interval) clearInterval(interval)
      timer.current.pause()
    }
  }, [itemKey, stopped, paused])

  return {
    paused,
    toggle: () => setPaused((value) => !value),
    snapshot: () => timer.current.snapshot(),
  }
}
