import { beforeEach, describe, expect, it } from 'vitest'
import { DB_KEY, createSeedDb, loadAcademyDb, normalizeDb, writeAcademyDb } from './storage'
import { getDb, transact } from './store'
import { updateProfile, updateUserRole } from './data'
import { WORKFLOW_IDS } from './workflows'

function memoryStorage(entries = {}) {
  const values = new Map(Object.entries(entries))
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
    dump: () => Object.fromEntries(values),
  }
}

describe('Academy storage', () => {
  beforeEach(() => window.localStorage.clear())

  it('uses a single v3 key and writes the seed on first load', () => {
    const storage = memoryStorage({ 'aurum-academy-db:v2': '{"version":2,"users":[]}' })
    const result = loadAcademyDb(storage)

    expect(DB_KEY).toBe('aurum-academy-db:v3')
    expect(result.error).toBeNull()
    expect(result.db.version).toBe(3)
    // Las claves viejas no se leen ni se migran.
    expect(result.db.users).toHaveLength(3)
    expect(JSON.parse(storage.dump()[DB_KEY]).version).toBe(3)
  })

  it('recovers with a usable seed when the stored JSON is corrupt', () => {
    const result = loadAcademyDb(memoryStorage({ [DB_KEY]: '{broken' }))
    expect(result.error).toContain('Could not read saved data')
    expect(result.db.tasks).toHaveLength(5)
    expect(result.db.codex.tags).toHaveLength(4)
  })

  it('normalizes missing collections and keeps one config per task type', () => {
    const db = normalizeDb({ version: 3, users: [] })
    expect(db.users).toEqual([])
    expect(Object.keys(db.workflowConfigs)).toEqual(WORKFLOW_IDS)
    expect(db.evaluations).toEqual({})
  })

  it('drops unknown root fields and malformed security-sensitive records', () => {
    const db = normalizeDb({
      version: 999,
      injected: 'must-not-survive',
      users: [
        { id: 'ok', username: 'ok', role: 'student', name: 'Valid', injected: true },
        { id: 'bad', username: 'bad', role: 'superadmin' },
      ],
      courseAssignments: { ok: ['s0-c01', 42], bad: 'not-an-array' },
      workflowConfigs: { pairwise_preference: { enabled: 'yes', unknown: true } },
    })

    expect(db.injected).toBeUndefined()
    expect(db.users).toEqual([{ id: 'ok', username: 'ok', role: 'student', name: 'Valid' }])
    expect(db.courseAssignments).toEqual({ ok: ['s0-c01'] })
    expect(db.workflowConfigs.pairwise_preference.enabled).toBe(true)
    expect(db.workflowConfigs.pairwise_preference.unknown).toBeUndefined()
  })

  it('keeps profile edits separate from role changes', () => {
    transact(createSeedDb())
    updateProfile('u_ana', { name: 'Ana segura', role: 'admin', password: 'changed' })

    expect(getDb().users.find((user) => user.id === 'u_ana')).toMatchObject({
      name: 'Ana segura',
      role: 'student',
      password: 'student',
    })
    expect(updateUserRole('u_ana', 'admin')).toBe(false)
    expect(updateUserRole('u_ana', 'expert')).toBe(true)
    expect(getDb().users.find((user) => user.id === 'u_ana').role).toBe('expert')
  })

  it('seeds the demo users with the tier 0 and tier 1 courses', () => {
    const db = createSeedDb()
    expect(db.users.map((user) => user.id)).toEqual(['u_admin', 'u_ana', 'u_leo'])
    expect(db.users.find((user) => user.id === 'u_ana').username).toBe('student')
    expect(db.courseAssignments).toEqual({ u_ana: ['s0-c01'], u_leo: ['s0-c01'] })
  })

  it('creates a seed with URL metadata instead of inline media', () => {
    const db = createSeedDb()
    expect(db.tasks).toHaveLength(5)
    expect(db.tasks.flatMap((task) => task.outputs).every((output) => !output.src.startsWith('data:'))).toBe(true)
  })

  it('gives every seed task its own brief and says the footage is a placeholder', () => {
    const db = createSeedDb()
    expect(new Set(db.tasks.map((task) => task.objective)).size).toBe(db.tasks.length)
    for (const task of db.tasks) {
      expect(task.objective, task.id).toContain('Placeholder footage')
    }
    for (const workflowId of WORKFLOW_IDS) {
      expect(db.tasks.some((task) => task.workflowId === workflowId), workflowId).toBe(true)
    }

    const pairwise = db.tasks.find((task) => task.workflowId === 'pairwise_preference')
    expect(pairwise.outputs).toHaveLength(2)
    expect(pairwise.outputs[0].src).not.toBe(pairwise.outputs[1].src)

    // El host viejo de MDN está descontinuado y ya no garantiza CORS.
    for (const output of db.tasks.flatMap((task) => task.outputs)) {
      expect(output.src).not.toContain('interactive-examples.mdn.mozilla.net')
    }
  })

  it('synchronizes a valid snapshot received from another tab', () => {
    transact(createSeedDb())
    const remoteDb = createSeedDb()
    remoteDb.users[0] = { ...remoteDb.users[0], name: 'Admin remoto' }

    window.dispatchEvent(new StorageEvent('storage', {
      key: DB_KEY,
      newValue: JSON.stringify(remoteDb),
    }))

    expect(getDb().users[0].name).toBe('Admin remoto')
  })

  it('reports quota or persistence errors without throwing', () => {
    const storage = { setItem: () => { throw new DOMException('Quota exceeded', 'QuotaExceededError') } }
    const result = writeAcademyDb(createSeedDb(), storage)

    expect(result.ok).toBe(false)
    expect(result.error).toContain('Quota exceeded')
  })
})
