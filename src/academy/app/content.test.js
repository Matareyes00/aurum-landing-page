import { describe, expect, it } from 'vitest'
import { COURSES, PACKS, TRACKS, courseById, packById, packDelta, scoreQuiz } from './content'

const quizzes = () => [
  ...COURSES.flatMap((course) => course.modules).map((module) => [module.id, module.quiz]),
  ...PACKS.map((pack) => [pack.id, pack.quiz]),
]

describe('academy content', () => {
  it('loads tracks in order, each with a layer, courses and modules', () => {
    expect(TRACKS.map((track) => track.id)).toEqual(['s0'])
    for (const track of TRACKS) {
      expect(['common', 'domain']).toContain(track.layer)
      expect(track.courses.length, track.id).toBeGreaterThan(0)
      for (const course of track.courses) expect(course.modules.length, course.id).toBeGreaterThan(0)
    }
    expect(courseById('s0-c01').modules.map((module) => module.id)).toEqual(['s0-m01', 's0-m02'])
    expect(courseById('s0-c01').modules[1].practice.task_type).toBe('segment_qc')
  })

  it('gives every quiz answers that exist among the options', () => {
    for (const [id, quiz] of quizzes()) {
      expect(quiz.questions.length, id).toBeGreaterThan(0)
      for (const question of quiz.questions) {
        expect(question.answer.length, question.id).toBeGreaterThan(0)
        for (const answer of question.answer) expect(Object.keys(question.options), question.id).toContain(answer)
      }
    }
  })

  it('loads a Project Pack from its folder: rules, delta, cards and a quiz tied to rules', () => {
    const pack = packById('sample-labels-v1')
    expect(pack).toMatchObject({ layer: 'project', domain: 'sample', guidelineVersion: '1.0' })
    expect(pack.severityParams.major_weight).toBe(4)
    expect(packDelta(pack).map((rule) => [rule.id, rule.vsBase])).toEqual([
      ['SP-R01', 'changed'], ['SP-R02', 'changed'], ['SP-R03', 'new'], ['SP-R05', 'removed'],
    ])
    expect(packDelta(pack)[0].baseStatement).toMatch(/seconds/)
    expect(pack.cards.map((card) => card.ruleId)).toEqual(['SP-R01', 'SP-R02', 'SP-R03'])
    const ruleIds = pack.rules.map((rule) => rule.id)
    for (const question of pack.quiz.questions) expect(ruleIds, question.id).toContain(question.rule)
  })

  it('never ships answer keys or gold in what the browser receives', () => {
    const text = JSON.stringify({ TRACKS, PACKS })
    for (const key of ['gold_annotation', 'seed_log', 'answer_key', 'decoys', 'seeded_errors', 'expected_verdict', 'expected_load']) {
      expect(text.includes(key), key).toBe(false)
    }
  })

  it('scores single, multi and true/false questions and reports the rules missed', () => {
    const quiz = courseById('s0-c01').modules[0].quiz
    const right = Object.fromEntries(quiz.questions.map((question) => [question.id, question.answer]))
    expect(scoreQuiz(quiz, right)).toMatchObject({ score: 1, passed: true, missedRules: [] })
    const multi = quiz.questions.find((question) => question.type === 'multi')
    const partial = { ...right, [multi.id]: [multi.answer[0]] }
    expect(scoreQuiz(quiz, partial).results.find((result) => result.id === multi.id).correct).toBe(false)
    expect(scoreQuiz(quiz, {})).toMatchObject({ score: 0, passed: false })

    const packQuiz = packById('sample-labels-v1').quiz
    const packRight = Object.fromEntries(packQuiz.questions.map((question) => [question.id, question.answer]))
    const wrongOnR03 = { ...packRight, 'sp-q03': ['true'], 'sp-q04': ['b'] }
    expect(scoreQuiz(packQuiz, wrongOnR03)).toMatchObject({ passed: false, missedRules: ['SP-R03'] })
  })
})
