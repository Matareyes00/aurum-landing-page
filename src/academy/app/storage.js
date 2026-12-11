import { CODEX_SEED, CODEX_VERSION, WORKFLOW_IDS, createWorkflowConfigs } from './workflows'

// Demo sin usuarios reales: una sola clave, sin migraciones desde versiones viejas.
export const DB_KEY = 'aurum-academy-db:v3'

// Clips CC0 de MDN, usados como material de relleno hasta grabar los propios. El host viejo (`interactive-examples.mdn.mozilla.net`) está
// descontinuado; `mdn.github.io/shared-assets` responde con `Access-Control-Allow-Origin: *`,
// que es lo que necesita `crossOrigin="anonymous"` para capturar frames al canvas.
const CLIP_FLOWER = {
  src: 'https://mdn.github.io/shared-assets/videos/flower.mp4',
  filename: 'flower.mp4',
  width: 960,
  height: 540,
  durationSec: 30,
}
const CLIP_FRIDAY = {
  src: 'https://mdn.github.io/shared-assets/videos/friday.mp4',
  filename: 'friday.mp4',
  width: 640,
  height: 360,
  durationSec: 12,
}

// Las dimensiones y la duración reales las sobreescribe el reproductor al leer
// los metadatos; acá sólo sirven de fallback antes de que cargue el video.
function sampleOutput(id, label, clip = CLIP_FLOWER) {
  return {
    id,
    label,
    src: clip.src,
    filename: clip.filename,
    mime: 'video/mp4',
    fps: 24,
    width: clip.width,
    height: clip.height,
    durationSec: clip.durationSec,
  }
}

// Consigna por tarea. Los clips propios todavía no existen: el material es de
// relleno y cada objetivo lo dice. `prompt` es lo que se revisa: la anotación,
// el caption o el prompt del modelo, según el tipo de tarea.
const SEED_TASKS = [
  {
    id: 'task-pairwise_preference',
    workflowId: 'pairwise_preference',
    title: 'Kitchen · pour water · A/B',
    prompt: 'First-person view: a right hand lifts a kettle and pours water into a cup on a kitchen counter.',
    objective: 'Pick the output that follows the prompt better and back it with what you can see. Placeholder footage: the clips do not show the task yet.',
    priority: 'Prompt adherence first, then physical plausibility.',
    outputs: [sampleOutput('A', 'Output A', CLIP_FLOWER), sampleOutput('B', 'Output B', CLIP_FRIDAY)],
  },
  {
    id: 'task-segment_qc',
    workflowId: 'segment_qc',
    title: 'Kitchen · make tea · segment QC',
    prompt: 'S01 0.4–3.1 reach · kettle · right\nS02 3.1–6.8 pick up · kettle · left\nS03 6.8–12.2 pour · water → cup · right\nS04 12.2–15.0 put down · kettle · right',
    objective: 'Check every segment against the video: step, boundaries, hand, object. Log one issue per error with its code. Placeholder footage: practise the flow, not the content.',
    priority: 'Majors first, then Minors.',
    outputs: [sampleOutput('A', 'Clip', CLIP_FLOWER)],
  },
  {
    id: 'task-segment_qc-2',
    workflowId: 'segment_qc',
    packId: 'sample-labels-v1',
    title: 'Desk · plug in a charger · segment QC',
    prompt: 'S01 0.0–2.4 pick up · charger · right\nS02 2.4–5.0 plug in · cable → laptop · both\nS03 5.0–9.3 coil · cable · left',
    objective: 'Check every segment against the video and decide the clip verdict from the Load. Placeholder footage: practise the flow, not the content.',
    priority: 'Follow the tolerance in the guideline.',
    outputs: [sampleOutput('A', 'Clip', CLIP_FRIDAY)],
  },
  {
    id: 'task-caption_qc',
    workflowId: 'caption_qc',
    title: 'Shelf · stock items · caption QC',
    prompt: 'The person places two cans on the top shelf with the left hand.',
    objective: 'Read the caption with the video playing. Decide if it is accurate, and rewrite it if it is not. Placeholder footage: practise the flow, not the content.',
    priority: 'Read the caption with the video playing.',
    outputs: [sampleOutput('A', 'Clip', CLIP_FLOWER)],
  },
  {
    id: 'task-caption_qc-2',
    workflowId: 'caption_qc',
    title: 'Kitchen · wipe the counter · caption QC',
    prompt: 'The person wipes it.',
    objective: 'Check that the caption names the object and the tool the guideline asks for. Placeholder footage: practise the flow, not the content.',
    priority: 'Check what the guideline asks every caption to name.',
    outputs: [sampleOutput('A', 'Clip', CLIP_FRIDAY)],
  },
]

function seedTasks() {
  const now = new Date(0).toISOString()
  return SEED_TASKS.map((task, index) => ({
    ...task,
    status: index < 2 ? 'in_progress' : 'assigned',
    assignedUserIds: ['u_ana'],
    createdAt: now,
    updatedAt: now,
  }))
}

export function createSeedDb() {
  return {
    version: 3,
    users: [
      { id: 'u_admin', username: 'admin', password: 'admin', role: 'admin', name: 'Aurum Team', craft: 'Operations', email: 'hello@aurumvisual.com', bio: 'Curriculum and assessment at Aurum Academy.' },
      { id: 'u_ana', username: 'student', password: 'student', role: 'student', name: 'Ana Rios', craft: 'Video annotation', email: 'ana@example.com', bio: '' },
      { id: 'u_leo', username: 'leo', password: 'leo', role: 'expert', name: 'Leo Duarte', craft: 'Robotics data', email: 'leo@example.com', bio: '' },
    ],
    courseAssignments: { u_ana: ['s0-c01'], u_leo: ['s0-c01'] },
    packProgress: { u_ana: { 'sample-labels-v1': { invited: true } } },
    workflowAssignments: { u_ana: [...WORKFLOW_IDS], u_leo: ['segment_qc', 'pairwise_preference'] },
    progress: {},
    workflowConfigs: createWorkflowConfigs(),
    tasks: seedTasks(),
    evaluations: {},
    codex: { version: CODEX_VERSION, updatedAt: new Date(0).toISOString(), tags: CODEX_SEED },
  }
}

const USER_ROLES = new Set(['admin', 'student', 'expert'])
const USER_TEXT_FIELDS = ['password', 'name', 'craft', 'email', 'bio']

function isRecord(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value)
}

function normalizeUsers(value, fallback) {
  if (!Array.isArray(value)) return fallback
  return value
    .filter((user) => (
      isRecord(user)
      && typeof user.id === 'string'
      && typeof user.username === 'string'
      && USER_ROLES.has(user.role)
    ))
    .map((user) => {
      const normalized = { id: user.id, username: user.username, role: user.role }
      for (const field of USER_TEXT_FIELDS) {
        if (typeof user[field] === 'string') normalized[field] = user[field]
      }
      return normalized
    })
}

function normalizeAssignments(value, fallback) {
  if (!isRecord(value)) return fallback
  return Object.fromEntries(
    Object.entries(value)
      .filter(([userId, ids]) => typeof userId === 'string' && Array.isArray(ids))
      .map(([userId, ids]) => [userId, ids.filter((id) => typeof id === 'string')]),
  )
}

function normalizeWorkflowConfigs(value, fallback) {
  if (!isRecord(value)) return fallback
  return Object.fromEntries(WORKFLOW_IDS.map((workflowId) => {
    const base = fallback[workflowId]
    const config = value[workflowId]
    if (!isRecord(config)) return [workflowId, base]
    return [workflowId, {
      workflowId,
      enabled: typeof config.enabled === 'boolean' ? config.enabled : base.enabled,
      primaryReasons: Array.isArray(config.primaryReasons) ? config.primaryReasons.filter((item) => typeof item === 'string') : base.primaryReasons,
      codexCategories: Array.isArray(config.codexCategories) ? config.codexCategories.filter((item) => typeof item === 'string') : base.codexCategories,
      updatedAt: typeof config.updatedAt === 'string' ? config.updatedAt : base.updatedAt,
    }]
  }))
}

function normalizeTasks(value, fallback) {
  if (!Array.isArray(value)) return fallback
  return value.filter((task) => (
    isRecord(task)
    && typeof task.id === 'string'
    && WORKFLOW_IDS.includes(task.workflowId)
    && Array.isArray(task.outputs)
    && Array.isArray(task.assignedUserIds)
  ))
}

export function normalizeDb(candidate) {
  const seed = createSeedDb()
  if (!isRecord(candidate)) return seed
  return {
    version: 3,
    users: normalizeUsers(candidate.users, seed.users),
    courseAssignments: normalizeAssignments(candidate.courseAssignments, seed.courseAssignments),
    workflowAssignments: normalizeAssignments(candidate.workflowAssignments, seed.workflowAssignments),
    progress: isRecord(candidate.progress) ? candidate.progress : {},
    packProgress: isRecord(candidate.packProgress) ? candidate.packProgress : seed.packProgress,
    workflowConfigs: normalizeWorkflowConfigs(candidate.workflowConfigs, seed.workflowConfigs),
    tasks: normalizeTasks(candidate.tasks, seed.tasks),
    evaluations: isRecord(candidate.evaluations) ? candidate.evaluations : {},
    codex: isRecord(candidate.codex) && Array.isArray(candidate.codex.tags)
      ? { version: String(candidate.codex.version || CODEX_VERSION), updatedAt: String(candidate.codex.updatedAt || ''), tags: candidate.codex.tags.filter(isRecord) }
      : seed.codex,
  }
}

export function loadAcademyDb(storage = window.localStorage) {
  try {
    const raw = storage.getItem(DB_KEY)
    if (raw) return { db: normalizeDb(JSON.parse(raw)), error: null }
    const db = createSeedDb()
    storage.setItem(DB_KEY, JSON.stringify(db))
    return { db, error: null }
  } catch (error) {
    return { db: createSeedDb(), error: `Could not read saved data: ${error.message}` }
  }
}

export function writeAcademyDb(db, storage = window.localStorage) {
  try {
    storage.setItem(DB_KEY, JSON.stringify(normalizeDb(db)))
    return { ok: true, error: null }
  } catch (error) {
    return { ok: false, error: `Could not save: ${error.message}` }
  }
}
