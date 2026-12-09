// NEET previous-year question (PYQ) bank.
// Source: lib/pyq/neet-<year>.json, built from the official question papers in
// app/coaching/login/pepar.
// - 2019: answers taken from the official NTA final answer key → verified:true.
// - 2020–2025: answers solved by hand while importing, NOT yet checked against the
//   official NTA keys → verified:false until a reviewer confirms them (plan section 4).
// - 2018: solved by hand (booklet AA); the circulated AA key does not match this
//   booklet's option order, so verified:false.

import y2016 from './pyq/neet-2016.json'
import y2016p2 from './pyq/neet-2016-p2.json'
import y2018 from './pyq/neet-2018.json'
import y2019 from './pyq/neet-2019.json'
import y2020 from './pyq/neet-2020.json'
import y2021 from './pyq/neet-2021.json'
import y2022 from './pyq/neet-2022.json'
import y2023 from './pyq/neet-2023.json'
import y2024 from './pyq/neet-2024.json'
import y2025 from './pyq/neet-2025.json'
import { validateNeetQuestion } from './neetValidator'

const RAW = [...y2016, ...y2016p2, ...y2018, ...y2019, ...y2020, ...y2021, ...y2022, ...y2023, ...y2024, ...y2025]

export const PYQ_YEARS = [...new Set(RAW.map(q => q.year))].sort((a, b) => b - a)

// Normalise to the app's question shape + plan schema fields.
export const PYQ_BANK = RAW.map(q => ({
  ...q,
  exam: 'neet',
  type: 'mcq',
  questionType: detectType(q.question),
  chapter: q.topic,
  unit: q.topic,
  source: 'official',
  sourceLabel: `NEET ${q.year}${q.paper === '2016p2' ? ' Phase 2' : ''} · Q${q.number}`,
  verified: q.verified === true,
  isPYQ: true,
})).filter(q => validateNeetQuestion(q).ok)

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
export function pickPyq(sectionId, questionNumber, { seed = 1, year = null, offset = 0 } = {}) {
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
