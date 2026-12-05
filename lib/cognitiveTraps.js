// lib/cognitiveTraps.js
// Detects which of the 4 cognitive traps a student fell into on a wrong answer.
// Called after every wrong answer to power the deep diagnosis panel.
//
// THE 4 TRAPS (based on NEET-specific cognitive research):
//   TRAP_1: Illusion of Competence — recognised the topic, skimmed, picked familiar option
//   TRAP_2: Negative Keyword Miss — missed NOT / EXCEPT / FALSE / INCORRECT in question
//   TRAP_3: Second-Guessing Loop — had correct first instinct, then changed to wrong answer
//   TRAP_4: Distractor Seduction — picked the option NEET specifically designed to trap

export const COGNITIVE_TRAPS = {
  ILLUSION_OF_COMPETENCE: 'ILLUSION_OF_COMPETENCE',
  NEGATIVE_KEYWORD_MISS:  'NEGATIVE_KEYWORD_MISS',
  SECOND_GUESSING_LOOP:   'SECOND_GUESSING_LOOP',
  DISTRACTOR_SEDUCTION:   'DISTRACTOR_SEDUCTION',
}

// ── TRAP 1 DETECTION ─────────────────────────────────────────────────────────
// Signal: student answered faster than average for this difficulty level
// Fast answer on medium/hard = didn't read carefully = illusion of competence
const TIME_THRESHOLDS = {
  easy:   20,  // seconds — if answered in < 20s on easy, normal
  medium: 35,  // seconds — if answered in < 35s on medium, rushed
  hard:   50,  // seconds — if answered in < 50s on hard, rushed
}

function detectIllusionOfCompetence(question, timeSpent) {
  if (!timeSpent) return false
  const difficulty = (question.difficulty || 'medium').toLowerCase()
  const threshold  = TIME_THRESHOLDS[difficulty] || TIME_THRESHOLDS.medium
  return timeSpent < threshold
}

// ── TRAP 2 DETECTION ─────────────────────────────────────────────────────────
// Signal: question text contains a negative keyword that inverses the answer
const NEGATIVE_KEYWORDS = [
  'not', 'except', 'false', 'incorrect', 'wrong',
  'never', 'cannot', 'does not', 'is not', 'are not',
  'cannot be', 'would not', 'which of the following is not',
  'which is incorrect', 'which is false', 'which is wrong',
  'identify the incorrect', 'choose the incorrect',
  'all except', 'all of the following except',
]

function detectNegativeKeywordMiss(question) {
  const qLower = (question.question || '').toLowerCase()
  return NEGATIVE_KEYWORDS.some(kw => qLower.includes(kw))
}

// ── TRAP 3 DETECTION ─────────────────────────────────────────────────────────
// Signal: student had the correct answer selected at some point but changed it
// Requires answerChanges array from test data: [{ from: 0, to: 2, at: 45 }, ...]
// If answerChanges shows they moved FROM the correct answer TO wrong = trap 3
function detectSecondGuessingLoop(question, studentAnswer, answerChanges = []) {
  if (!answerChanges || !answerChanges.length) return false
  const correctAnswer = Number(question.correctAnswer)
  const finalAnswer   = Number(studentAnswer)
  if (finalAnswer === correctAnswer) return false // they got it right
  // Check if any change was FROM the correct answer
  return answerChanges.some(change => Number(change.from) === correctAnswer)
}

// ── TRAP 4 DETECTION ─────────────────────────────────────────────────────────
// Signal: student picked the distractor — the "almost correct" option
// NEET distractor patterns: option adjacent to correct, plausible mechanism,
// common student misconception encoded as an option
// We detect by checking if the wrong answer has a high "surface similarity" to correct
// OR if it represents a known common misconception for this topic
const COMMON_DISTRACTORS_BY_TOPIC = {
  // Biology — values students commonly confuse
  'neural': { correct_value: '-70', trap_option_keywords: ['-90', '-60', '-55', '+70'] },
  'gfr': { correct_value: '125', trap_option_keywords: ['180', '100', '150', '1.25'] },
  'tidal volume': { correct_value: '500', trap_option_keywords: ['350', '600', '750', '1500'] },
  'cardiac output': { correct_value: '5', trap_option_keywords: ['4', '6', '3.5', '7'] },
  // Physics — formula trap options
  'kinetic energy': { correct_value: 'mv', trap_option_keywords: ['2mv', 'mv2', 'mv/2', '2mv2'] },
  // Chemistry — value traps
  'ph': { correct_value: '7', trap_option_keywords: ['6', '8', '5.5', '7.5'] },
}

function detectDistractorSeduction(question, studentAnswer) {
  // If student answer is exactly 1 position away from correct (common NEET trap design)
  const correct  = Number(question.correctAnswer)
  const selected = Number(studentAnswer)
  if (isNaN(correct) || isNaN(selected)) return false
  const adjacentTrap = Math.abs(correct - selected) === 1
  // Check known topic-specific distractors
  const topic    = (question.topic || '').toLowerCase()
  const qText    = (question.question || '').toLowerCase()
  const optText  = (question.options?.[selected] || '').toLowerCase()
  let topicTrap  = false
  for (const [key, data] of Object.entries(COMMON_DISTRACTORS_BY_TOPIC)) {
    if (topic.includes(key) || qText.includes(key)) {
      topicTrap = data.trap_option_keywords.some(kw => optText.includes(kw))
      if (topicTrap) break
    }
  }
  return adjacentTrap || topicTrap
}

// ── MAIN DETECTION FUNCTION ───────────────────────────────────────────────────
// Returns the primary trap detected, plus confidence, explanation text,
// fix advice, and score impact estimate
export function detectCognitiveTrap({
  question,           // full question object { question, options, correctAnswer, topic, difficulty }
  studentAnswer,      // the wrong answer index the student chose
  timeSpent = null,   // seconds spent on this question (optional but powerful)
  answerChanges = [], // array of { from, to, at } tracking answer changes
}) {
  if (studentAnswer === undefined || studentAnswer === null) {
    return { trap: null, reason: 'Question was not attempted' }
  }

  // Check all 4 traps in priority order
  const isSecondGuessing  = detectSecondGuessingLoop(question, studentAnswer, answerChanges)
  const isNegativeKeyword = detectNegativeKeywordMiss(question)
  const isIllusion        = detectIllusionOfCompetence(question, timeSpent)
  const isDistractor      = detectDistractorSeduction(question, studentAnswer)

  // Priority: Second-Guessing > Negative Keyword > Distractor > Illusion
  // Because: Second-Guessing is most emotionally impactful, Negative Keyword is most fixable
  if (isSecondGuessing) {
    return {
      trap: COGNITIVE_TRAPS.SECOND_GUESSING_LOOP,
      trapName: 'Second-Guessing Loop',
      icon: '🔄',
      severity: 'CRITICAL',
      headline: 'Your first instinct was correct. You talked yourself out of it.',
      explanation: 'You selected the correct answer initially, then changed it under pressure. This is the most costly mistake in NEET — you lost +4 marks AND got -1 negative. This happened because test anxiety triggered over-analysis of a question you already knew.',
      whatHappened: 'Brain saw familiar concept → selected correct answer → anxiety said "am I sure?" → read options again → doubt crept in → changed to wrong option.',
      fixAdvice: 'Rule: Never change an answer unless you can identify a specific factual reason why your first choice is wrong. Feeling uncertain is NOT a reason to change. Trust your first instinct — it is right 67% of the time when you second-guess yourself.',
      scoreImpact: 5,
      timeWasted: '30-60 seconds of overthinking that made things worse',
    }
  }

  if (isNegativeKeyword) {
    const keyword = NEGATIVE_KEYWORDS.find(kw =>
      (question.question || '').toLowerCase().includes(kw)
    )
    return {
      trap: COGNITIVE_TRAPS.NEGATIVE_KEYWORD_MISS,
      trapName: 'Negative Keyword Miss',
      icon: '⚠️',
      severity: 'HIGH',
      headline: `You missed the word "${keyword?.toUpperCase()}" in the question.`,
      explanation: `The question asked for the ${keyword?.toUpperCase()} option. You identified a correct fact and selected it — but the question was asking for the opposite. NEET uses ${keyword?.toUpperCase()} questions in 15-20% of Biology and 10% of Chemistry. Missing this one word costs you the entire question.`,
      whatHappened: 'Skimmed question → saw familiar statements → selected the true/correct one → did not notice the question asked for the FALSE/INCORRECT one.',
      fixAdvice: 'Before reading options, always circle or underline NOT / EXCEPT / FALSE / INCORRECT in the question. Make this a physical habit during mock tests. In NEET, read the last line of the question before reading the statements.',
      scoreImpact: 5,
      timeWasted: 'Under 30 seconds — classic rushing error',
    }
  }

  if (isDistractor) {
    return {
      trap: COGNITIVE_TRAPS.DISTRACTOR_SEDUCTION,
      trapName: 'Distractor Seduction',
      icon: '🪤',
      severity: 'HIGH',
      headline: 'You picked the option NEET specifically designed to trap students.',
      explanation: 'NEET question setters deliberately design one option that is almost correct — it contains most of the right information but has one specific wrong detail. Students who half-know the concept pick this distractor. Students who know it precisely pick the correct answer.',
      whatHappened: 'Saw an option that contained familiar keywords → assumed it was correct → did not check the specific detail that makes it wrong.',
      fixAdvice: 'For every option you consider, ask: "What specific part of this could be wrong?" NEET distractors are always wrong in one specific fact — a wrong value, a wrong enzyme name, a wrong stage. If you cannot identify the exact error, you are guessing.',
      scoreImpact: 4,
      timeWasted: '20-40 seconds on a question you almost knew',
    }
  }

  if (isIllusion) {
    return {
      trap: COGNITIVE_TRAPS.ILLUSION_OF_COMPETENCE,
      trapName: 'Illusion of Competence',
      icon: '🧠',
      severity: 'MEDIUM',
      headline: 'You recognised the topic but did not fully recall the concept.',
      explanation: `You answered this ${question.difficulty || 'medium'} question in ${timeSpent ? timeSpent + ' seconds' : 'very little time'}. Your brain recognised the topic as familiar and took a shortcut — selecting an option that felt right without fully processing all four options. This is the "illusion of competence" trap: recognising something is NOT the same as knowing it precisely.`,
      whatHappened: 'Saw topic → brain said "I know this" → read first option that matched memory → selected it → did not read remaining options carefully.',
      fixAdvice: 'Spend a minimum of 45 seconds on every medium question and 75 seconds on every hard question in NEET. Always read ALL four options before selecting, even if you are sure. The correct option often looks similar to the one you initially thought was right.',
      scoreImpact: 4,
      timeWasted: `You answered in ${timeSpent}s. The correct answer needed ${TIME_THRESHOLDS[question.difficulty || 'medium']}s of reading time minimum.`,
    }
  }

  // No specific trap detected — genuine knowledge gap
  return {
    trap: null,
    trapName: 'Concept Knowledge Gap',
    icon: '📚',
    severity: 'MEDIUM',
    headline: 'This concept needs to be revised from NCERT.',
    explanation: 'This appears to be a genuine knowledge gap — the concept was not in your revision yet, or the specific NCERT detail was not memorised. This is the most fixable type of error.',
    whatHappened: 'The exact fact tested in this question was not in your active memory at exam time.',
    fixAdvice: 'Open the NCERT reference below. Read the exact paragraph. Then complete all 10 re-teaching formats to lock this into long-term memory. Schedule it for spaced repetition at 48 hours, 7 days, and 21 days.',
    scoreImpact: 4,
    timeWasted: 'N/A — knowledge gap, not a trap',
  }
}

// ── SCORE IMPACT CALCULATOR ───────────────────────────────────────────────────
// Given a list of trap detections across a full test, calculates total
// recoverable marks — i.e. marks lost to fixable traps not knowledge gaps
export function calculateRecoverableMarks(trapResults = []) {
  const recovered = trapResults.filter(r => r.trap !== null)
  const totalRecoverable = recovered.length * 5 // +4 correct + -1 wrong = 5 mark swing
  const byTrap = {}
  recovered.forEach(r => {
    if (!byTrap[r.trapName]) byTrap[r.trapName] = 0
    byTrap[r.trapName]++
  })
  return {
    totalRecoverable,
    byTrap,
    message: totalRecoverable > 0
      ? `You lost ${totalRecoverable} marks to fixable cognitive traps — not knowledge gaps. These marks are completely recoverable.`
      : 'Most wrong answers were genuine knowledge gaps. Focus on NCERT revision.',
    breakdown: Object.entries(byTrap).map(([trap, count]) => ({
      trap,
      count,
      marksLost: count * 5,
    })).sort((a, b) => b.marksLost - a.marksLost),
  }
}

// ── TRAP SUMMARY FOR RESULTS PAGE HEADER ─────────────────────────────────────
// Returns a single emotionally resonant statement for the top of the results page
export function getTrapSummaryStatement(trapResults = [], totalWrong = 0) {
  const fixable = trapResults.filter(r => r.trap !== null).length
  const recoverable = fixable * 5
  if (fixable === 0) {
    return `All ${totalWrong} wrong answers were genuine knowledge gaps. Your revision plan is below.`
  }
  if (fixable >= totalWrong * 0.5) {
    return `${fixable} of your ${totalWrong} wrong answers were cognitive traps — not knowledge gaps. You already know this material. You lost ${recoverable} marks that were fully yours.`
  }
  return `${fixable} wrong answers were cognitive traps costing you ${recoverable} marks. Fix the trap first, then fix the knowledge gaps.`
}
