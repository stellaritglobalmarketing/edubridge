// NEET question bank.
// Source: lib/neet/questions.json (2,500 EduBridge-written questions on the NEET 2025
// syllabus) + lib/neet/answer_key.json (id -> correct option 0-3). Imported only by the
// API route, so the key stays on the server until a question is served.
// These are NOT official previous-year questions and are not yet teacher-reviewed:
// they are labelled "EduBridge Practice" in the test UI.
import BANK from './neet/questions.json'
import KEY from './neet/answer_key.json'

// All 172 diagram images ship in public/papers/img/gen (checked when the bank was loaded).
// Don't check the disk here: on Vercel, public/ files are served by the CDN and are
// NOT in the server function's file system, so an fs check would drop every diagram.
const imageReady = img => !img || /^\/?papers\/img\/gen\/[\w-]+\.png$/.test(img)
const RAW = BANK.filter(q => Number.isInteger(KEY[q.id]) && Array.isArray(q.options) && q.options.length === 4 && imageReady(q.image))

export const PYQ_YEARS = [...new Set(RAW.map(q => q.year))].sort((a, b) => b - a)

// Normalise to the app's question shape + plan schema fields.
export const PYQ_BANK = RAW.map((q, i) => ({
  ...q,
  exam: 'neet',
  type: 'mcq',
  questionType: q.type || detectType(q.question),
  correctAnswer: KEY[q.id],
  explanation: q.explanation || '',
  number: i + 1,
  imageStatus: q.image ? 'ready' : null,
  source: 'edubridge',
  sourceLabel: `EduBridge Practice · ${q.unit || q.topic}`,
  bankLabel: 'EduBridge Practice',
  verified: false,
  isPYQ: false,
}))

function detectType(text = '') {
  const t = text.toLowerCase()
  if (t.includes('assertion')) return 'assertion-reason'
  if (t.includes('match list') || t.includes('match column') || t.includes('list - i') || t.includes('list-i')) return 'match-list'
  if (t.includes('statement i') || /\n\(?[a-e]\)?[ .]/i.test(text)) return 'statement'
  if (/\d/.test(text) && /(calculate|find|value|ratio|how much|what is the)/.test(t)) return 'numerical'
  return 'direct'
}

// Deterministic PRNG so the same test (same seed) always maps question N → same PYQ.
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
function shuffled(arr, seed) {
  const r = mulberry32(seed), a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}

// A paper key is the year ("2019") or a specific paper id ("2016p2").
const paperKey = q => q.paper || String(q.year)
export function getPyqPool(sectionId, { year = null } = {}) {
  return PYQ_BANK.filter(q => q.section === sectionId && (!year || paperKey(q) === String(year)))
}

/**
 * Pick the Nth question for a section of a test.
 * - year given: that year's paper in original order, topped up from other years if short.
 * - otherwise: random mix across all years, no repeats within the test (seeded shuffle).
 */
// Diagram questions guaranteed in every random test, per section.
// Every DIAGRAM_EVERY-th question (5, 10, 15 ...) is a diagram question.
export const DIAGRAM_EVERY = 5

// Build the full question list for one section of one test.
// Diagram and text questions come from two separately shuffled pools (same per-user
// seed), and each new test moves forward through both pools, so a student gets new
// questions every test and a diagram question at every DIAGRAM_EVERY-th position.
// A pool repeats only after the student has used all of it; the next round is shuffled again.
function takeFrom(pool, seed, start, n) {
  const out = []
  for (let k = 0; k < n && pool.length; k++) {
    const idx = start + k, round = Math.floor(idx / pool.length)
    out.push(shuffled(pool, seed + round * 7919)[idx % pool.length])
  }
  return out
}
export function buildSectionTest(sectionId, { seed = 1, testIndex = 0, total = 45 } = {}) {
  const pool = getPyqPool(sectionId)
  const diag = pool.filter(q => q.image), text = pool.filter(q => !q.image)
  const nd = Math.min(Math.floor(total / DIAGRAM_EVERY), diag.length)
  const d = takeFrom(diag, seed, testIndex * nd, nd)
  const t = takeFrom(text, seed + 1, testIndex * (total - nd), total - nd)
  // Spread the diagram questions through the section at seeded positions.
  const slots = [...Array(nd).keys()].map(k => (k + 1) * DIAGRAM_EVERY - 1)
  const list = []; let di = 0, ti = 0
  for (let i = 0; i < total; i++) list.push(slots.includes(i) ? d[di++] : t[ti++])
  return list
}

export function pickPyq(sectionId, questionNumber, { seed = 1, year = null, offset = 0 } = {}) {
  if (!year && offset >= 0 && arguments[2] && arguments[2].testIndex !== undefined) {
    const { testIndex, total = 45 } = arguments[2]
    const q = buildSectionTest(sectionId, { seed, testIndex: Number(testIndex) || 0, total })[questionNumber - 1]
    if (!q) return null
    return { ...q, pyqId: q.id, id: `${q.id}-${seed}-t${testIndex}-${questionNumber}` }
  }
  let pool
  if (year) {
    const own = getPyqPool(sectionId, { year }).sort((a, b) => a.number - b.number)
    const rest = shuffled(getPyqPool(sectionId).filter(q => paperKey(q) !== String(year)), seed)
    pool = [...own, ...rest]
  } else {
    pool = shuffled(getPyqPool(sectionId), seed)
  }
  if (!pool.length) return null
  // offset = how many questions of this section this user has already been served
  // in earlier tests. Same per-user seed + moving offset => no repeats until the
  // whole bank is used up.
  const q = pool[(offset + questionNumber - 1) % pool.length]
  return { ...q, pyqId: q.id, id: `${q.id}-${seed}-${offset}-${questionNumber}` }
}

export function pyqStats() {
  const out = {}
  for (const q of PYQ_BANK) {
    out[q.year] ??= { total: 0, physics: 0, chemistry: 0, botany: 0, zoology: 0 }
    out[q.year].total++; out[q.year][q.section]++
  }
  return out
}


// Stable per-user seed so a user's question order never changes between tests.
export function userSeed(userId) {
  let h = 2166136261
  for (const c of String(userId || 'anon')) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return (h >>> 0) || 1
}
