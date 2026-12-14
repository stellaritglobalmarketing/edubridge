// Daily goal, streak, Question-of-the-Day answers and the "wrong questions"
// list, all derived from what is already saved in localStorage.
import { getTests, getTest } from './userStore'

const KEY_GOAL = 'edubridge_daily_goal'
const KEY_DAYS = 'edubridge_active_days'
const KEY_QOTD = 'edubridge_qotd_answers'
const KEY_FIXED = 'edubridge_fixed_wrong'

const isBrowser = () => typeof window !== 'undefined'
const read = (k, d) => { if (!isBrowser()) return d; try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const write = (k, v) => { if (isBrowser()) try { localStorage.setItem(k, JSON.stringify(v)) } catch {} }

export const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }

export function getGoal() { return read(KEY_GOAL, 30) }
export function setGoal(n) { write(KEY_GOAL, n) }

const answered = a => a !== undefined && a !== null && a !== ''

function attemptedIn(t) {
  if (typeof t.rawAttempted === 'number') return t.rawAttempted
  const full = getTest(t.id)
  return full?.answers ? Object.values(full.answers).filter(answered).length : 0
}

export function markActive(t = Date.now()) {
  const days = read(KEY_DAYS, [])
  const k = dayKey(t)
  if (!days.includes(k)) write(KEY_DAYS, [...days, k].slice(-400))
}

// Questions done today = attempted in today's tests + today's QOTD + revised today.
export function todayProgress() {
  const today = dayKey()
  const fromTests = getTests().filter(t => dayKey(t.completedAt) === today).reduce((s, t) => s + attemptedIn(t), 0)
  const qotd = read(KEY_QOTD, {})[today] ? 1 : 0
  const revised = Object.values(read(KEY_FIXED, {})).filter(d => d === today).length
  return fromTests + qotd + revised
}

export function streak() {
  const set = new Set([...read(KEY_DAYS, []), ...getTests().map(t => dayKey(t.completedAt))])
  let n = 0
  const d = new Date()
  if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1) // today not done yet: count up to yesterday
  while (set.has(dayKey(d))) { n++; d.setDate(d.getDate() - 1) }
  return { days: n, doneToday: set.has(dayKey()) }
}

export function getQotdAnswer(date) { return read(KEY_QOTD, {})[date] ?? null }
export function saveQotdAnswer(date, pick) {
  write(KEY_QOTD, { ...read(KEY_QOTD, {}), [date]: pick })
  markActive()
}

// Every question answered wrong in saved tests (MCQ and numerical), newest first, not yet fixed.
export function wrongQuestions() {
  const fixed = read(KEY_FIXED, {})
  const out = []
  const seen = new Set()
  for (const t of getTests()) {
    const full = getTest(t.id)
    if (!full?.questions || !full.answers) continue
    full.questions.forEach((q, i) => {
      if (!q || !Array.isArray(q.options) && q.type !== 'numerical') return
      const a = full.answers[i]
      if (!answered(a)) return
      const wrong = q.type === 'numerical'
        ? Math.abs(Number(a) - Number(q.correctAnswer)) > (Number(q.tolerance) || 0.01)
        : Number(a) !== Number(q.correctAnswer)
      if (!wrong) return
      const key = q.id || `${t.id}-${i}`
      if (seen.has(key) || fixed[key]) return
      seen.add(key)
      out.push({ ...q, key, yourAnswer: a, testId: t.id, examType: t.examType, takenAt: t.completedAt })
    })
  }
  return out
}

export function markFixed(key) {
  write(KEY_FIXED, { ...read(KEY_FIXED, {}), [key]: dayKey() })
  markActive()
}
