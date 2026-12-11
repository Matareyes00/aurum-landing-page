import content from 'virtual:academy-content'

/* Academy content. The domain is data: tracks (common layer and domain packs)
   and Project Packs are folders under ../content, compiled to JSON at build
   time by build/academy-content.js. Adding one is adding a folder. */

export const TRACKS = content.tracks
export const COURSES = TRACKS.flatMap((track) => track.courses)
export const PACKS = content.packs

export const LAYERS = ['common', 'domain', 'project']

export function courseById(id) {
  return COURSES.find((course) => course.id === id) || null
}

export function trackById(id) {
  return TRACKS.find((track) => track.id === id) || null
}

export function packById(id) {
  return PACKS.find((pack) => pack.id === id) || null
}

/** Rules a pack teaches: what changed against the base guideline, in file order. */
export function packDelta(pack) {
  return pack.rules.filter((rule) => rule.vsBase !== 'same')
}

/** Score one quiz attempt. `answers`: { [questionId]: string[] }. `missedRules` lists the rules behind wrong answers. */
export function scoreQuiz(quiz, answers) {
  const results = quiz.questions.map((question) => {
    const given = [...(answers[question.id] || [])].sort()
    const expected = [...question.answer].sort()
    return {
      id: question.id,
      rule: question.rule,
      correct: given.length === expected.length && given.every((value, index) => value === expected[index]),
    }
  })
  const score = results.filter((result) => result.correct).length / quiz.questions.length
  const missedRules = [...new Set(results.filter((result) => !result.correct && result.rule).map((result) => result.rule))]
  return { results, score, passed: score >= quiz.passMark, missedRules }
}
