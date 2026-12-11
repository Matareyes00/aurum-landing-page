/**
 * Active time on one item. It counts only while the timer runs: it stops when
 * the reviewer pauses, when the tab is hidden and when the item is submitted.
 * `now` is injected so the logic can be tested without a clock.
 */
export function createTimer(timing, now = Date.now) {
  let activeMs = Number(timing?.activeMs) || 0
  let runningSince = null
  const startedAt = timing?.startedAt || null
  let firstStart = startedAt

  return {
    start() {
      if (runningSince !== null) return
      runningSince = now()
      if (!firstStart) firstStart = new Date(runningSince).toISOString()
    },
    pause() {
      if (runningSince === null) return
      activeMs += now() - runningSince
      runningSince = null
    },
    get running() {
      return runningSince !== null
    },
    /** What is stored with the evaluation. */
    snapshot() {
      const total = activeMs + (runningSince === null ? 0 : now() - runningSince)
      return { activeMs: total, startedAt: firstStart }
    },
  }
}

export function formatDuration(ms) {
  const seconds = Math.floor((ms || 0) / 1000)
  const pad = (value) => String(value).padStart(2, '0')
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`
}
