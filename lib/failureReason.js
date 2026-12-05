// Gives each wrong or skipped question one likely reason and one fix.
// These are estimates from time spent, answer changes and topic accuracy.

export const REASONS = {
  careless: { en: 'Careless or misread', hi: 'लापरवाही या गलत पढ़ा', fixEn: 'Read the full question again before choosing. Underline NOT / INCORRECT.', fixHi: 'उत्तर चुनने से पहले पूरा प्रश्न दोबारा पढ़ें। NOT / INCORRECT पर ध्यान दें।' },
  changed: { en: 'Changed a correct answer', hi: 'सही उत्तर बदल दिया', fixEn: 'Change an answer only when you find a clear mistake in your first one.', fixHi: 'पहले उत्तर में साफ गलती मिले तभी उसे बदलें।' },
  calculation: { en: 'Formula or calculation error', hi: 'सूत्र या गणना की गलती', fixEn: 'Solve it again on paper, checking formula and units.', fixHi: 'कागज पर फिर हल करें; सूत्र और इकाई जाँचें।' },
  time: { en: 'Time pressure', hi: 'समय की कमी', fixEn: 'Do easy questions first and leave time for the last part.', fixHi: 'पहले आसान प्रश्न करें और आखिरी भाग के लिए समय बचाएँ।' },
  guess: { en: 'Probably a guess', hi: 'शायद तुक्का', fixEn: 'Skip when you cannot remove at least two options.', fixHi: 'कम से कम दो विकल्प न हटा सकें तो छोड़ दें।' },
  concept: { en: 'Concept gap', hi: 'अवधारणा कमजोर', fixEn: 'Revise this topic, then practise 10 questions on it.', fixHi: 'यह विषय दोहराएँ, फिर 10 प्रश्न करें।' },
  ncert: { en: 'Missed an NCERT fact', hi: 'NCERT का तथ्य छूटा', fixEn: 'Read this topic in NCERT line by line.', fixHi: 'यह विषय NCERT में पंक्ति-दर-पंक्ति पढ़ें।' },
  skipped: { en: 'Skipped', hi: 'छोड़ा गया', fixEn: 'Try it now without a timer.', fixHi: 'अब बिना टाइमर के हल करें।' },
}

export function classifyReview(review, { timeTaken = 0, durationMinutes = 0 } = {}) {
  const topics = {}
  for (const r of review) {
    const t = (topics[r.topic || ''] ||= { wrong: 0, tried: 0 })
    if (r.attempted) { t.tried++; if (!r.isCorrect) t.wrong++ }
  }
  const last = review.length * 0.75
  const ranShort = durationMinutes > 0 && timeTaken >= durationMinutes * 60 * 0.9
  return review.map((r, i) => {
    if (r.isCorrect) return { ...r, reason: null }
    const sec = Number(r._timeSpent)
    const timed = Number.isFinite(sec) && sec > 0
    const t = topics[r.topic || '']
    const numeric = r.type === 'numerical' || r.questionType === 'numerical'
    let reason
    if (!r.attempted) reason = ranShort && i >= last ? 'time' : 'skipped'
    else if ((r._answerChanges || []).some(c => Number(c.from) === Number(r.correctAnswer)) && r.type !== 'numerical') reason = 'changed'
    else if (timed && sec < 8) reason = t.tried >= 3 && t.wrong / t.tried >= 0.7 ? 'guess' : 'careless'
    else if (ranShort && i >= last && timed && sec < 25) reason = 'time'
    else if (numeric) reason = 'calculation'
    else if (r.subject === 'Biology' && ['statement', 'assertion-reason'].includes(r.questionType)) reason = 'ncert'
    else reason = 'concept'
    return { ...r, reason }
  })
}

// The one correct-or-not rule, shared by the result and analysis pages.
export function buildReview(test) {
  return (test?.questions || []).map((q, i) => {
    const a = (test.answers || {})[i]
    const attempted = a !== undefined && a !== null && a !== ''
    let isCorrect = false
    if (attempted) {
      if (q.type === 'numerical') isCorrect = Math.abs(Number(a) - Number(q.correctAnswer)) <= Math.max(Number(q.tolerance ?? 0.01), 0.005)
      else isCorrect = (Array.isArray(q.acceptableAnswers) ? q.acceptableAnswers : [q.correctAnswer]).map(Number).includes(Number(a))
    }
    return { ...q, idx: i, studentAnswer: a, attempted, isCorrect }
  })
}

export function countReasons(list) {
  const c = {}
  for (const r of list) if (r.reason) c[r.reason] = (c[r.reason] || 0) + 1
  return Object.entries(c).sort((a, b) => b[1] - a[1])
}
