import { getDb, transact, useDb as useStoreDb } from './store'
import { COURSES, PACKS, courseById } from './content'

/* ------------------------------------------------------------------ *
 * Aurum Academy — users, course assignments and learning progress.
 * PROTOTYPE ONLY: passwords are plaintext and everything lives in the
 * browser (localStorage, see store.js). Real auth and persistence
 * belong on a backend.
 * ------------------------------------------------------------------ */

export { COURSES, courseById }

export const DEFAULT_PROGRESS = {
  currentIndex: 0,
  startedAt: null,
  completedAt: null,
  /** { [moduleId]: { attempts, firstScore, bestScore, passed, firstMissedRules } } */
  quiz: {},
  /** Answers not checked yet, kept so a dropped connection or a closed tab loses nothing. { [moduleId]: { [questionId]: string[] } } */
  drafts: {},
}

export const DEFAULT_PACK_PROGRESS = { invited: false, calibrationDone: false, quiz: null, draft: {} }

export function useDb() {
  return useStoreDb()
}

/* ---------------- selectors ---------------- */

export function getUser(id) {
  return getDb().users.find((u) => u.id === id) || null
}

export function findByCredentials(username, password) {
  const u = (username || '').trim().toLowerCase()
  return getDb().users.find((x) => x.username.toLowerCase() === u && x.password === password) || null
}

export function getAssignments(userId) {
  return getDb().courseAssignments[userId] || []
}

export function getProgress(userId, courseId) {
  return { ...DEFAULT_PROGRESS, ...getDb().progress?.[userId]?.[courseId] }
}

/** Courses a user can open: admins see the whole catalog. */
export function coursesForUser(user) {
  return user.role === 'admin' ? COURSES : getAssignments(user.id).map(courseById).filter(Boolean)
}

/* ---------------- mutators ---------------- */

const PROFILE_FIELDS = ['name', 'craft', 'email', 'bio']
const ASSIGNABLE_ROLES = new Set(['student', 'expert'])

export function updateProfile(userId, profile) {
  const safeProfile = Object.fromEntries(
    PROFILE_FIELDS.filter((field) => typeof profile?.[field] === 'string').map((field) => [field, profile[field]]),
  )
  transact((db) => ({ ...db, users: db.users.map((u) => (u.id === userId ? { ...u, ...safeProfile } : u)) }))
}

// Prototype-only admin operation. A real backend must enforce the caller's
// admin role before applying this change; the client must never be trusted.
export function updateUserRole(userId, role) {
  if (!ASSIGNABLE_ROLES.has(role)) return false
  transact((db) => ({ ...db, users: db.users.map((u) => (u.id === userId ? { ...u, role } : u)) }))
  return true
}

export function assignCourse(userId, courseId) {
  transact((db) => {
    const current = db.courseAssignments[userId] || []
    if (current.includes(courseId)) return db
    return { ...db, courseAssignments: { ...db.courseAssignments, [userId]: [...current, courseId] } }
  })
}

export function unassignCourse(userId, courseId) {
  transact((db) => ({
    ...db,
    courseAssignments: {
      ...db.courseAssignments,
      [userId]: (db.courseAssignments[userId] || []).filter((id) => id !== courseId),
    },
  }))
}

export function setProgress(userId, courseId, patch) {
  transact((db) => {
    const byUser = db.progress[userId] || {}
    return {
      ...db,
      progress: {
        ...db.progress,
        [userId]: { ...byUser, [courseId]: { ...DEFAULT_PROGRESS, ...byUser[courseId], ...patch } },
      },
    }
  })
}

/** One more attempt on a quiz record. The first score is kept; retries only raise the best one. */
function nextQuizRecord(previous, { score, passed, missedRules = [] }) {
  return {
    attempts: (previous?.attempts || 0) + 1,
    firstScore: previous ? previous.firstScore : score,
    firstMissedRules: previous ? previous.firstMissedRules || [] : missedRules,
    bestScore: Math.max(previous?.bestScore || 0, score),
    passed: Boolean(previous?.passed || passed),
  }
}

export function recordQuizAttempt(userId, courseId, moduleId, scored) {
  const progress = getProgress(userId, courseId)
  const quiz = { ...progress.quiz, [moduleId]: nextQuizRecord(progress.quiz[moduleId], scored) }
  const { [moduleId]: _checked, ...drafts } = progress.drafts
  const course = courseById(courseId)
  const allPassed = course.modules.every((module) => quiz[module.id]?.passed)
  setProgress(userId, courseId, { quiz, drafts, completedAt: allPassed ? progress.completedAt || Date.now() : null })
}

export function saveQuizDraft(userId, courseId, moduleId, answers) {
  const progress = getProgress(userId, courseId)
  setProgress(userId, courseId, { drafts: { ...progress.drafts, [moduleId]: answers } })
}

export function resetProgress(userId, courseId) {
  setProgress(userId, courseId, { ...DEFAULT_PROGRESS })
}

/* ---------------- helpers ---------------- */

/** A module is done when its quiz is passed. Modules unlock in order. */
export function courseCompletion(userId, courseId) {
  const course = courseById(courseId)
  if (!course) return { percent: 0, done: 0, total: 0, completed: false, unlockedIndex: 0, doneIds: [] }
  const { quiz } = getProgress(userId, courseId)
  const doneIds = course.modules.filter((module) => quiz[module.id]?.passed).map((module) => module.id)
  const firstOpen = course.modules.findIndex((module) => !quiz[module.id]?.passed)
  const total = course.modules.length
  return {
    percent: total ? Math.round((doneIds.length / total) * 100) : 0,
    done: doneIds.length,
    total,
    completed: total > 0 && doneIds.length === total,
    unlockedIndex: firstOpen === -1 ? total - 1 : firstOpen,
    doneIds,
  }
}

/* ---------------- Project Packs ---------------- */

export function getPackProgress(userId, packId) {
  return { ...DEFAULT_PACK_PROGRESS, ...getDb().packProgress?.[userId]?.[packId] }
}

export function setPackProgress(userId, packId, patch) {
  transact((db) => {
    const byUser = db.packProgress[userId] || {}
    return {
      ...db,
      packProgress: {
        ...db.packProgress,
        [userId]: { ...byUser, [packId]: { ...DEFAULT_PACK_PROGRESS, ...byUser[packId], ...patch } },
      },
    }
  })
}

/** Packs a user can open: only the ones they were invited to. Admins see all. */
export function packsForUser(user) {
  return user.role === 'admin' ? PACKS : PACKS.filter((pack) => getPackProgress(user.id, pack.id).invited)
}

export function recordPackQuizAttempt(userId, packId, scored) {
  const progress = getPackProgress(userId, packId)
  setPackProgress(userId, packId, { quiz: nextQuizRecord(progress.quiz, scored), draft: {} })
}

/**
 * Mastery gates of a pack: practice opens when the quiz is passed, and the
 * qualification opens when the calibration session is done.
 */
export function packGates(userId, packId) {
  const progress = getPackProgress(userId, packId)
  const quizPassed = Boolean(progress.quiz?.passed)
  return { quizPassed, practice: quizPassed, qualification: quizPassed && progress.calibrationDone }
}
