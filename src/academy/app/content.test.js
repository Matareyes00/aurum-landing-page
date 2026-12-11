import { describe, expect, it } from 'vitest'
import { COURSES, TRACKS, courseById, scoreQuiz } from './content'

describe('academy content', () => {
  it('loads tracks in order, each with courses and modules', () => {
    expect(TRACKS.map((track) => track.id)).toEqual(['s0'])
    for (const track of TRACKS) {
      expect(track.courses.length, track.id).toBeGreaterThan(0)
      for (const course of track.courses) expect(course.modules.length, course.id).toBeGreaterThan(0)
    }
    expect(courseById('s0-c01').modules.map((module) => module.id)).toEqual(['s0-m01', 's0-m02'])
    expect(courseById('s0-c01').modules[1].practice.task_type).toBe('segment_qc')
  })

  it('gives every module a lesson and a quiz whose answers exist among the options', () => {
    for (const module of COURSES.flatMap((course) => course.modules)) {
      expect(module.lessonHtml.length, module.id).toBeGreaterThan(50)
      expect(module.quiz.questions.length, module.id).toBeGreaterThan(0)
      for (const question of module.quiz.questions) {
        expect(question.answer.length, question.id).toBeGreaterThan(0)
        for (const answer of question.answer) expect(Object.keys(question.options), question.id).toContain(answer)
      }
    }
  })

  it('never ships answer keys or seeded errors in practice blocks', () => {
    const hidden = ['answer_key', 'decoys', 'seeded_errors', 'expected_verdict', 'expected_load', 'clip_needed', 'flag_report']
    for (const module of COURSES.flatMap((course) => course.modules)) {
      if (!module.practice) continue
      const text = JSON.stringify(module.practice)
      for (const key of hidden) expect(text.includes(key), `${module.id} exposes ${key}`).toBe(false)
    }
  })

  it('scores single, multi and true/false questions against the pass mark', () => {
    const quiz = courseById('s0-c01').modules[0].quiz
    const right = Object.fromEntries(quiz.questions.map((question) => [question.id, question.answer]))
    expect(scoreQuiz(quiz, right)).toMatchObject({ score: 1, passed: true })
    const multi = quiz.questions.find((question) => question.type === 'multi')
    const partial = { ...right, [multi.id]: [multi.answer[0]] }
    expect(scoreQuiz(quiz, partial).results.find((result) => result.id === multi.id).correct).toBe(false)
    expect(scoreQuiz(quiz, {})).toMatchObject({ score: 0, passed: false })
  })
})
