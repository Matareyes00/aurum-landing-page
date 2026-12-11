import { describe, expect, it } from 'vitest'
import { createTimer, formatDuration } from './timer'

describe('item timer', () => {
  it('counts only while it runs and keeps the first start', () => {
    let clock = Date.parse('2026-01-01T10:00:00Z')
    const timer = createTimer(null, () => clock)
    timer.start()
    clock += 30_000
    timer.pause()
    clock += 600_000 // away from the item
    timer.start()
    clock += 15_000
    expect(timer.snapshot()).toEqual({ activeMs: 45_000, startedAt: '2026-01-01T10:00:00.000Z' })
  })

  it('resumes from saved time', () => {
    let clock = 1_000
    const timer = createTimer({ activeMs: 60_000, startedAt: '2026-01-01T10:00:00.000Z' }, () => clock)
    timer.start()
    clock += 5_000
    timer.pause()
    expect(timer.snapshot()).toEqual({ activeMs: 65_000, startedAt: '2026-01-01T10:00:00.000Z' })
    expect(formatDuration(65_000)).toBe('01:05')
  })
})
