import { getDb, transact, useDb as useStoreDb } from './store'
import { COURSES, courseById } from './content'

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
  /** { [moduleId]: { attempts, firstScore, bestScore, passed } } */
  quiz: {},
}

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

/** Store one quiz attempt. The first score is kept; retries only raise the best one. */
export function recordQuizAttempt(userId, courseId, moduleId, { score, passed }) {
  const progress = getProgress(userId, courseId)
  const previous = progress.quiz[moduleId]
  const entry = {
    attempts: (previous?.attempts || 0) + 1,
    firstScore: previous ? previous.firstScore : score,
    bestScore: Math.max(previous?.bestScore || 0, score),
    passed: Boolean(previous?.passed || passed),
  }
  const quiz = { ...progress.quiz, [moduleId]: entry }
  const course = courseById(courseId)
  const allPassed = course.modules.every((module) => quiz[module.id]?.passed)
  setProgress(userId, courseId, { quiz, completedAt: allPassed ? progress.completedAt || Date.now() : null })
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
