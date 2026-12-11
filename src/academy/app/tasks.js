import { getDb, transact } from './store'
import { WORKFLOW_IDS } from './workflows'
import { packById } from './content'
import { packGates } from './data'

export const TASK_STATUSES = ['draft', 'assigned', 'in_progress', 'submitted', 'archived']

export function createId(prefix) {
  const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  return `${prefix}-${id}`
}

export function getTask(taskId) {
  return getDb().tasks.find((task) => task.id === taskId) || null
}

/** Severity weight and verdict bands of a task: its own, or the ones of its pack. */
export function severityParamsFor(task) {
  return task.severityParams || packById(task.packId)?.severityParams || null
}

/** A task of a pack opens when the reviewer has passed the quiz of that pack. */
export function taskUnlocked(task, userId) {
  return !task.packId || !packById(task.packId) || packGates(userId, task.packId).practice
}

export function getTasksForUser(userId, role = 'student') {
  const db = getDb()
  if (role === 'admin') return db.tasks.filter((task) => task.status !== 'archived')
  const enabled = new Set(db.workflowAssignments[userId] || [])
  return db.tasks.filter((task) =>
    task.status !== 'draft' &&
    task.status !== 'archived' &&
    enabled.has(task.workflowId) &&
    task.assignedUserIds?.includes(userId) &&
    taskUnlocked(task, userId),
  )
}

function sanitizeOutput(output, index) {
  const src = String(output.src || '')
  return {
    id: String(output.id || String.fromCharCode(65 + index)),
    label: String(output.label || `Output ${index + 1}`),
    src: src.startsWith('data:') || src.startsWith('blob:') ? '' : src,
    proxySrc: /^https?:|^\//.test(String(output.proxySrc || '')) ? String(output.proxySrc) : '',
    filename: String(output.filename || ''),
    mime: String(output.mime || 'video/mp4'),
    fps: Math.max(1, Number(output.fps) || 24),
    width: Math.max(1, Number(output.width) || 1920),
    height: Math.max(1, Number(output.height) || 1080),
    durationSec: Math.max(0, Number(output.durationSec) || 0),
  }
}

export function createTask(workflowId = WORKFLOW_IDS[0]) {
  const now = new Date().toISOString()
  const task = {
    id: createId('task'),
    workflowId,
    title: 'New task',
    status: 'draft',
    prompt: '',
    objective: '',
    priority: '',
    outputs: [],
    assignedUserIds: [],
    createdAt: now,
    updatedAt: now,
  }
  transact((db) => ({ ...db, tasks: [...db.tasks, task] }))
  return task
}

export function updateTask(taskId, patch) {
  transact((db) => ({
    ...db,
    tasks: db.tasks.map((task) => task.id === taskId ? {
      ...task,
      ...patch,
      id: task.id,
      outputs: patch.outputs ? patch.outputs.map(sanitizeOutput) : task.outputs,
      updatedAt: new Date().toISOString(),
    } : task),
  }))
}

export function setWorkflowAssignment(userId, workflowId, assigned) {
  transact((db) => {
    const workflows = new Set(db.workflowAssignments[userId] || [])
    if (assigned) workflows.add(workflowId)
    else workflows.delete(workflowId)
    return {
      ...db,
      workflowAssignments: { ...db.workflowAssignments, [userId]: [...workflows] },
    }
  })
}

export function updateWorkflowConfig(workflowId, patch) {
  transact((db) => ({
    ...db,
    workflowConfigs: {
      ...db.workflowConfigs,
      [workflowId]: {
        ...db.workflowConfigs[workflowId],
        ...patch,
        workflowId,
        updatedAt: new Date().toISOString(),
      },
    },
  }))
}

export function updateCodexTag(tagId, patch) {
  transact((db) => ({
    ...db,
    codex: {
      ...db.codex,
      updatedAt: new Date().toISOString(),
      tags: db.codex.tags.map((tag) => tag.id === tagId ? { ...tag, ...patch, id: tag.id } : tag),
    },
  }))
}

export function addCodexTag(tag) {
  transact((db) => ({
    ...db,
    codex: {
      ...db.codex,
      updatedAt: new Date().toISOString(),
      tags: [...db.codex.tags, { ...tag, id: tag.id || createId('tag') }],
    },
  }))
}

export function removeCodexTag(tagId) {
  transact((db) => ({
    ...db,
    codex: { ...db.codex, tags: db.codex.tags.filter((tag) => tag.id !== tagId) },
  }))
}
