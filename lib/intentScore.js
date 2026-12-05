// Intent scoring — pure function. Returns 0-100.
export function computeIntent(profile = {}, stats = {}) {
  let score = 0
  const tests = stats.testsTaken || 0
  if (tests >= 3) score += 20
  else if (tests >= 1) score += 10
  if (stats.belowCutoff) score += 30
  else if (stats.lastScorePct < 50) score += 20
  if (stats.activeStreakDays >= 7) score += 15
  else if (stats.activeStreakDays >= 3) score += 8
  if (stats.unacademyClicks >= 1) score += 20
  if (profile.onboardingComplete) score += 15
  return Math.min(100, score)
}

export function intentBand(score) {
  if (score >= 75) return { label: 'High Intent', tone: 'rose', subtitle: 'Hot lead — push hard' }
  if (score >= 50) return { label: 'Medium Intent', tone: 'amber', subtitle: 'Nurture with content' }
  if (score >= 25) return { label: 'Warming', tone: 'gold', subtitle: 'Keep engaged' }
  return { label: 'Cold', tone: 'forest', subtitle: 'Top of funnel' }
}
