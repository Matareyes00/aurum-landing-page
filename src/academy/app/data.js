import {
  getDb,
  subscribe as subscribeStore,
  transact,
  useDb as useStoreDb,
} from './store'

/* ------------------------------------------------------------------ *
 * Aurum Academy — mock data layer (localStorage).
 * PROTOTYPE ONLY: passwords are plaintext and everything lives in the
 * browser. Real auth/persistence belongs on a backend (see PENDIENTES.md).
 * ------------------------------------------------------------------ */

const DB_KEY = 'aurum-academy-db:v1'

export const DEFAULT_PROGRESS = {
  completedModuleIds: [],
  currentIndex: 0,
  unlockedIndex: 0,
  quizAnswers: {},
  startedAt: null,
  completedAt: null,
}

/* ---------------- course catalog (authored in-repo) ---------------- */

export const COURSES = [
  {
    id: 'c_codex',
    code: 'CODEX 01',
    title: 'The Codex — Fundamentals',
    subtitle: 'A shared language for naming errors',
    summary:
      'You can already spot the error. Here you learn to name it the way the industry does: the generative video taxonomy, severity and confidence.',
    duration: '~40 min',
    level: 'Foundational',
    modules: [
      {
        id: 'm1',
        tag: 'IDENTITY',
        title: 'Identity and drift',
        summary: 'When a character’s face stops being the same from shot to shot.',
        sections: [
          { type: 'heading', text: 'What identity drift is' },
          {
            type: 'paragraph',
            text: 'A model can hold a face for one shot and lose it in the next: the features, apparent age or bone structure change. It is called identity drift, and it is one of the most costly errors because it breaks the illusion that we are watching one person.',
          },
          {
            type: 'callout',
            tone: 'gold',
            text: 'Rule of thumb: if you would not recognize the character across two takes, there is drift.',
          },
          {
            type: 'compare',
            good: [
              'Features stay consistent through the pan.',
              'Age and face structure hold.',
            ],
            bad: [
              'The chin or eyes change as the camera moves.',
              'The character looks younger or older between cuts.',
            ],
          },
          {
            type: 'note',
            text: 'Log drift on the exact frame where it starts to show, not on the whole clip.',
          },
        ],
        quiz: {
          question: 'What is the core symptom of identity drift?',
          options: [
            'Color temperature jumps between shots.',
            'The character’s features change between shots.',
            'Audio drifts out of sync with the picture.',
            'The camera shakes for no reason.',
          ],
          correct: 'The character’s features change between shots.',
          explanation:
            'Identity drift is the loss of facial or body consistency of the same character over time.',
        },
      },
      {
        id: 'm2',
        tag: 'LIGHT',
        title: 'Light and continuity',
        summary: 'Sourceless shadows and temperature jumps that give the model away.',
        sections: [
          { type: 'heading', text: 'Light needs a cause' },
          {
            type: 'paragraph',
            text: 'On a real set, every light has a source. Models often paint light with no origin: a shadow falling the wrong way, an unmotivated backlight, a temperature that jumps from warm to cold without a cut.',
          },
          {
            type: 'list',
            items: [
              'Consistent source and shadow (direction, hardness, color).',
              'Consistent color temperature across shots of the same scene.',
              'Reflections and specular highlights that match the material.',
            ],
          },
          {
            type: 'callout',
            tone: 'ivory',
            text: 'Always ask: where is the lamp producing this light? If there is no answer, it is a finding.',
          },
        ],
        quiz: {
          question: 'What best describes a lighting continuity break?',
          options: [
            'A smooth transition between two scenes.',
            'A shadow that matches no visible source.',
            'A well-exposed close-up.',
            'A slow camera move.',
          ],
          correct: 'A shadow that matches no visible source.',
          explanation:
            'Lighting continuity breaks when light or shadow has no source to justify it, or changes for no reason.',
        },
      },
      {
        id: 'm3',
        tag: 'METRICS',
        title: 'Severity and confidence',
        summary: 'How to grade a finding so it becomes useful data, not an opinion.',
        sections: [
          { type: 'heading', text: 'Two axes: how much it breaks, and how sure you are' },
          {
            type: 'paragraph',
            text: 'Every finding is graded on two axes. Severity: how much it damages the shot (low, medium, high, critical). Confidence: how sure you are that the error exists (0 to 1). Together they turn your judgment into comparable data.',
          },
          {
            type: 'compare',
            good: [
              'SEV. HIGH · CONF. 0.9 — clear, sustained drift.',
              'A one-sentence rationale that is concrete and verifiable.',
            ],
            bad: [
              'Marking everything as critical without grading.',
              '“Feels off” without saying what or where.',
            ],
          },
        ],
        quiz: {
          question: 'What is the confidence axis for?',
          options: [
            'To say how much you liked the shot.',
            'To express how sure you are that the error exists.',
            'To measure the clip length.',
            'To pick the music.',
          ],
          correct: 'To express how sure you are that the error exists.',
          explanation:
            'Confidence (0–1) states your certainty; severity states the damage. They are separate, complementary axes.',
        },
      },
    ],
  },
  {
    id: 'c_wf01',
    code: 'WORKFLOW 01',
    title: 'Workflow 01 — Preference Evaluation',
    subtitle: 'Two takes in, one out',
    summary:
      'Aurum’s first paid workflow: compare two AI-generated versions of the same shot, pick the one that works better and write down why.',
    duration: '~35 min',
    level: 'Applied',
    modules: [
      {
        id: 'm1',
        tag: 'PREFERENCE',
        title: 'What preference means',
        summary: 'Choosing with judgment is not an opinion: it means applying a hierarchy.',
        sections: [
          { type: 'heading', text: 'Preferring is deciding, not liking' },
          {
            type: 'paragraph',
            text: 'In Preference Evaluation you see two outputs from the same prompt. The question is not which one you like more, but which one meets the criteria better: identity, light, continuity, physics and sound, weighted in that order when they conflict.',
          },
          {
            type: 'callout',
            tone: 'gold',
            text: 'When two criteria conflict, the one that breaks realism more wins.',
          },
        ],
        quiz: {
          question: 'In Preference Evaluation, what are you deciding?',
          options: [
            'Which output you like aesthetically.',
            'Which output better meets the quality criteria.',
            'Which one was generated faster.',
            'Which one has better music.',
          ],
          correct: 'Which output better meets the quality criteria.',
          explanation:
            'Preference is a decision based on a hierarchy of criteria, not personal taste.',
        },
      },
      {
        id: 'm2',
        tag: 'COMPARE',
        title: 'A/B comparison',
        summary: 'A method for not getting lost between two similar clips.',
        sections: [
          { type: 'heading', text: 'Look in layers, not all at once' },
          {
            type: 'list',
            items: [
              'Pass 1 — Identity: does either one lose the character?',
              'Pass 2 — Light and continuity: any jumps or sourceless shadows?',
              'Pass 3 — Physics and motion: does anything move impossibly?',
              'Pass 4 — Sound and space (if relevant).',
            ],
          },
          {
            type: 'note',
            text: 'If it is still a true tie after all passes, the one with the lower-severity error wins.',
          },
        ],
        quiz: {
          question: 'What is the first pass in an A/B comparison?',
          options: ['Sound', 'Identity', 'Color grade', 'Duration'],
          correct: 'Identity',
          explanation:
            'Identity carries the most weight: an identity failure usually decides the comparison.',
        },
      },
      {
        id: 'm3',
        tag: 'JUSTIFY',
        title: 'Justify the decision',
        summary: 'A decision without a reason is not data.',
        sections: [
          { type: 'heading', text: 'Sign your verdict' },
          {
            type: 'paragraph',
            text: 'The rationale is what turns your choice into training data. Name the deciding criterion, the decisive finding and its severity, in one or two verifiable sentences.',
          },
          {
            type: 'compare',
            good: [
              'B wins — criterion: temporal consistency. A loses identity during the pan (SEV. HIGH).',
              'Concrete: says what and where.',
            ],
            bad: ['“B is better.”', '“A looks bad, I don’t know.”'],
          },
        ],
        quiz: {
          question: 'What turns your choice into useful data?',
          options: [
            'Choosing quickly.',
            'A concrete, verifiable rationale.',
            'Always choosing option A.',
            'Giving no reasons, to avoid bias.',
          ],
          correct: 'A concrete, verifiable rationale.',
          explanation:
            'The rationale names the criterion and the decisive finding: that is what the model can learn from.',
        },
      },
    ],
  },
]

export function courseById(id) {
  return COURSES.find((c) => c.id === id) || null
}

/* ---------------- seed + store ---------------- */

function seed() {
  return {
    users: [
      {
        id: 'u_admin',
        username: 'admin',
        password: 'admin',
        role: 'admin',
        name: 'Aurum Team',
        craft: 'Operations',
        email: 'hello@aurumvisual.com',
        bio: 'Curriculum and assessment at Aurum Academy.',
      },
      {
        id: 'u_ana',
        username: 'student',
        password: 'student',
        role: 'student',
        name: 'Ana Rios',
        craft: 'Video annotation',
        email: 'ana@example.com',
        bio: '',
      },
      {
        id: 'u_leo',
        username: 'leo',
        password: 'leo',
        role: 'student',
        name: 'Leo Duarte',
        craft: 'Robotics data',
        email: 'leo@example.com',
        bio: '',
      },
    ],
    assignments: {
      u_ana: ['c_wf01'],
      u_leo: ['c_codex'],
    },
    progress: {},
  }
}

const listeners = new Set()

function load() {
  if (typeof window === 'undefined') return seed()
  try {
    const raw = window.localStorage.getItem(DB_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  const s = seed()
  try {
    // Initial bootstrap must not call persist(): `db` is still initializing.
    window.localStorage.setItem(DB_KEY, JSON.stringify(s))
  } catch {
    /* ignore */
  }
  return s
}

let db = getDb()
subscribeStore(() => {
  db = getDb()
})

function persist(next) {
  transact(next)
}

function subscribe(cb) {
  return subscribeStore(cb)
}

export function useDb() {
  return useStoreDb()
}

/* ---------------- selectors ---------------- */

export function getUsers() {
  return db.users
}

export function getUser(id) {
  return db.users.find((u) => u.id === id) || null
}

export function findByCredentials(username, password) {
  const u = (username || '').trim().toLowerCase()
  return (
    db.users.find(
      (x) => x.username.toLowerCase() === u && x.password === password
    ) || null
  )
}

export function getAssignments(userId) {
  return db.courseAssignments[userId] || []
}

export function getProgress(userId, courseId) {
  return db.progress?.[userId]?.[courseId] || DEFAULT_PROGRESS
}

/* ---------------- mutators ---------------- */

const PROFILE_FIELDS = ['name', 'craft', 'email', 'bio']
const ASSIGNABLE_ROLES = new Set(['student', 'expert'])

export function updateProfile(userId, profile) {
  const safeProfile = Object.fromEntries(
    PROFILE_FIELDS
      .filter((field) => typeof profile?.[field] === 'string')
      .map((field) => [field, profile[field]]),
  )
  persist({
    ...db,
    users: db.users.map((u) => (u.id === userId ? { ...u, ...safeProfile } : u)),
  })
}

// Prototype-only admin operation. A real backend must enforce the caller's
// admin role before applying this change; the client must never be trusted.
export function updateUserRole(userId, role) {
  if (!ASSIGNABLE_ROLES.has(role)) return false
  persist({
    ...db,
    users: db.users.map((u) => (u.id === userId ? { ...u, role } : u)),
  })
  return true
}

export function assignCourse(userId, courseId) {
  const current = db.courseAssignments[userId] || []
  if (current.includes(courseId)) return
  persist({
    ...db,
    courseAssignments: { ...db.courseAssignments, [userId]: [...current, courseId] },
  })
}

export function unassignCourse(userId, courseId) {
  const current = db.courseAssignments[userId] || []
  persist({
    ...db,
    courseAssignments: {
      ...db.courseAssignments,
      [userId]: current.filter((id) => id !== courseId),
    },
  })
}

export function setProgress(userId, courseId, patch) {
  const prevUser = db.progress[userId] || {}
  const prev = prevUser[courseId] || DEFAULT_PROGRESS
  const next = { ...prev, ...patch }
  persist({
    ...db,
    progress: {
      ...db.progress,
      [userId]: { ...prevUser, [courseId]: next },
    },
  })
}

export function resetProgress(userId, courseId) {
  setProgress(userId, courseId, { ...DEFAULT_PROGRESS })
}

/* ---------------- helpers ---------------- */

export function courseCompletion(userId, courseId) {
  const course = courseById(courseId)
  if (!course) return { percent: 0, done: 0, total: 0, completed: false }
  const total = course.modules.length
  const done = getProgress(userId, courseId).completedModuleIds.length
  return {
    percent: total ? Math.round((done / total) * 100) : 0,
    done,
    total,
    completed: total > 0 && done >= total,
  }
}
