// EduBridge cognitive labels + fact sheet. Pure functions, no dependencies. Run on the SERVER only.
// Input per question (one attempt):
// { id, subject, chapter, status: 'correct'|'wrong'|'skipped', visited: bool, timeSec: number,
//   confidence: 'sure'|'unsure'|'guess'|null, firstChoiceCorrect: bool, changes: number,
//   chosenIndex: number|null, answeredAtSec?: number (seconds since test start) }
export const CFG = { rushedSec: 20, luckySec: 10, struggledSec: 120, marksRight: 4, marksWrong: -1, lastWindowSec: 30 * 60 };

export function labelAnswer(a, cfg = CFG) {
  const conf = a.confidence ?? null;
  if (a.status === "skipped") return a.visited ? "avoided" : "not_attempted";
  if (a.status === "wrong") {
    if (a.firstChoiceCorrect) return "second_guessed";   // had it right, changed to wrong
    if (conf === "sure") return "misconception";          // confident and wrong: a false belief
    if (a.timeSec < cfg.rushedSec) return "rushed";
    if (a.timeSec > cfg.struggledSec) return "struggled";
    return "knowledge_gap";
  }
  // correct
  if (conf === "guess" || a.timeSec < cfg.luckySec) return "lucky";
  if (conf === "unsure" || a.timeSec > cfg.struggledSec || a.changes > 0) return "fragile";
  return "mastered";
}

export const LABEL_TEXT = {
  mastered: "You knew this and were sure. Keep it warm with light revision.",
  fragile: "Right, but not solid (unsure, slow or changed). Revise this soon.",
  lucky: "Right, but it looks like a guess or a very fast click. Don't count it as known.",
  misconception: "You were sure and wrong. This is a false belief, so re-learn it, don't just re-practise.",
  rushed: "Wrong and very fast. Slow down and read the question fully.",
  struggled: "Wrong after a long time. The concept itself is missing. Study it from the NCERT chapter.",
  knowledge_gap: "Wrong at normal pace without confidence. A gap in this concept.",
  second_guessed: "Your first answer was right and you changed it. Trust your first instinct unless you find a clear error.",
  avoided: "You opened it and left it. Practise this type under time.",
  not_attempted: "Not attempted.",
};

export function marksFor(a, cfg = CFG) {
  return a.status === "correct" ? cfg.marksRight : a.status === "wrong" ? cfg.marksWrong : 0;
}
// marks that were available but not earned: wrong = 4 not gained + 1 lost = 5, skipped = 4
export function marksLost(a, cfg = CFG) {
  return a.status === "wrong" ? cfg.marksRight - cfg.marksWrong : a.status === "skipped" ? cfg.marksRight : 0;
}

const ISSUES = ["misconception", "struggled", "knowledge_gap", "rushed", "second_guessed", "avoided", "lucky", "fragile"];

export function buildFactSheet(answers, cfg = CFG) {
  const labelled = answers.map(a => ({ ...a, label: labelAnswer(a, cfg), lost: marksLost(a, cfg), marks: marksFor(a, cfg) }));
  const confKnown = labelled.some(a => a.confidence);
  const mk = () => ({ total: 0, correct: 0, wrong: 0, skipped: 0, marks: 0, marksLost: 0, labels: {}, timeSec: 0 });
  const add = (o, a) => {
    o.total++; o[a.status]++; o.marks += a.marks; o.marksLost += a.lost; o.timeSec += a.timeSec || 0;
    o.labels[a.label] = (o.labels[a.label] || 0) + 1;
  };
  const bySubject = {}, byChapter = {}, overall = mk();
  for (const a of labelled) {
    add(overall, a);
    add((bySubject[a.subject] ??= mk()), a);
    add((byChapter[`${a.subject}|${a.chapter}`] ??= { subject: a.subject, chapter: a.chapter, ...mk() }), a);
  }
  const chapters = Object.values(byChapter).map(c => {
    const attempted = c.correct + c.wrong;
    const accuracy = attempted ? Math.round((100 * c.correct) / attempted) : null;
    const dominantIssue = ISSUES.map(l => [l, c.labels[l] || 0]).sort((x, y) => y[1] - x[1])[0];
    return { ...c, accuracy, dominantIssue: dominantIssue[1] > 0 ? dominantIssue[0] : null,
      falseStrength: (c.labels.lucky || 0) >= 2 && (accuracy ?? 0) >= 60 };
  }).sort((a, b) => b.marksLost - a.marksLost);

  const wrongs = labelled.filter(a => a.status === "wrong");
  const times = labelled.filter(a => a.timeSec > 0).map(a => a.timeSec);
  const timing = {
    avgSecPerQuestion: times.length ? Math.round(times.reduce((s, t) => s + t, 0) / times.length) : null,
    overTwoMinutes: labelled.filter(a => a.timeSec > 120).length,
    wrongUnderTwentySec: wrongs.filter(a => a.timeSec < cfg.rushedSec).length,
    answersChangedRightToWrong: labelled.filter(a => a.label === "second_guessed").length,
  };
  // last-30-minutes accuracy, only if answeredAtSec was captured
  let lastWindow = null;
  const withAt = labelled.filter(a => typeof a.answeredAtSec === "number" && a.status !== "skipped");
  if (withAt.length) {
    const end = Math.max(...withAt.map(a => a.answeredAtSec));
    const late = withAt.filter(a => a.answeredAtSec >= end - cfg.lastWindowSec), early = withAt.filter(a => a.answeredAtSec < end - cfg.lastWindowSec);
    const acc = xs => (xs.length ? Math.round((100 * xs.filter(a => a.status === "correct").length) / xs.length) : null);
    lastWindow = { lastWindowAccuracy: acc(late), earlierAccuracy: acc(early), lastWindowAttempts: late.length };
  }
  return {
    confidenceCaptured: confKnown,
    overall: { score: overall.marks, correct: overall.correct, wrong: overall.wrong, skipped: overall.skipped, marksLost: overall.marksLost, labels: overall.labels },
    subjects: Object.entries(bySubject).map(([name, s]) => ({ name, ...s, accuracy: s.correct + s.wrong ? Math.round((100 * s.correct) / (s.correct + s.wrong)) : null })),
    topChapters: chapters.slice(0, 3), chapters, timing, lastWindow,
  };
}

// Reject any AI reply that quotes a number not found in the fact sheet.
export function verifyNumbers(aiJson, facts, extraAllowed = []) {
  const allowed = new Set(extraAllowed.map(String));
  (function walk(o) {
    if (typeof o === "number") allowed.add(String(Math.round(o)));
    else if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === "object") Object.values(o).forEach(walk);
  })(facts);
  [1, 2, 3, 5, 7, 10, 20, 30, 45, 60, 90, 120, 180].forEach(n => allowed.add(String(n))); // plan/time constants
  const bad = [];
  (function scan(o) {
    if (typeof o === "string") for (const m of o.matchAll(/\d+(?:\.\d+)?/g)) { if (!allowed.has(String(Math.round(+m[0])))) bad.push(m[0]); }
    else if (Array.isArray(o)) o.forEach(scan);
    else if (o && typeof o === "object") Object.values(o).forEach(scan);
  })(aiJson);
  return { ok: bad.length === 0, unknownNumbers: [...new Set(bad)] };
}
