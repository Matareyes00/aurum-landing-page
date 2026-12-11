// @vitest-environment node
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { buildAcademyContent, stripHidden } from './academy-content.js'

describe('academy content build', () => {
  it('drops answer keys at any depth', () => {
    const clean = stripHidden({
      id: 'p1',
      gold_annotation: [1],
      items: [{ item_id: 'a', seed_log: ['x'], expected_verdict: 'fix', media: 'clip.mp4' }],
      nested: { answer_key: 'b', keep: true },
    })
    expect(clean).toEqual({ id: 'p1', items: [{ item_id: 'a', media: 'clip.mp4' }], nested: { keep: true } })
  })

  it('adds a pack from a folder and never reads its gold folder', () => {
    const root = mkdtempSync(join(tmpdir(), 'academy-'))
    const pack = join(root, 'packs', 'demo-v1')
    mkdirSync(join(pack, 'gold'), { recursive: true })
    mkdirSync(join(pack, 'cards'))
    writeFileSync(join(pack, 'pack.yaml'), 'pack_id: demo-v1\ndomain: demo\nguideline_version: 2\nseed_log: [secret]\n')
    writeFileSync(join(pack, 'rules.yaml'), 'rules:\n  - id: D-R01\n    statement: "A rule."\n    vs_base: new\n')
    writeFileSync(join(pack, 'quiz.yaml'), 'quiz:\n  questions:\n    - id: q1\n      rule: D-R01\n      type: true_false\n      prompt: "True?"\n      answer: true\n')
    writeFileSync(join(pack, 'cards', 'r01.md'), '---\nrule: D-R01\n---\n\n### D-R01\n\nText.\n')
    writeFileSync(join(pack, 'gold', 'seed.yaml'), 'seed_log: [GOLD-SECRET]\n')

    const built = buildAcademyContent(root)
    expect(built.tracks).toEqual([])
    expect(built.packs).toHaveLength(1)
    expect(built.packs[0]).toMatchObject({ id: 'demo-v1', guidelineVersion: '2', status: 'draft' })
    expect(built.packs[0].quiz.questions[0]).toMatchObject({ rule: 'D-R01', answer: ['true'] })
    expect(JSON.stringify(built)).not.toMatch(/secret/i)
  })
})
