// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { scoreAgainstGold } from './gold-score.js'

const seeded = (n, severity, code) => ({ start_s: n * 10, end_s: n * 10 + 5, severity, code })
const found = (n, severity, tagId) => ({ startSec: n * 10 + 1, severity, tagId })

describe('gold score', () => {
  const gold = [
    seeded(0, 'major', 'AAA-1'), seeded(1, 'major', 'AAA-2'), seeded(2, 'major', 'BBB-1'),
    seeded(3, 'minor', 'CCC-1'), seeded(4, 'minor', 'CCC-2'), seeded(5, 'minor', 'DDD-1'), seeded(6, 'minor', 'DDD-2'),
  ]

  it('matches the worked example: 15 ÷ 17 = 88.2%', () => {
    const issues = [
      found(0, 'major', 'AAA-1'), found(1, 'major', 'AAA-9'), found(2, 'major', 'BBB-1'),
      found(3, 'minor', 'CCC-1'), found(4, 'minor', 'CCC-2'), found(5, 'minor', 'DDD-1'),
      found(8, 'minor', 'DDD-1'), // nothing was seeded there
    ]
    const result = scoreAgainstGold(issues, gold)
    expect(result).toMatchObject({ credit: 15, seededWeight: 16, falsePositiveWeight: 1, missed: 1, missedMajors: 0 })
    expect((result.score * 100).toFixed(1)).toBe('88.2')
  })

  it('gives 1 point for a catch with the wrong severity and counts a wrong family as a miss plus a false positive', () => {
    expect(scoreAgainstGold([found(0, 'minor', 'AAA-1')], [gold[0]])).toMatchObject({ credit: 1, seededWeight: 4, score: 0.25 })
    expect(scoreAgainstGold([found(0, 'major', 'ZZZ-1')], [gold[0]])).toMatchObject({ credit: 0, missedMajors: 1, falsePositiveWeight: 4, score: 0 })
  })

  it('takes the weight of a Major from the pack', () => {
    expect(scoreAgainstGold([found(0, 'major', 'AAA-1')], [gold[0], gold[3]], { major_weight: 3 })).toMatchObject({ credit: 3, seededWeight: 4 })
  })
})
