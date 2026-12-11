import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { marked } from 'marked'
import { parse as parseYaml } from 'yaml'

/**
 * Academy content, compiled at build time.
 *
 * Reads the markdown and YAML under `src/academy/content` and serves it as the
 * module `virtual:academy-content`. The browser gets plain JSON with the
 * lessons already rendered, so it does not download a markdown or YAML parser.
 *
 * Answer keys never leave this step: every key in HIDDEN_KEYS is dropped, and a
 * pack's `gold/` folder is never read.
 */

const VIRTUAL_ID = 'virtual:academy-content'
const RESOLVED_ID = '\0' + VIRTUAL_ID

const HIDDEN_KEYS = /^(gold_annotation|seed_log|answer_key|decoys|seeded_errors|clip_needed|flag_report|expected_.*)$/

const FRONTMATTER = /^---\n([\s\S]*?)\n---\n?/
const YAML_BLOCK = /```yaml\n([\s\S]*?)\n```/

/** Remove answer keys from any depth of a parsed YAML value. */
export function stripHidden(value) {
  if (Array.isArray(value)) return value.map(stripHidden)
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).filter(([key]) => !HIDDEN_KEYS.test(key)).map(([key, item]) => [key, stripHidden(item)]),
    )
  }
  return value
}

function walk(dir, files = []) {
  if (!existsSync(dir)) return files
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path, files)
    else files.push(path)
  }
  return files
}

const read = (path) => readFileSync(path, 'utf8').replace(/\r\n/g, '\n')

function readMarkdown(path) {
  const text = read(path)
  const match = text.match(FRONTMATTER)
  if (!match) throw new Error(`Content file without frontmatter: ${path}`)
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

function toQuestion(question) {
  const type = question.type || 'single'
  const base = { ...question, type, rule: question.rule || null }
  if (type === 'true_false') return { ...base, options: { true: 'True', false: 'False' }, answer: [String(question.answer)] }
  return { ...base, answer: [].concat(question.answer).map(String) }
}

function toQuiz(quiz) {
  return quiz ? { passMark: quiz.pass_mark ?? 0.8, questions: quiz.questions.map(toQuestion) } : null
}

function toModule({ meta, body }) {
  const part = sections(body)
  return {
    id: meta.id,
    courseId: meta.course,
    order: meta.order,
    title: meta.title,
    durationMin: meta.duration_min,
    objectives: meta.objectives || [],
    lessonHtml: marked.parse(part.lesson || ''),
    quiz: toQuiz(yamlBlock(part.quiz, 'quiz')),
    practice: stripHidden(yamlBlock(part.practice, 'practice')),
  }
}

function buildTracks(root) {
  const parsed = walk(join(root, 'tracks')).filter((path) => path.endsWith('.md')).map(readMarkdown)
  const byType = (type) => parsed.filter((file) => file.meta.type === type)
  const modules = byType('module').map(toModule)

  const courses = byType('course').map(({ meta, body }) => ({
    id: meta.id,
    trackId: meta.track,
    order: meta.order,
    title: meta.title,
    durationHours: meta.duration_hours,
    summary: body.replace(/^#.*$/m, '').trim().split('\n\n')[0],
    modules: meta.modules.map((id) => {
      const module = modules.find((item) => item.id === id)
      if (!module) throw new Error(`Course ${meta.id} lists a missing module: ${id}`)
      return module
    }),
  }))

  return byType('track')
    .map(({ meta }) => ({
      id: meta.id,
      code: meta.id.toUpperCase(),
      layer: meta.layer === 'domain' ? 'domain' : 'common',
      domain: meta.domain || null,
      order: meta.order,
      title: meta.title,
      summary: meta.summary,
      certificate: Boolean(meta.certificate),
      courses: courses.filter((course) => course.trackId === meta.id).sort((a, b) => a.order - b.order),
    }))
    .sort((a, b) => a.order - b.order)
}

function toRule(rule) {
  return {
    id: rule.id,
    area: rule.area || '',
    statement: rule.statement,
    vsBase: rule.vs_base || 'same',
    baseRule: rule.base_rule || null,
    baseStatement: rule.base_statement || null,
    taxonomyCode: rule.taxonomy_code || null,
    severity: rule.severity || null,
    source: rule.source || null,
  }
}

/** One Project Pack = one folder: pack.yaml, rules.yaml, quiz.yaml and cards/*.md. `gold/` is never read. */
function buildPack(dir) {
  const yaml = (name) => (existsSync(join(dir, name)) ? stripHidden(parseYaml(read(join(dir, name)))) : {})
  const pack = yaml('pack.yaml')
  if (!pack.pack_id) throw new Error(`pack.yaml without pack_id: ${dir}`)
  const rules = (yaml('rules.yaml').rules || []).map(toRule)
  const cards = walk(join(dir, 'cards'))
    .filter((path) => path.endsWith('.md'))
    .map(readMarkdown)
    .map(({ meta, body }) => {
      if (!rules.some((rule) => rule.id === meta.rule)) throw new Error(`Card for an unknown rule ${meta.rule} in ${pack.pack_id}`)
      return { ruleId: meta.rule, order: meta.order ?? 0, html: marked.parse(body) }
    })
    .sort((a, b) => a.order - b.order)
  const quiz = toQuiz(yaml('quiz.yaml').quiz)
  for (const question of quiz?.questions || []) {
    if (question.rule && !rules.some((rule) => rule.id === question.rule)) {
      throw new Error(`Question ${question.id} points to an unknown rule ${question.rule}`)
    }
  }
  const qualification = pack.qualification || {}
  return {
    id: pack.pack_id,
    layer: 'project',
    title: pack.title || pack.pack_id,
    summary: pack.summary || '',
    domain: pack.domain || null,
    taskTypes: pack.task_types || [],
    baseGuideline: pack.base_guideline || null,
    guidelineVersion: String(pack.guideline_version ?? ''),
    status: pack.status || 'draft',
    severityParams: pack.severity_params || null,
    qualification: { items: qualification.items ?? null, timeBoxMin: qualification.time_box_min ?? null },
    rules,
    cards,
    quiz,
  }
}

export function buildAcademyContent(root) {
  const packsDir = join(root, 'packs')
  const packs = existsSync(packsDir)
    ? readdirSync(packsDir).filter((name) => existsSync(join(packsDir, name, 'pack.yaml'))).map((name) => buildPack(join(packsDir, name)))
    : []
  return { tracks: buildTracks(root), packs }
}

export default function academyContent({ root }) {
  return {
    name: 'aurum-academy-content',
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : null
    },
    load(id) {
      if (id !== RESOLVED_ID) return null
      for (const file of walk(root)) {
        if (!relative(root, file).split(/[\\/]/).includes('gold')) this.addWatchFile(file)
      }
      return `export default ${JSON.stringify(buildAcademyContent(root))}`
    },
  }
}
