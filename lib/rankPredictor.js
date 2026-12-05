// Pure rank-prediction logic — no ML.
// Returns { rankMin, rankMax, totalCandidates, percentile, message, band }

export function predictRank({ examType, score, totalQuestions, sectionScores }) {
  const exam = String(examType || '').toLowerCase();
  const pct = totalQuestions ? (score / totalQuestions) * 100 : 0;

  // For NEET/JEE the raw number maps approximately to typical scores.
  if (exam === 'upsc') {
    const total = 950000;
    let r;
    // score is on 100 questions, scale to /200 to match UPSC convention
    const s200 = totalQuestions ? (score / totalQuestions) * 200 : score;
    if (s200 > 120) r = { min: 1000, max: 5000 };
    else if (s200 >= 110) r = { min: 5000, max: 15000 };
    else if (s200 >= 98) r = { min: 15000, max: 40000 };
    else if (s200 >= 85) r = { min: 40000, max: 100000 };
    else r = { min: 100000, max: 300000 };
    return finish(r, total, pct, 'upsc');
  }
  if (exam === 'neet') {
    const total = 2000000;
    const s720 = totalQuestions ? (score / totalQuestions) * 720 : score;
    let r;
    if (s720 > 650) r = { min: 1, max: 5000 };
    else if (s720 >= 600) r = { min: 5000, max: 20000 };
    else if (s720 >= 550) r = { min: 20000, max: 60000 };
    else if (s720 >= 500) r = { min: 60000, max: 150000 };
    else r = { min: 150000, max: 600000 };
    return finish(r, total, pct, 'neet');
  }
  if (exam === 'jee') {
    const total = 1000000;
    let r;
    const percentile = pct; // treat raw pct as JEE percentile for MVP
    if (percentile > 99) r = { min: 1, max: 10000 };
    else if (percentile >= 97) r = { min: 10000, max: 30000 };
    else if (percentile >= 93) r = { min: 30000, max: 70000 };
    else r = { min: 70000, max: 300000 };
    return finish(r, total, pct, 'jee');
  }
  if (exam === 'jkpsc' || exam === 'jkssb') {
    const total = 300000;
    let r;
    if (pct > 80) r = { min: 100, max: 2000 };
    else if (pct >= 70) r = { min: 2000, max: 8000 };
    else if (pct >= 55) r = { min: 8000, max: 25000 };
    else if (pct >= 40) r = { min: 25000, max: 80000 };
    else r = { min: 80000, max: 200000 };
    return finish(r, total, pct, exam);
  }
  // banking / ssc / default
  const total = 500000;
  let r;
  if (pct > 85) r = { min: 500, max: 5000 };
  else if (pct >= 70) r = { min: 5000, max: 20000 };
  else if (pct >= 55) r = { min: 20000, max: 70000 };
  else if (pct >= 40) r = { min: 70000, max: 200000 };
  else r = { min: 200000, max: 450000 };
  return finish(r, total, pct, exam || 'general');
}

function finish(r, total, percentile, exam) {
  const band = r.max <= 5000 ? 'Top Rank' : r.max <= 20000 ? 'Excellent' : r.max <= 70000 ? 'Good' : r.max <= 150000 ? 'Needs Work' : 'Build Foundations';
  const message = `Based on your performance, your expected ${exam.toUpperCase()} rank is between ${r.min.toLocaleString('en-IN')} and ${r.max.toLocaleString('en-IN')} out of ${total.toLocaleString('en-IN')} candidates.`;
  return { rankMin: r.min, rankMax: r.max, totalCandidates: total, percentile: Math.round(percentile * 10) / 10, message, band };
}
