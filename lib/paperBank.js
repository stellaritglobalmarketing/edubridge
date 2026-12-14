// Exact previous-year papers for exams other than NEET (JEE Main, SSC CGL).
// Each file in lib/papers/<key>.json is one sitting of one paper, in paper
// order. Every question carries the exam-config `sectionId` it belongs to, so
// /test/question can serve "section X, question N" straight from the paper.
// Figures (diagrams, dice, figure series) are cropped from the official PDF
// into /public/papers/img/<key>/ and referenced by `image`.

// Question bank cleared. Add paper JSON files to lib/papers and register them in PAPERS.

const PAPERS = {}

export function hasPaper(examType, key) {
  const p = PAPERS[key]
  return !!(p && p.exam === examType && p.questions.length)
}

export function pickPaperQuestion(key, sectionId, questionNumber) {
  const p = PAPERS[key]
  if (!p) return null
  const pool = p.questions.filter(q => q.sectionId === sectionId)
  const q = pool[questionNumber - 1]
  if (!q) return null
  return { ...q, isPYQ: true, source: 'official', id: `${q.id}-${questionNumber}` }
}

// A plain mock test (no year chosen) uses one whole real paper, picked at random.
export function randomPaperKey(examType) {
  const keys = Object.keys(PAPERS).filter(k => hasPaper(examType, k))
  return keys.length ? keys[Math.floor(Math.random() * keys.length)] : null
}

// Rotate through the loaded papers by test number so consecutive tests differ.
export function paperKeyForTest(examType, testIndex = 0) {
  const keys = Object.keys(PAPERS).filter(k => hasPaper(examType, k)).sort()
  return keys.length ? keys[testIndex % keys.length] : null
}

// Every question of every loaded paper for one exam (used by Question of the Day).
export function allPaperQuestions(examType) {
  return Object.entries(PAPERS).filter(([, v]) => v.exam === examType).flatMap(([key, v]) => v.questions.map(q => ({ ...q, paperKey: key, isPYQ: true, source: 'official' })))
}
