import { beforeEach, describe, expect, it } from 'vitest'
import { createEmptyResult, createEvaluation, exportEvaluation, summaryRows, validateEvaluation } from './evaluations'
import { annotationPixels } from './components/workflows/IssueDialog'
import { createOutputControls, updateMarkRange } from './components/workflows/VideoWorkbench'
import { createSeedDb } from './storage'
import { firstPendingStage, STAGES, stageProgress, stageStates } from './stages'
import { getTasksForUser } from './tasks'
import { packGates, recordPackQuizAttempt, setPackProgress } from './data'
import { transact } from './store'
import { CODEX_SEED, SEVERITIES, WORKFLOW_IDS, WORKFLOWS, issueLoad, suggestedVerdict, workflowById } from './workflows'
import { ENUM_LABELS, SUMMARY_LABELS, VALIDATION, WORKSPACE } from './copy/workflows'

const issue = (severity, id = severity) => ({ id, severity })

function seedTask(workflowId) {
  return createSeedDb().tasks.find((task) => task.workflowId === workflowId)
}

describe('workflow domain', () => {
  beforeEach(() => transact(createSeedDb()))

  it('registers exactly three task types, each with a seed task and an empty result', () => {
    const db = createSeedDb()
    expect(WORKFLOW_IDS).toEqual(['segment_qc', 'caption_qc', 'pairwise_preference'])
    expect(WORKFLOWS.map((workflow) => workflow.id)).toEqual(WORKFLOW_IDS)
    for (const workflowId of WORKFLOW_IDS) {
      const task = db.tasks.find((item) => item.workflowId === workflowId)
      expect(task).toBeTruthy()
      // Nada precargado: todos los campos arrancan vacíos.
      for (const value of Object.values(createEmptyResult(task))) {
        expect(value === '' || value === null).toBe(true)
      }
      expect(workflowById(workflowId).tagline).toBeTypeOf('string')
      expect(WORKSPACE.subject[workflowId]).toBeTypeOf('string')
    }
  })

  it('ships a small sample Codex, Major or Minor only', () => {
    expect(CODEX_SEED.length).toBeGreaterThan(0)
    expect(new Set(CODEX_SEED.map((tag) => tag.id)).size).toBe(CODEX_SEED.length)
    for (const tag of CODEX_SEED) {
      expect(tag.id).toMatch(/^SMP-[A-Z]{3,4}$/)
      expect(SEVERITIES).toContain(tag.defaultSeverity)
      expect(tag.label.startsWith(tag.id)).toBe(true)
      for (const field of ['definition', 'useWhen', 'doNotUseWhen']) expect(tag[field].length).toBeGreaterThan(10)
    }
  })

  it('computes Load = 4 × Major + 1 × Minor and the clip verdict', () => {
    expect(issueLoad([])).toEqual({ major: 0, minor: 0, weight: 4, load: 0 })
    expect(issueLoad([issue('major'), issue('minor'), issue('minor')])).toEqual({ major: 1, minor: 2, weight: 4, load: 6 })

    const verdict = (major, minor) => suggestedVerdict(issueLoad([...Array(major).fill(issue('major')), ...Array(minor).fill(issue('minor'))]))
    expect(verdict(0, 0)).toBe('ship')
    expect(verdict(0, 1)).toBe('ship')
    expect(verdict(0, 2)).toBe('ship_with_notes')
    expect(verdict(0, 3)).toBe('ship_with_notes')
    expect(verdict(1, 0)).toBe('fix')
    expect(verdict(1, 3)).toBe('fix')
    expect(verdict(2, 0)).toBe('re_review')
    expect(verdict(0, 12)).toBe('re_review')

    const pack = { major_weight: 3, verdict_bands: { ok: [0, 2], redo: [3, null] } }
    expect(issueLoad([issue('major'), issue('minor')], pack).load).toBe(4)
    expect(suggestedVerdict({ load: 2 }, pack)).toBe('ok')
    expect(suggestedVerdict({ load: 9 }, pack)).toBe('redo')
  })

  it('keeps video controls and temporal marks independent per output', () => {
    const controls = createOutputControls([{ durationSec: 10 }, { durationSec: 20 }])
    const markedIn = updateMarkRange({ ...controls[0], outSec: 2 }, 'in', 3)
    const markedOut = updateMarkRange(markedIn, 'out', 2)

    expect(controls).toHaveLength(2)
    expect(controls[0]).not.toBe(controls[1])
    expect(markedIn.inSec).toBe(3)
    expect(markedIn.outSec).toBeNull()
    expect(markedOut.outSec).toBe(3)
    expect(controls[1]).toMatchObject({ inSec: null, outSec: null, zoom: 1, rate: 1 })
  })

  it('only exposes assigned and enabled tasks to an evaluator', () => {
    // One seed task belongs to a pack: it opens when the quiz of that pack is passed.
    expect(getTasksForUser('u_ana', 'student')).toHaveLength(4)
    recordPackQuizAttempt('u_ana', 'sample-labels-v1', { score: 1, passed: true })
    expect(getTasksForUser('u_ana', 'student')).toHaveLength(5)
    expect(packGates('u_ana', 'sample-labels-v1')).toEqual({ quizPassed: true, practice: true, qualification: false })
    setPackProgress('u_ana', 'sample-labels-v1', { calibrationDone: true })
    expect(packGates('u_ana', 'sample-labels-v1').qualification).toBe(true)
    expect(getTasksForUser('u_leo', 'expert')).toHaveLength(0)
    expect(getTasksForUser('u_admin', 'admin')).toHaveLength(5)
  })

  it('exports every task type without frame captures', () => {
    const db = createSeedDb()
    for (const task of db.tasks) {
      const evaluation = createEvaluation(task, 'u_ana')
      evaluation.issues = [{
        id: 'issue-1',
        outputId: task.outputs[0].id,
        tagId: 'SMP-WRNG',
        tagLabel: 'SMP-WRNG · Wrong label',
        severity: 'major',
        frameDataUrl: 'data:image/jpeg;base64,never-export-this',
        spatialAnnotation: { x: 0.1, y: 0.2, width: 0.3, height: 0.4, sourceWidth: 1000, sourceHeight: 500 },
      }]
      const exported = exportEvaluation(task, evaluation)
      expect(JSON.stringify(exported)).not.toContain('frameDataUrl')
      expect(exported.issues[0].spatialAnnotation.pixels).toEqual({ x: 100, y: 100, width: 300, height: 200 })
    }
  })

  it('converts normalized bbox coordinates to source pixels', () => {
    expect(annotationPixels({ x: 0.25, y: 0.1, width: 0.5, height: 0.4, sourceWidth: 1920, sourceHeight: 1080 })).toEqual({
      x: 480,
      y: 108,
      width: 960,
      height: 432,
    })
  })

  it('rejects an empty submit for every task type, with a message for each code', () => {
    const db = createSeedDb()
    for (const task of db.tasks) {
      const errors = validateEvaluation(task, createEvaluation(task, 'u_ana'))
      expect(errors.length, task.id).toBeGreaterThan(0)
      for (const code of errors) expect(VALIDATION[code], `missing ${code}`).toBeTypeOf('string')
    }
  })

  it('accepts a segment QC verdict that matches the Load and asks for a note when it does not', () => {
    const task = seedTask('segment_qc')
    const evaluation = createEvaluation(task, 'u_ana')
    evaluation.issues = [issue('major'), issue('minor')]

    evaluation.result.verdict = 'fix'
    expect(validateEvaluation(task, evaluation)).toEqual([])

    evaluation.result.verdict = 're_review'
    expect(validateEvaluation(task, evaluation)).toEqual(['verdict_note_required'])
    expect(VALIDATION.verdict_note_required).toBeTypeOf('string')

    evaluation.result.note = 'Reject trigger: the clip shows a different task.'
    expect(validateEvaluation(task, evaluation)).toEqual([])
  })

  it('requires a corrected caption unless the caption is accurate', () => {
    const task = seedTask('caption_qc')
    const evaluation = createEvaluation(task, 'u_ana')

    evaluation.result.verdict = 'accurate'
    expect(validateEvaluation(task, evaluation)).toEqual([])

    evaluation.result.verdict = 'rewrite'
    expect(validateEvaluation(task, evaluation)).toEqual(['corrected_caption_required'])

    evaluation.result.correctedCaption = 'The person places two cans on the top shelf with the right hand.'
    expect(validateEvaluation(task, evaluation)).toEqual([])
  })

  it('requires a verdict, a reason and a justification in a pairwise preference', () => {
    const task = seedTask('pairwise_preference')
    const evaluation = createEvaluation(task, 'u_ana')
    expect(validateEvaluation(task, evaluation)).toEqual(['verdict_required', 'primary_reason_required', 'justification_required'])

    evaluation.result = { verdict: 'B', preferredOutputId: 'B', primaryReason: 'Better prompt adherence', justification: 'B shows the right hand on the kettle for the whole clip.' }
    expect(validateEvaluation(task, evaluation)).toEqual([])
    expect(summaryRows(task, evaluation).find((row) => row.key === 'preferred').value).toBe('Output B')
  })

  it('marks decision and review as pending until the evaluation is complete', () => {
    const task = seedTask('caption_qc')
    const evaluation = createEvaluation(task, 'u_ana')

    const empty = stageStates(task, evaluation, { inspected: false })
    expect(empty.context).toBe('done')
    expect(empty.inspection).toBe('todo')
    expect(empty.annotation).toBe('optional')
    expect(empty.decision).toBe('todo')
    expect(empty.review).toBe('todo')
    expect(firstPendingStage(empty)).toBe('inspection')
    // La anotacion nunca bloquea: quedan cuatro etapas obligatorias.
    expect(stageProgress(empty)).toEqual({ done: 1, total: 4 })

    evaluation.result.verdict = 'accurate'
    const ready = stageStates(task, evaluation, { inspected: true })
    expect(ready.decision).toBe('done')
    expect(firstPendingStage(ready)).toBe('review')
    expect(stageProgress(ready)).toEqual({ done: 3, total: 4 })

    const sent = stageStates(task, { ...evaluation, status: 'submitted' }, { inspected: false })
    expect(sent.review).toBe('done')
    expect(stageProgress(sent)).toEqual({ done: 4, total: 4 })
  })

  it('builds a labelled summary for every task type, with Load and Major/Minor counts', () => {
    const db = createSeedDb()
    for (const task of db.tasks) {
      const evaluation = createEvaluation(task, 'u_ana')
      evaluation.issues = [issue('major'), issue('minor', 'm1'), issue('minor', 'm2')]
      evaluation.result.verdict = task.workflowId === 'segment_qc' ? 'fix' : task.workflowId === 'caption_qc' ? 'rewrite' : 'tie'
      const rows = summaryRows(task, evaluation)
      const value = (key) => rows.find((row) => row.key === key)?.value
      expect(value('issueCount')).toBe(3)
      expect(value('majorIssues')).toBe(1)
      expect(value('minorIssues')).toBe(2)
      for (const row of rows) {
        expect(SUMMARY_LABELS[row.key], `missing ${row.key}`).toBeTypeOf('string')
        if (row.enumValue) expect(ENUM_LABELS[row.enumValue], `missing ${row.enumValue}`).toBeTypeOf('string')
      }
      if (task.workflowId === 'segment_qc') {
        expect(value('load')).toBe(6)
        expect(rows.find((row) => row.key === 'suggestedVerdict').enumValue).toBe('fix')
      }
    }
  })

  it('keeps the five stages in the documented order', () => {
    expect(STAGES).toEqual(['context', 'inspection', 'annotation', 'decision', 'review'])
  })
})
