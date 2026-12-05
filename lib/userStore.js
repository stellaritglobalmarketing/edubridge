// Lightweight client-side store using localStorage so the demo works without
// any real Firebase auth.  Now also tracks seenTopics for per-test variety.

const KEY_USER = 'edubridge_user'
const KEY_TESTS = 'edubridge_tests'
const KEY_TEST_FULL = 'edubridge_test_full_'
const KEY_SEEN_TOPICS = 'edubridge_seen_topics'
const KEY_BOOKMARKS = 'edubridge_bookmarks'

export function getUser() {
  if (typeof window === 'undefined') return null
  try { return JSON.parse(localStorage.getItem(KEY_USER) || 'null') } catch { return null }
}
export function saveUser(u) { if (typeof window !== 'undefined') localStorage.setItem(KEY_USER, JSON.stringify(u)) }
export function clearUser() { if (typeof window !== 'undefined') localStorage.removeItem(KEY_USER) }

export function getTests() {
  if (typeof window === 'undefined') return []
  try { return JSON.parse(localStorage.getItem(KEY_TESTS) || '[]') } catch { return [] }
}
// Persist a SUMMARY of the test in the list, and the FULL test under a separate key
export function saveTest(t) {
  if (typeof window === 'undefined') return
  const arr = getTests()
  const summary = { id: t.id, examType: t.examType, score: t.score, totalQuestions: t.totalQuestions, maxScore: t.maxScore, completedAt: t.completedAt, expectedRank: t.expectedRank }
  arr.unshift(summary)
  try { localStorage.setItem(KEY_TESTS, JSON.stringify(arr.slice(0, 50))) } catch {}
  try { localStorage.setItem(KEY_TEST_FULL + t.id, JSON.stringify(t)) } catch (e) {
    console.warn('[userStore] test too large for localStorage — storing summary only', e?.message)
  }
}
export function getTest(id) {
  if (typeof window === 'undefined') return null
  try {
    const full = localStorage.getItem(KEY_TEST_FULL + id)
    if (full) return JSON.parse(full)
  } catch {}
  return getTests().find(t => t.id === id) || null
}

// ---- Seen topics (for question variety across tests) ----
export function getSeenTopics(userId, examType) {
  if (typeof window === 'undefined') return []
  try {
    const all = JSON.parse(localStorage.getItem(KEY_SEEN_TOPICS) || '{}')
    return all?.[userId]?.[examType] || []
  } catch { return [] }
}
export function addSeenTopics(userId, examType, topics) {
  if (typeof window === 'undefined' || !userId || !examType) return
  try {
    const all = JSON.parse(localStorage.getItem(KEY_SEEN_TOPICS) || '{}')
    all[userId] = all[userId] || {}
    const merged = Array.from(new Set([...(all[userId][examType] || []), ...(topics || [])])).slice(-150)
    all[userId][examType] = merged
    localStorage.setItem(KEY_SEEN_TOPICS, JSON.stringify(all))
  } catch {}
}

// ---- Bookmarks ----
export function toggleBookmark(testId, qIdx) {
  if (typeof window === 'undefined') return false
  try {
    const all = JSON.parse(localStorage.getItem(KEY_BOOKMARKS) || '{}')
    const key = `${testId}:${qIdx}`
    all[key] = !all[key]
    localStorage.setItem(KEY_BOOKMARKS, JSON.stringify(all))
    return all[key]
  } catch { return false }
}
export function isBookmarked(testId, qIdx) {
  if (typeof window === 'undefined') return false
  try {
    const all = JSON.parse(localStorage.getItem(KEY_BOOKMARKS) || '{}')
    return !!all[`${testId}:${qIdx}`]
  } catch { return false }
}

export const EXAM_LABELS = {
  upsc: 'UPSC Civil Services', neet: 'NEET', jee: 'JEE Main', jkpsc: 'JKPSC',
  jkssb: 'JKSSB', banking: 'Banking (IBPS PO)', ssc: 'SSC CGL',
}
