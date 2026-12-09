// Exact previous-year papers for exams other than NEET (JEE Main, SSC CGL).
// Each file in lib/papers/<key>.json is one sitting of one paper, in paper
// order. Every question carries the exam-config `sectionId` it belongs to, so
// /test/question can serve "section X, question N" straight from the paper.
// Figures (diagrams, dice, figure series) are cropped from the official PDF
// into /public/papers/img/<key>/ and referenced by `image`.

import jee25s1 from './papers/jee-2025-02apr-s1.json'
import jee25s2 from './papers/jee-2025-02apr-s2.json'
import ssc0909 from './papers/ssc-2024-09sep-t1.json'
import ssc1009 from './papers/ssc-2024-10sep-t1.json'

const PAPERS = {
  'jee-2025-02apr-s1': { exam: 'jee', questions: jee25s1 },
  'jee-2025-02apr-s2': { exam: 'jee', questions: jee25s2 },
  'ssc-2024-09sep-t1': { exam: 'ssc', questions: ssc0909 },
  'ssc-2024-10sep-t1': { exam: 'ssc', questions: ssc1009 },
}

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
