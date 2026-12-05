// Programmatic question validator (plan section 5).
// Rejects: missing fields, wrong option count, duplicate/empty options,
// option prefixes like "A." or "1.", answer text leaking into the stem,
// statements crammed on one line, thin numerical explanations.

// "A. text", "b) text", "1. text" — but NOT "(a) and (b)" which is real option content.
const PREFIX = /^\s*[A-Da-d1-4][.)]\s+/

export function validateNeetQuestion(q) {
  const errors = []
  if (!q || typeof q !== 'object') return { ok: false, errors: ['not an object'] }
  const stem = String(q.question || '').trim()
  const opts = Array.isArray(q.options) ? q.options.map(o => String(o ?? '').trim()) : []

  if (stem.length < 10) errors.push('question text missing or too short')
  if (opts.length !== 4) errors.push('must have exactly 4 options')
  if (opts.some(o => !o)) errors.push('empty option')
  // Case-sensitive: genotype options like "BB" vs "bb" are genuinely different.
  if (new Set(opts).size !== opts.length) errors.push('duplicate options')
  if (opts.some(o => PREFIX.test(o))) errors.push('option has A./1. style prefix')

  const ans = Number(q.correctAnswer)
  if (!Number.isInteger(ans) || ans < 0 || ans > 3) errors.push('correctAnswer must be 0-3')
  else {
    const a = opts[ans]
    // Leak check: a long, distinctive answer copied verbatim into the stem.
    // Only for AI-generated questions; official papers may legitimately repeat units/terms.
    if (q.source === 'generated' && a && a.length >= 12 && stem.toLowerCase().includes(a.toLowerCase())) errors.push('answer text appears in the question')
  }

  if (!q.explanation || String(q.explanation).trim().length < 10) errors.push('explanation missing')
  if (!q.topic) errors.push('topic/unit missing')

  // Statement questions: (a)…(b)… or A.…B.… must be on separate lines for generated questions.
  if (q.source === 'generated') {
    const labelled = stem.match(/(^|\s)(\(?[a-e]\)|[A-E]\.)\s/g) || []
    if (labelled.length >= 3 && !stem.includes('\n')) errors.push('statements on one line')
    if (q.questionType === 'numerical') {
      const steps = String(q.explanation || '').split(/[;\n]|⇒|=>|\. /).filter(s => s.trim()).length
      if (steps < 2) errors.push('numerical explanation needs at least two steps')
    }
  }
  return { ok: errors.length === 0, errors }
}
