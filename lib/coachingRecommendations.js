// Coaching recommendations: per-exam course catalogue with topic alignment.
// Used by the recommendation engine + free-trial modal + lead export.

export const COURSES = {
  upsc: [
    { course: 'UPSC CSE Foundation 2026', educator: 'Mudit Gupta', covers: ['Polity','History','Geography','Economy'], price: '₹4,999/mo', joined: 32400, avgGain: 28, url: 'https://unacademy.com/goal/upsc-civil-services-examination-iaspcs/KSCGY' },
    { course: 'Polity Crash Course', educator: 'Tirthankar Roychowdhary', covers: ['Polity','Fundamental Rights','Parliament'], price: '₹1,499', joined: 18200, avgGain: 14, url: 'https://unacademy.com/store/courses/upsc' },
    { course: 'Indian Economy Booster', educator: 'Sanjeev Verma', covers: ['Economy','GDP','RBI','Banking'], price: '₹1,999', joined: 11500, avgGain: 18, url: 'https://unacademy.com/store/courses/upsc' },
    { course: 'Environment & Ecology', educator: 'Pratik Nayak', covers: ['Environment','Biodiversity','Climate Change'], price: '₹999', joined: 9800, avgGain: 12, url: 'https://unacademy.com/store/courses/upsc' },
    { course: 'Daily Current Affairs', educator: 'Sanya Chaudhary', covers: ['Current Affairs'], price: 'Free', joined: 45000, avgGain: 9, url: 'https://unacademy.com/store/courses/upsc' },
  ],
  neet: [
    { course: 'NEET Saarthi 2026', educator: 'Dr. Anand Mani', covers: ['Physics','Chemistry','Biology'], price: '₹5,499/mo', joined: 50200, avgGain: 42, url: 'https://unacademy.com/goal/neet-ug/YOTUH' },
    { course: 'Organic Chemistry Master', educator: 'Dr. Rishi Kumar', covers: ['Organic Chemistry','Chemistry'], price: '₹1,999', joined: 22100, avgGain: 34, url: 'https://unacademy.com/store/courses/neet' },
    { course: 'NEET Biology Express', educator: 'Garima Goel', covers: ['Biology','Botany','Zoology'], price: '₹1,499', joined: 30500, avgGain: 28, url: 'https://unacademy.com/store/courses/neet' },
    { course: 'Physics Concept Booster', educator: 'Vipin Sharma', covers: ['Physics','Mechanics','Modern Physics'], price: '₹2,499', joined: 15700, avgGain: 22, url: 'https://unacademy.com/store/courses/neet' },
  ],
  jee: [
    { course: 'JEE Lakshya 2026', educator: 'Nishant Vora', covers: ['Maths','Physics','Chemistry'], price: '₹5,999/mo', joined: 60100, avgGain: 38, url: 'https://unacademy.com/goal/jee-main-advanced/TMUVD' },
    { course: 'Calculus Booster', educator: 'Ashish Agarwal', covers: ['Maths','Calculus'], price: '₹1,799', joined: 14900, avgGain: 16, url: 'https://unacademy.com/store/courses/jee' },
    { course: 'JEE Physics Rapid', educator: 'Jayant Nagda', covers: ['Physics','Mechanics','Optics'], price: '₹2,499', joined: 24100, avgGain: 21, url: 'https://unacademy.com/store/courses/jee' },
  ],
  jkpsc: [
    { course: 'JKPSC KAS Foundation', educator: 'Faisal Showkat', covers: ['J&K GK','Polity','History'], price: '₹2,999/mo', joined: 5100, avgGain: 19, url: 'https://unacademy.com/store/courses/jkpsc' },
    { course: 'J&K History Express', educator: 'Iqbal Wani', covers: ['J&K History','Culture','Dogra Dynasty'], price: '₹999', joined: 3200, avgGain: 12, url: 'https://unacademy.com/store/courses/jkpsc' },
  ],
  jkssb: [
    { course: 'JKSSB Master Course', educator: 'Iqbal Wani', covers: ['GK','Reasoning','Maths','English'], price: '₹1,499/mo', joined: 7800, avgGain: 14, url: 'https://unacademy.com/store/courses/jkssb' },
  ],
  ssc: [
    { course: 'SSC CGL Pro Batch', educator: 'Abhinay Sharma', covers: ['Quant','Reasoning','English','GK'], price: '₹2,499/mo', joined: 28000, avgGain: 24, url: 'https://unacademy.com/store/courses/ssc' },
  ],
  banking: [
    { course: 'IBPS PO Cracker', educator: 'Aman Srivastava', covers: ['Quant','Reasoning','English'], price: '₹1,999/mo', joined: 22000, avgGain: 18, url: 'https://unacademy.com/store/courses/bank' },
  ],
}

// Match courses against student's weak topics. Returns ranked list.
export function recommendForWeakAreas(examType, weakAreas = []) {
  const all = COURSES[examType] || COURSES.upsc
  const lowered = weakAreas.map(w => String(w).toLowerCase())
  const scored = all.map(c => {
    const matches = c.covers.filter(t => lowered.some(w => w.includes(String(t).toLowerCase()) || String(t).toLowerCase().includes(w))).length
    return { ...c, matchCount: matches, score: matches * 10 + (c.avgGain || 0) }
  })
  scored.sort((a, b) => b.score - a.score)
  return scored
}

// Pick the single best course for a specific weak topic
export function bestCourseFor(examType, weakTopic) {
  const recs = recommendForWeakAreas(examType, weakTopic ? [weakTopic] : [])
  return recs[0] || (COURSES[examType] || COURSES.upsc)[0]
}
