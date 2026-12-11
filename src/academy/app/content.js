import { marked } from 'marked'
import { parse as parseYaml } from 'yaml'

/* Academy content loader. The domain is data: tracks, courses and modules are
   markdown files in ../content/tracks (format in the content README). Adding a
   track is adding a folder; no component changes. */

const FILES = import.meta.glob('../content/tracks/**/*.md', { query: '?raw', import: 'default', eager: true })

const FRONTMATTER = /^---\n([\s\S]*?)\n---\n?/
const YAML_BLOCK = /```yaml\n([\s\S]*?)\n```/

function readFile(raw) {
  const text = raw.replace(/\r\n/g, '\n')
  const match = text.match(FRONTMATTER)
  if (!match) throw new Error('Content file without frontmatter')
  return { meta: parseYaml(match[1]), body: text.slice(match[0].length) }
}

/** Split a module body on its `## Lesson | Quiz | Practice` headings. */
function sections(body) {
  const out = {}
  const parts = body.split(/^## (Lesson|Quiz|Practice)\s*$/m)
  for (let index = 1; index < parts.length; index += 2) out[parts[index].toLowerCase()] = parts[index + 1].trim()
  return out
}

function yamlBlock(text, key) {
  const match = text?.match(YAML_BLOCK)
  return match ? parseYaml(match[1])[key] : null
}

function normalizeQuestion(question) {
  const type = question.type || 'single'
  if (type === 'true_false') {
    return { ...question, type, options: { true: 'True', false: 'False' }, answer: [String(question.answer)] }
  }
  return { ...question, type, answer: [].concat(question.answer).map(String) }
}

function toModule({ meta, body }) {
  const part = sections(body)
  const quiz = yamlBlock(part.quiz, 'quiz')
  return {
    id: meta.id,
    courseId: meta.course,
    order: meta.order,
    title: meta.title,
    durationMin: meta.duration_min,
    objectives: meta.objectives || [],
    taxonomyCodes: meta.taxonomy_codes || [],
    lessonHtml: marked.parse(part.lesson || ''),
    quiz: quiz ? { passMark: quiz.pass_mark ?? 0.8, questions: quiz.questions.map(normalizeQuestion) } : null,
    practice: yamlBlock(part.practice, 'practice'),
  }
}

function build() {
  const parsed = Object.values(FILES).map(readFile)
  const byType = (type) => parsed.filter((file) => file.meta.type === type)
  const modules = byType('module').map(toModule)

  const courses = byType('course').map(({ meta, body }) => ({
    id: meta.id,
    trackId: meta.track,
    order: meta.order,
    title: meta.title,
    durationHours: meta.duration_hours,
    prerequisites: meta.prerequisites || [],
    summary: body.replace(/^#.*$/m, '').trim().split('\n\n')[0],
    modules: meta.modules.map((id) => {
      const module = modules.find((item) => item.id === id)
      if (!module) throw new Error(`Course ${meta.id} lists a missing module: ${id}`)
      return module
    }),
  }))

  const tracks = byType('track')
    .map(({ meta }) => ({
      id: meta.id,
      code: meta.id.toUpperCase(),
      order: meta.order,
      title: meta.title,
      summary: meta.summary,
      certificate: Boolean(meta.certificate),
      courses: courses.filter((course) => course.trackId === meta.id).sort((a, b) => a.order - b.order),
    }))
    .sort((a, b) => a.order - b.order)

  return { tracks, courses: tracks.flatMap((track) => track.courses) }
}

const built = build()

export const TRACKS = built.tracks
export const COURSES = built.courses

export function courseById(id) {
  return COURSES.find((course) => course.id === id) || null
}

export function trackById(id) {
  return TRACKS.find((track) => track.id === id) || null
}

/** Score one quiz attempt. `answers`: { [questionId]: string[] }. */
export function scoreQuiz(quiz, answers) {
  const results = quiz.questions.map((question) => {
    const given = [...(answers[question.id] || [])].sort()
    const expected = [...question.answer].sort()
    return { id: question.id, correct: given.length === expected.length && given.every((value, index) => value === expected[index]) }
  })
  const score = results.filter((result) => result.correct).length / quiz.questions.length
  return { results, score, passed: score >= quiz.passMark }
}
