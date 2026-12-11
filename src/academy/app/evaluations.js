import { getDb, transact } from './store'
import { getTasksForUser, severityParamsFor } from './tasks'
import { issueLoad, suggestedVerdict } from './workflows'

// Cadena vacía = sin responder. Nada se precarga: una respuesta puesta por
// defecto sesga el dataset.
export function createEmptyResult(task) {
  switch (task.workflowId) {
    case 'segment_qc':
      return { verdict: '', note: '' }
    case 'caption_qc':
      return { verdict: '', correctedCaption: '', note: '' }
    case 'pairwise_preference':
      return { verdict: '', preferredOutputId: null, primaryReason: '', justification: '' }
    default:
      return {}
  }
}

export function getEvaluation(taskId, userId) {
  return getDb().evaluations?.[taskId]?.[userId] || null
}

/** Próxima tarea sin enviar del evaluador, para encadenar después del envío. */
export function nextTaskForUser(userId, role, currentTaskId) {
  return getTasksForUser(userId, role).find((task) =>
    task.id !== currentTaskId && getEvaluation(task.id, userId)?.status !== 'submitted',
  ) || null
}

export function createEvaluation(task, userId) {
  const now = new Date().toISOString()
  return {
    taskId: task.id,
    workflowId: task.workflowId,
    evaluatorId: userId,
    status: 'draft',
    issues: [],
    result: createEmptyResult(task),
    notes: '',
    reviewStatus: null,
    reviewNote: '',
    timing: { activeMs: 0, startedAt: null },
    createdAt: now,
    updatedAt: now,
  }
}

export function saveEvaluation(evaluation, submit = false) {
  const now = new Date().toISOString()
  const clean = {
    ...evaluation,
    status: submit ? 'submitted' : 'draft',
    updatedAt: now,
    submittedAt: submit ? now : evaluation.submittedAt,
    issues: (evaluation.issues || []).map(({ frameDataUrl, ...issue }) => issue),
  }
  transact((db) => ({
    ...db,
    evaluations: {
      ...db.evaluations,
      [clean.taskId]: {
        ...(db.evaluations[clean.taskId] || {}),
        [clean.evaluatorId]: clean,
      },
    },
  }))
  return clean
}

/** Un valor sin responder es `null`, `undefined` o cadena vacía. El 0 vale. */
function answered(value) {
  return value !== null && value !== undefined && value !== ''
}

/**
 * Devuelve códigos de error, no texto: el texto vive en
 * `copy/workflows.js → VALIDATION` y los tests no dependen de la redacción.
 */
export function validateEvaluation(task, evaluation) {
  const errors = []
  const result = evaluation.result || {}
  switch (task.workflowId) {
    case 'segment_qc':
      if (!answered(result.verdict)) {
        errors.push('verdict_required')
      } else if (result.verdict !== suggestedVerdict(issueLoad(evaluation.issues, severityParamsFor(task)), severityParamsFor(task)) && !result.note?.trim()) {
        // Apartarse del veredicto que da el Load es válido (un disparador de
        // rechazo, por ejemplo), pero tiene que quedar escrito por qué.
        errors.push('verdict_note_required')
      }
      break
    case 'caption_qc':
      if (!answered(result.verdict)) {
        errors.push('verdict_required')
      } else if (result.verdict !== 'accurate' && !result.correctedCaption?.trim()) {
        errors.push('corrected_caption_required')
      }
      break
    case 'pairwise_preference':
      if (!answered(result.verdict)) errors.push('verdict_required')
      if (!answered(result.primaryReason)) errors.push('primary_reason_required')
      if (!result.justification?.trim()) errors.push('justification_required')
      break
  }
  return errors
}

/**
 * Resumen legible de una evaluación, para mostrar antes del JSON y en la
 * confirmación de envío. Devuelve filas `{ key, value }` o `{ key, enumValue }`:
 * el texto de la etiqueta y de los enums vive en `copy/workflows.js`.
 */
export function summaryRows(task, evaluation) {
  const result = evaluation.result || {}
  const issues = evaluation.issues || []
  const rows = []
  const push = (key, value) => { if (value !== null && value !== undefined && value !== '') rows.push({ key, value }) }
  const pushEnum = (key, enumValue) => { if (enumValue) rows.push({ key, enumValue }) }

  const load = issueLoad(issues, severityParamsFor(task))
  switch (task.workflowId) {
    case 'segment_qc':
      push('load', load.load)
      pushEnum('suggestedVerdict', suggestedVerdict(load, severityParamsFor(task)))
      pushEnum('verdict', result.verdict)
      push('verdictNote', result.note)
      break
    case 'caption_qc':
      pushEnum('verdict', result.verdict)
      push('correctedCaption', result.correctedCaption)
      push('verdictNote', result.note)
      break
    case 'pairwise_preference': {
      pushEnum('verdict', result.verdict)
      const preferred = task.outputs?.find((output) => output.id === result.preferredOutputId)
      push('preferred', preferred?.label)
      push('primaryReason', result.primaryReason)
      push('justification', result.justification)
      break
    }
  }

  rows.push({ key: 'issueCount', value: issues.length })
  if (load.major) rows.push({ key: 'majorIssues', value: load.major })
  if (load.minor) rows.push({ key: 'minorIssues', value: load.minor })
  push('notes', evaluation.notes)
  return rows
}

export function exportEvaluation(task, evaluation) {
  return {
    schemaVersion: 3,
    task: {
      id: task.id,
      workflowId: task.workflowId,
      prompt: task.prompt,
    },
    evaluatorId: evaluation.evaluatorId,
    result: evaluation.result,
    issues: (evaluation.issues || []).map(({ frameDataUrl, ...issue }) => {
      const spatial = issue.spatialAnnotation
      return {
        ...issue,
        spatialAnnotation: spatial ? {
          ...spatial,
          pixels: {
            x: Math.round(spatial.x * spatial.sourceWidth),
            y: Math.round(spatial.y * spatial.sourceHeight),
            width: Math.round(spatial.width * spatial.sourceWidth),
            height: Math.round(spatial.height * spatial.sourceHeight),
          },
        } : undefined,
      }
    }),
    // Active time on the item, for review and throughput figures.
    timing: {
      activeSeconds: Math.round((evaluation.timing?.activeMs || 0) / 1000),
      startedAt: evaluation.timing?.startedAt || null,
    },
    submittedAt: evaluation.submittedAt || null,
  }
}

export function reviewEvaluation(taskId, evaluatorId, reviewStatus, reviewNote = '') {
  const evaluation = getEvaluation(taskId, evaluatorId)
  if (!evaluation) return
  saveEvaluation({ ...evaluation, reviewStatus, reviewNote }, reviewStatus !== 'changes_requested')
}
