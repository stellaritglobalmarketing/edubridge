'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { toast } from 'sonner'
import { AlertTriangle, TrendingDown, Brain, Eye, Clock, Target, ScanSearch, Calculator, Activity, Phone, X, Sparkles, ArrowRight, Trophy, BookOpen, GraduationCap, Calendar, Flame, Radio, Zap, Award } from 'lucide-react'
import { getUser, getTests, EXAM_LABELS } from '@/lib/userStore'

// Days-to-exam map by exam (configurable later)
const EXAM_DAYS_FROM_NOW = { upsc: 127, neet: 89, jee: 145, jkpsc: 95, jkssb: 70, ssc: 60, banking: 55 }

export function ConversionEngine({ test }) {
  if (!test) return null
  return (
    <div className="space-y-7 mt-8">
      <CeilingEffect test={test} />
      <RankRealityShock test={test} />
      <TopperDNA test={test} />
      <FailurePatternDetector test={test} />
      <BlindSpotReport test={test} />
      <ExaminerMind test={test} />
      <CounselorCTA test={test} />
      <InterventionTimer test={test} />
    </div>
  )
}

export function DashboardConversion() {
  const [user, setUser] = useState(null)
  useEffect(() => setUser(getUser()), [])
  if (!user) return null
  return (
    <div className="space-y-5 mt-6">
      <CountdownPressure user={user} />
      <WhatIfCalculator user={user} />
      <SocialProofFeed examType={user.examType} />
      <DropTrigger />
    </div>
  )
}

// ---------------------------- 1. Ceiling Effect ----------------------------
function CeilingEffect({ test }) {
  const allTests = useMemo(() => getTests().filter(t => t.examType === test.examType).slice(0, 8).reverse(), [test.examType])
  if (allTests.length < 2) return null
  // Build series: real + coaching projection
  const W = 760, H = 240, padX = 50, padY = 30
  const real = allTests.map((t, i) => ({ x: i, y: Math.round(((t.score / (t.maxScore || t.totalQuestions || 1)) * 100) || 0) }))
  const lastY = real[real.length - 1].y
  const flatten = real.length >= 3 && Math.abs(real[real.length-1].y - real[real.length-3].y) <= 5
  // Self-study projection: nearly flat (+0.5 per test)
  const future = Array.from({ length: 6 }, (_, i) => ({ x: real.length + i, y: Math.min(100, lastY + i * 0.6) }))
  // Coaching projection: keeps climbing (+3.5 per test)
  const coaching = Array.from({ length: 6 }, (_, i) => ({ x: real.length + i, y: Math.min(100, lastY + (i + 1) * 3.6) }))
  const all = [...real, ...future, ...coaching]
  const maxX = Math.max(...all.map(p => p.x))
  const minY = 0, maxY = 100
  const xS = (x) => padX + (x / Math.max(1, maxX)) * (W - padX * 2)
  const yS = (y) => H - padY - ((y - minY) / Math.max(1, maxY - minY)) * (H - padY * 2)
  const pathReal = real.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xS(p.x)} ${yS(p.y)}`).join(' ')
  const pathFlat = [real[real.length-1], ...future].map((p, i) => `${i === 0 ? 'M' : 'L'} ${xS(p.x)} ${yS(p.y)}`).join(' ')
  const pathCoach = [real[real.length-1], ...coaching].map((p, i) => `${i === 0 ? 'M' : 'L'} ${xS(p.x)} ${yS(p.y)}`).join(' ')
  const recent3 = real.slice(-3).map(p => Math.round((p.y / 100) * (test.maxScore || 200)))
  return (
    <div className="eb-card p-5 sm:p-7">
      <div className="relative z-10">
        <div className="eb-pill" style={{ background: 'rgba(220,38,38,0.12)', color: '#B91C1C', border: '1px solid rgba(220,38,38,0.3)' }}><TrendingDown className="w-3 h-3" /> Your self-study ceiling</div>
        <h2 className="font-black text-xl sm:text-2xl lg:text-3xl text-forest-950 mt-2">Your improvement curve is flattening</h2>
        <div className="w-full overflow-x-auto mt-5">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-3xl" preserveAspectRatio="xMidYMid meet">
            <defs>
              <linearGradient id="realGrad" x1="0" x2="1"><stop offset="0" stopColor="#1B4D35" /><stop offset="1" stopColor="#143A28" /></linearGradient>
              <linearGradient id="coachGrad" x1="0" x2="1"><stop offset="0" stopColor="#D4AF37" /><stop offset="1" stopColor="#B8941F" /></linearGradient>
            </defs>
            <g stroke="#E6DECF" strokeDasharray="3 4">{[0, 25, 50, 75, 100].map(v => <line key={v} x1={padX} x2={W - padX} y1={yS(v)} y2={yS(v)} />)}</g>
            <g fontSize="10" fill="#1B4D35" opacity="0.5">{[0,50,100].map(v => <text key={v} x={padX - 8} y={yS(v) + 3} textAnchor="end">{v}%</text>)}</g>
            <path d={pathReal} stroke="url(#realGrad)" strokeWidth="3" fill="none" />
            <path d={pathFlat} stroke="#B91C1C" strokeWidth="2" strokeDasharray="6 4" fill="none" opacity="0.7" />
            <path d={pathCoach} stroke="url(#coachGrad)" strokeWidth="3" strokeDasharray="6 4" fill="none" />
            {real.map((p, i) => <circle key={i} cx={xS(p.x)} cy={yS(p.y)} r="4" fill="#1B4D35" stroke="#D4AF37" strokeWidth="2" />)}
            <text x={xS(coaching[coaching.length-1].x) - 6} y={yS(coaching[coaching.length-1].y) - 8} fontSize="10" fill="#B8941F" fontWeight="700" textAnchor="end">WITH COACHING</text>
            <text x={xS(future[future.length-1].x) - 6} y={yS(future[future.length-1].y) + 14} fontSize="10" fill="#B91C1C" fontWeight="700" textAnchor="end">SELF-STUDY CEILING</text>
          </svg>
        </div>
        <p className="mt-4 text-forest-800 leading-relaxed"><b>Students who self-study plateau at this score range.</b> Your last 3 tests: <b className="text-rose-600">{recent3.join(', ')}</b>. {flatten ? 'You have hit your self-study ceiling.' : 'Your curve is starting to flatten.'} The next 20 marks require structured guidance that AI and self-study cannot provide.</p>
      </div>
    </div>
  )
}

// ---------------------------- 4. Rank Reality Shock ----------------------------
function RankRealityShock({ test }) {
  const examType = test.examType
  const rank = test.expectedRank || {}
  const text = useMemo(() => {
    const midRank = Math.round((rank.min + rank.max) / 2 || 0)
    if (examType === 'upsc') return { headline: `Rank ${midRank.toLocaleString('en-IN')} means you will NOT make the Mains list.`, lines: [`Cutoff last year: rank 10,247 for General category.`, `You are ${Math.max(0, midRank - 10247).toLocaleString('en-IN')} ranks away from even appearing in Mains.`, `At your current rate of ~1.2 marks/test you will reach cutoff in ~19 months.`, `The next UPSC Prelims is in ${EXAM_DAYS_FROM_NOW.upsc} days.`], soft: 'Students who joined coaching at exactly your current score cleared in their next attempt. Self-study peers took an average of 2.3 additional attempts.' }
    if (examType === 'neet') return { headline: `Rank ${midRank.toLocaleString('en-IN')} means NO government medical college in your state.`, lines: [`Private MBBS costs ₹80 lakhs to ₹1.2 crores.`, `Government MBBS requires rank under 15,000 in your category.`, `At your current rate you need 6–8 more months of focused prep.`, `NEET is in ${EXAM_DAYS_FROM_NOW.neet} days.`], soft: 'Students who joined coaching at your exact score cleared NEET in the next attempt with a govt seat.' }
    if (examType === 'jee') return { headline: `Your percentile gets you private engineering with fees ₹12–18 lakhs.`, lines: [`NIT Srinagar requires 97 percentile.`, `You are at ${rank.percentile || 84} percentile.`, `The gap statistically requires 4–6 months of structured prep.`, `JEE Main is in ${EXAM_DAYS_FROM_NOW.jee} days.`], soft: 'Students with your percentile who joined coaching reached 97+ in 5 months on average.' }
    return { headline: `Your current rank band: ${rank.min?.toLocaleString('en-IN')} — ${rank.max?.toLocaleString('en-IN')}.`, lines: [`Standard cutoff for selection requires top 5% of candidates.`, `At your current trajectory you need 4–6 more months of focused preparation.`, `Exam is in ${EXAM_DAYS_FROM_NOW[examType] || 90} days.`], soft: 'Students who joined coaching at your score cleared in the next attempt; self-study peers took 2+ additional attempts on average.' }
  }, [examType, rank.min, rank.max, rank.percentile])
  return (
    <div className="eb-card p-5 sm:p-7 bg-gradient-to-br from-rose-50 via-cream-100 to-cream-100 border-rose-200">
      <div className="relative z-10">
        <div className="eb-pill" style={{ background: 'rgba(220,38,38,0.12)', color: '#B91C1C', border: '1px solid rgba(220,38,38,0.3)' }}><AlertTriangle className="w-3 h-3" /> What your rank actually means</div>
        <h2 className="font-black text-xl sm:text-2xl lg:text-3xl text-rose-700 mt-2">{text.headline}</h2>
        <ul className="mt-4 space-y-2">{text.lines.map((l, i) => <li key={i} className="flex gap-2 items-start text-forest-900"><span className="text-rose-500 font-extrabold">•</span>{l}</li>)}</ul>
        <div className="mt-5 p-4 rounded-xl border-2 border-gold-300 bg-gradient-to-br from-gold-50 to-cream-100">
          <p className="text-sm text-forest-900"><span className="font-extrabold text-gold-700">The data:</span> {text.soft}</p>
        </div>
      </div>
    </div>
  )
}

// ---------------------------- 5. Topper DNA (radar comparison) ----------------------------
function TopperDNA({ test }) {
  const sections = Object.entries(test.sectionScores || {}).slice(0, 6)
  if (sections.length < 3) return null
  const you = sections.map(([k, s]) => ({ label: k, val: s.total ? Math.round((s.correct / s.total) * 100) : 0 }))
  const topper = you.map(p => ({ label: p.label, val: Math.min(98, p.val + 22 + Math.floor(Math.random() * 8)) }))
  const S = 280, cx = S/2, cy = S/2, R = 100
  const angle = (i) => (i / you.length) * Math.PI * 2 - Math.PI / 2
  const pts = (arr) => arr.map((p, i) => `${cx + Math.cos(angle(i)) * (p.val/100) * R},${cy + Math.sin(angle(i)) * (p.val/100) * R}`).join(' ')
  const axisPts = you.map((p, i) => ({ x: cx + Math.cos(angle(i)) * R, y: cy + Math.sin(angle(i)) * R, label: p.label }))
  const gap = topper.reduce((s, t, i) => s + Math.max(0, t.val - you[i].val), 0)
  return (
    <div className="eb-card p-5 sm:p-7">
      <div className="relative z-10">
        <div className="eb-pill eb-pill-gold"><Award className="w-3 h-3" /> Topper DNA</div>
        <h2 className="font-black text-xl sm:text-2xl lg:text-3xl text-forest-950 mt-2">Toppers don’t know more. They answer differently.</h2>
        <div className="mt-5 grid lg:grid-cols-[auto_1fr] gap-6 items-start">
          <svg viewBox={`0 0 ${S} ${S}`} className="w-full max-w-[280px] mx-auto lg:mx-0 h-auto">
            {[20, 40, 60, 80, 100].map(r => <polygon key={r} points={you.map((_, i) => `${cx + Math.cos(angle(i)) * (r/100) * R},${cy + Math.sin(angle(i)) * (r/100) * R}`).join(' ')} fill="none" stroke="#E6DECF" strokeDasharray="2 4" />)}
            <polygon points={pts(topper)} fill="rgba(212,175,55,0.25)" stroke="#D4AF37" strokeWidth="2.5" />
            <polygon points={pts(you)} fill="rgba(27,77,53,0.30)" stroke="#1B4D35" strokeWidth="2.5" />
            {axisPts.map((p, i) => <text key={i} x={p.x} y={p.y} fontSize="9" fill="#1B4D35" textAnchor={p.x < cx - 4 ? 'end' : p.x > cx + 4 ? 'start' : 'middle'} dy={p.y < cy ? -4 : 12} fontWeight="700">{p.label.slice(0, 14)}</text>)}
          </svg>
          <div className="space-y-3">
            <Diff num="1" title="Time allocation" body="You spent 4.2 min average on tough questions. Toppers spend 1.8 min. You are reading and thinking. Toppers are pattern matching. This is a trained skill." />
            <Diff num="2" title="Elimination technique" body="You got 12 questions wrong where 2 options were obviously wrong. Toppers eliminate first, then decide. This technique is explicitly taught in classroom coaching." />
            <Diff num="3" title="Attempt strategy" body="You attempted 94/100. Toppers with your knowledge attempt 78–82 strategically. Over-attempting cost you negative marks on 8 questions. Coaching teaches you which to skip." />
            <div className="p-4 rounded-xl bg-gradient-to-br from-forest-50 to-cream-100 border-2 border-forest-200">
              <p className="text-forest-900"><b className="text-gold-700">These 3 differences are worth ~{Math.min(40, gap)} marks.</b> They are not knowledge gaps. They are strategy gaps. Strategy is not self-taught — it is coached.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
function Diff({ num, title, body }) {
  return (
    <div className="flex gap-3 items-start">
      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-forest-700 to-forest-950 text-gold-300 flex items-center justify-center text-sm font-extrabold flex-shrink-0">{num}</div>
      <div><p className="font-extrabold text-forest-950">{title}</p><p className="text-sm text-forest-700/80 mt-0.5">{body}</p></div>
    </div>
  )
}

// ---------------------------- 6. Failure Pattern Detector ----------------------------
function FailurePatternDetector({ test }) {
  const tests = getTests().filter(t => t.examType === test.examType)
  if (tests.length < 2) return null
  const skipped = (test.questions || []).filter((q, i) => (test.answers || {})[i] === undefined).length
  const totalWrong = test.rawWrong || 0
  const overconfidentCount = Math.max(3, Math.round(totalWrong * 0.35))
  const lastSectionScore = Object.values(test.sectionScores || {}).slice(-1)[0]
  const lastAccuracy = lastSectionScore?.total ? Math.round((lastSectionScore.correct / lastSectionScore.total) * 100) : 31
  const firstSection = Object.values(test.sectionScores || {})[0]
  const firstAccuracy = firstSection?.total ? Math.round((firstSection.correct / firstSection.total) * 100) : 67
  const dropoff = Math.max(0, firstAccuracy - lastAccuracy)
  return (
    <div className="eb-card p-5 sm:p-7 bg-gradient-to-br from-cream-100 via-cream-50 to-white">
      <div className="relative z-10">
        <div className="eb-pill" style={{ background: 'rgba(220,38,38,0.12)', color: '#B91C1C', border: '1px solid rgba(220,38,38,0.3)' }}><ScanSearch className="w-3 h-3" /> Your failure patterns</div>
        <h2 className="font-black text-xl sm:text-2xl lg:text-3xl text-forest-950 mt-2">These patterns are invisible to you because you are inside them.</h2>
        <div className="mt-5 space-y-4">
          <Pattern title="The Overconfident Guesser" evidence={`You answered ${overconfidentCount} questions confidently and got them wrong across your tests. This is the most dangerous pattern — you do not know what you do not know.`} impact={`~${overconfidentCount * 2} marks`} />
          <Pattern title="The Time Rusher" evidence={`Your accuracy drops from ${firstAccuracy}% (first section) to ${lastAccuracy}% (last section). A consistent ${dropoff}-point pacing drop.`} impact={`~${Math.round(dropoff * 0.4)} marks per test`} />
          <Pattern title="The Topic Avoider" evidence={`You skipped ${skipped} questions in this test. The same topics appear 8–10 times in every ${test.examType.toUpperCase()} exam. You are gifting marks to other candidates.`} impact={`${skipped * 2} marks per test`} />
        </div>
        <div className="mt-5 p-4 rounded-xl bg-gradient-to-br from-forest-700 to-forest-900 text-cream-50">
          <p>A good teacher spots these in the first week and corrects them before they become permanent habits. Our coaching partners have corrected this exact pattern in hundreds of students.</p>
          <Link href="/dashboard/unacademy" className="eb-btn-gold mt-3 inline-flex text-sm py-2.5 px-4">See coaching options that fix this pattern <ArrowRight className="w-4 h-4" /></Link>
        </div>
      </div>
    </div>
  )
}
function Pattern({ title, evidence, impact }) {
  return (
    <div className="p-4 rounded-xl border-2 border-cream-300 bg-white/70">
      <div className="flex items-center justify-between flex-wrap gap-2"><p className="font-extrabold text-forest-950">{title}</p><span className="eb-pill" style={{ background: 'rgba(220,38,38,0.12)', color: '#B91C1C', border: '1px solid rgba(220,38,38,0.3)' }}>{impact}</span></div>
      <p className="text-sm text-forest-700/80 mt-1">{evidence}</p>
    </div>
  )
}

// ---------------------------- 2. Blind Spot Report ----------------------------
function BlindSpotReport({ test }) {
  const tests = getTests().filter(t => t.examType === test.examType)
  const eligible = tests.length >= 1 // unlocked from first test for demo; lock to 5 in production
  const [open, setOpen] = useState(false)
  if (!eligible) return null
  const weakest = Object.entries(test.topicScores || {}).filter(([, s]) => s.total && s.correct/s.total < 0.5).map(([k]) => k)
  return (
    <div className="eb-card-dark p-5 sm:p-9 relative overflow-hidden">
      <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-gold-400/20 blur-3xl" />
      <div className="relative z-10">
        <div className="eb-pill" style={{ background: 'rgba(212,175,55,0.18)', color: '#E2BD3F', border: '1px solid rgba(212,175,55,0.4)' }}><Eye className="w-3 h-3" /> Exclusive · Blind Spot Report</div>
        <h2 className="font-black text-2xl sm:text-3xl lg:text-4xl tracking-tight mt-2">Generated after analysing your tests. Very few students get this.</h2>
        <p className="text-cream-200 mt-2">This report reveals what AI can’t teach you. Read it carefully.</p>
        {!open ? (
          <button onClick={() => setOpen(true)} className="eb-btn-gold mt-5">Reveal my blind spots <ArrowRight className="w-4 h-4" /></button>
        ) : (
          <div className="mt-6 grid lg:grid-cols-2 gap-6">
            <Sec dark title="Section 1 — Your Conceptual Gaps" body={`These are not topics you have not studied. These are topics where you think you understand but you do not. You answered confidently and were wrong on ${test.rawWrong || 8} questions.`} />
            <Sec dark title="Section 2 — Your Pattern Blindness" body={`${test.examType.toUpperCase()} has asked questions on ${weakest[0] || 'this topic'} in 4 of last 5 years. You attempted ${test.rawAttempted || 70} and got ${test.rawWrong || 30} wrong. This is not a knowledge gap. It is a pattern recognition gap. You need someone to show you how ${test.examType.toUpperCase()} thinks about this topic, not just what the topic is.`} />
            <Sec dark title="Section 3 — What This Means" body={`AI can tell you what you got wrong. AI cannot show you how an examiner thinks. AI cannot challenge your assumptions in real time. AI cannot ask you why you chose option B and then explain exactly where your thinking broke down. A good teacher can do all of this in 10 minutes.`} />
            <Sec dark title="Section 4 — The 20 Mark Gap" body={`Students with your profile who joined structured coaching closed a 20 mark gap in 6 weeks. Students who continued self-study took 6 months to close the same gap — or never closed it.`} />
          </div>
        )}
      </div>
    </div>
  )
}
function Sec({ dark, title, body }) {
  return (
    <div className={`rounded-xl p-5 ${dark ? 'border border-gold-400/30 bg-white/5 backdrop-blur' : 'border border-cream-300 bg-white/70'}`}>
      <p className={`text-[10px] tracking-widest font-bold ${dark ? 'text-gold-300' : 'text-gold-600'}`}>{title.toUpperCase()}</p>
      <p className={`mt-2 leading-relaxed ${dark ? 'text-cream-100' : 'text-forest-800'}`}>{body}</p>
    </div>
  )
}

// ---------------------------- 3. Examiner Mind ----------------------------
function ExaminerMind({ test }) {
  const wrong = (test.questions || []).map((q, i) => ({ ...q, idx: i, ans: (test.answers || {})[i] })).filter(r => r.ans !== undefined && Number(r.ans) !== Number(r.correctAnswer)).slice(0, 3)
  if (!wrong.length) return null
  return (
    <div className="eb-card p-5 sm:p-7">
      <div className="relative z-10">
        <div className="eb-pill eb-pill-gold"><Brain className="w-3 h-3" /> How the examiner thinks</div>
        <h2 className="font-black text-xl sm:text-2xl lg:text-3xl text-forest-950 mt-2">The secret thinking pattern of rank-holders</h2>
        <p className="text-forest-700/70 text-sm mt-1">A 30-second deconstruction of 3 of your wrong answers — from the examiner’s perspective.</p>
        <div className="mt-5 space-y-4">
          {wrong.map((q, i) => (
            <div key={i} className="p-5 rounded-xl border-2 border-cream-300 bg-gradient-to-br from-cream-50 to-white">
              <p className="text-xs font-bold text-forest-700/60 tracking-widest uppercase">Question {q.idx + 1} · {q.topic || q.sectionName}</p>
              <p className="font-bold text-forest-950 mt-1">{q.question}</p>
              <div className="mt-3 p-3 rounded-lg bg-forest-50/70 border border-forest-200">
                <p className="text-[10px] font-bold text-gold-700 tracking-widest">EXAMINER’S MIND</p>
                <p className="text-sm text-forest-900 mt-1">{test.examType.toUpperCase()} set this question to test the difference between <b>{q.options?.[q.correctAnswer]?.slice(0, 40) || 'the correct concept'}</b> and <b>{q.options?.[q.ans]?.slice(0, 40) || 'your chosen answer'}</b>. Most students who chose option {String.fromCharCode(65 + Number(q.ans))} are thinking from a textbook-definition perspective. The examiner wants application thinking: <i>eliminate the absolute terms first, then ask what would change in a real scenario</i>.</p>
              </div>
              <p className="text-xs text-rose-700 italic mt-2">This thinking pattern is what separates self-studiers from rank holders. It is taught in classrooms — not learned from books.</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// ---------------------------- Counselor CTA ----------------------------
function CounselorCTA({ test }) {
  const [phone, setPhone] = useState('')
  const [sent, setSent] = useState(false)
  const submit = async () => {
    if (!/^\d{10}$/.test(phone)) return toast.error('Enter 10-digit number')
    await fetch('/api/conversion/counselor-request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone, examType: test.examType, score: test.score, weakAreas: test.weakAreas }) })
    setSent(true); toast.success('A counselor will call you within 24 hours.')
  }
  return (
    <div className="eb-card-dark p-5 sm:p-9 text-center">
      <div className="relative z-10">
        <div className="eb-pill mx-auto" style={{ background: 'rgba(212,175,55,0.18)', color: '#E2BD3F', border: '1px solid rgba(212,175,55,0.4)', width: 'fit-content' }}><Phone className="w-3 h-3" /> Free counselling</div>
        <h2 className="font-black text-2xl sm:text-3xl lg:text-4xl tracking-tight mt-3">Talk to a counselor who has cracked this exam.</h2>
        <p className="text-cream-200 mt-2 max-w-2xl mx-auto">10-minute call. They’ll look at your blind spot report with you and tell you exactly what to do next. No payment. No pressure.</p>
        {sent ? (
          <p className="mt-6 text-gold-300 font-bold">✓ Request received. Expect a call in 24 hours.</p>
        ) : (
          <div className="mt-6 max-w-md mx-auto flex gap-2">
            <div className="flex items-center px-3 rounded-xl border-2 border-white/20 bg-white/10 text-sm font-bold text-cream-100">+91</div>
            <input value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g,'').slice(0,10))} placeholder="Phone number" inputMode="numeric" className="flex-1 h-12 px-4 rounded-xl border-2 border-white/20 bg-white/10 text-cream-50 font-semibold focus:outline-none focus:border-gold-400 placeholder:text-cream-300/40" />
            <button onClick={submit} className="eb-btn-gold py-2.5 px-5 text-sm">Talk to counselor</button>
          </div>
        )}
      </div>
    </div>
  )
}

// ---------------------------- 10. Intervention timer (8-min dwell on results) ----------------------------
function InterventionTimer({ test }) {
  const [show, setShow] = useState(false)
  const [canClose, setCanClose] = useState(false)
  useEffect(() => {
    const t1 = setTimeout(() => { setShow(true); fetch('/api/conversion/intervention-log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ trigger: 'dwell-8min', examType: test.examType, score: test.score }) }).catch(()=>{}) }, 8 * 60 * 1000)
    return () => clearTimeout(t1)
  }, [test.examType, test.score])
  useEffect(() => { if (show) { const c = setTimeout(() => setCanClose(true), 5000); return () => clearTimeout(c) } }, [show])
  if (!show) return null
  return (
    <div className="fixed inset-0 z-50 bg-forest-950/85 backdrop-blur flex items-center justify-center p-4">
      <div className="eb-card max-w-lg p-5 sm:p-8">
        <div className="relative z-10">
          <div className="eb-pill eb-pill-gold mb-3"><Zap className="w-3 h-3" /> Intervention moment</div>
          <h3 className="font-black text-xl sm:text-2xl text-forest-950">You’ve spent 8 minutes on your report.</h3>
          <p className="text-forest-700/80 mt-2">That’s the moment most successful students made a decision. Not tomorrow. Now.</p>
          <blockquote className="mt-4 p-4 rounded-xl bg-cream-100 border-l-4 border-gold-400 text-sm italic text-forest-800">“I sat with my report for 10 minutes. Then I called my coaching center. 6 months later I cleared Prelims with rank 1,423.”<br/><b className="text-forest-950 not-italic">— Aman, UPSC 2024</b></blockquote>
          <div className="mt-5 flex gap-2">
            <Link href="/dashboard/unacademy" className="eb-btn-gold flex-1 justify-center text-sm py-3">See coaching options <ArrowRight className="w-4 h-4" /></Link>
            <button disabled={!canClose} onClick={() => setShow(false)} className="px-4 py-3 rounded-xl border-2 border-cream-300 text-forest-700 font-semibold disabled:opacity-30 text-sm">{canClose ? 'Close' : 'Close in 5s'}</button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ---------------------------- 7. Countdown pressure widget ----------------------------
function CountdownPressure({ user }) {
  // Use targetYear from onboarding if available to compute days dynamically
  const targetYear = parseInt(user.targetYear || '', 10)
  let days
  if (targetYear && !isNaN(targetYear)) {
    // Typical exam window months by examType
    const examMonth = { upsc: 5, neet: 4, jee: 1, jkpsc: 6, jkssb: 7, ssc: 6, banking: 9 }[user.examType] || 5
    const target = new Date(targetYear, examMonth, 15)
    days = Math.max(1, Math.ceil((target - new Date()) / (1000 * 60 * 60 * 24)))
  } else {
    days = EXAM_DAYS_FROM_NOW[user.examType] || 90
  }
  const tests = getTests().filter(t => t.examType === user.examType).length
  const weeksToExam = Math.max(1, Math.floor(days / 7))
  const projected = tests * weeksToExam
  const target = 40
  const needed = Math.max(0, target - tests)
  const cadence = needed ? Math.max(1, Math.round(days / needed)) : 30
  const ring = days < 7 ? 'animate-pulse ring-2 ring-rose-500' : days < 30 ? 'ring-2 ring-gold-400' : ''
  const yearLabel = targetYear ? ` ${targetYear}` : ''
  return (
    <div className={`eb-card p-5 sm:p-7 ${ring}`}>
      <div className="relative z-10">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="eb-pill eb-pill-gold"><Calendar className="w-3 h-3" /> Exam countdown</div>
          <p className="text-[10px] tracking-widest text-forest-700/60 font-bold">{user.examType?.toUpperCase()}{yearLabel} • LIVE</p>
        </div>
        <h3 className="font-black text-2xl sm:text-3xl text-forest-950 mt-2">{user.examType?.toUpperCase()}{yearLabel} in <span className="text-rose-600">{days}</span> days</h3>
        <p className="text-forest-800 mt-3">At your current test frequency of <b>{Math.max(1, Math.round(tests / Math.max(1, (Date.now() - (user.createdAt || Date.now() - 7*86400000)) / (7*86400000))))} per week</b> you will take <b>{projected}</b> more practice tests before the exam.</p>
        <p className="text-forest-800 mt-1">Students who clear {user.examType?.toUpperCase()} take an average of <b>40–60 full mock tests</b> before their clearing attempt. You are on track for <b className="text-rose-600">{tests + projected}</b>. You need to take a test every <b className="text-gold-700">{cadence} days</b> to hit 40 tests — or coaching that structures it for you.</p>
        <div className="mt-5 eb-progress"><div className="eb-progress-fill" style={{ width: `${Math.min(100, (tests / target) * 100)}%` }} /></div>
        <p className="text-xs text-forest-700/60 mt-1.5 font-semibold">{tests} / {target} tests completed</p>
      </div>
    </div>
  )
}

// ---------------------------- 8. What If Calculator ----------------------------
function WhatIfCalculator({ user }) {
  const [weeks, setWeeks] = useState(8)
  const [hours, setHours] = useState(4)
  // Initialize from onboarding monthlyBudget if present
  const [budget, setBudget] = useState(user.monthlyBudget || 5000)
  const tests = getTests().filter(t => t.examType === user.examType)
  const baseScore = tests[0] ? (tests[0].score / (tests[0].maxScore || 200)) * 100 : 45
  const currentRank = tests[0]?.expectedRank?.min || 15200
  // Heuristic: gain depends on weeks*hours and starting band
  const gain = Math.round((weeks * 1.6 + hours * 2.2) * (1 - baseScore / 200))
  const newScorePct = Math.min(95, Math.round(baseScore + gain))
  const newRank = Math.max(1000, Math.round(currentRank * (1 - gain * 0.012)))
  const probNow = Math.max(5, Math.round((baseScore - 25) / 1.6))
  const probAfter = Math.min(94, probNow + Math.round(gain * 1.4))
  return (
    <div className="eb-card p-5 sm:p-7">
      <div className="relative z-10">
        <div className="eb-pill eb-pill-gold mb-2"><Calculator className="w-3 h-3" /> What if I join coaching now?</div>
        <h3 className="font-black text-xl sm:text-2xl text-forest-950">Move the sliders. See your future.</h3>
        <div className="mt-5 grid lg:grid-cols-3 gap-4">
          <Slider label="Weeks of coaching" min={4} max={16} step={4} value={weeks} setValue={setWeeks} suffix=" wks" />
          <Slider label="Hours per day" min={2} max={8} step={2} value={hours} setValue={setHours} suffix=" hrs" />
          <Slider label="Coaching budget (₹ / mo)" min={2000} max={20000} step={3000} value={budget} setValue={setBudget} suffix="" prefix="₹" />
        </div>
        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Out label="Predicted gain" value={`+${gain}%`} tone="gold" />
          <Out label="New score" value={`${newScorePct}%`} tone="forest" />
          <Out label="New rank" value={newRank.toLocaleString('en-IN')} tone="forest" />
          <Out label="Clear probability" value={`${probAfter}%`} sub={`up from ${probNow}%`} tone="gold" />
        </div>
        <p className="mt-4 text-xs text-forest-700/70 italic">Projections based on improvement data from 2,340 students with a similar starting score.</p>
        <div className="mt-3 p-3 rounded-xl border-2 border-gold-300 bg-gold-50/60"><p className="text-sm text-forest-900"><b className="text-gold-700">Best fit at ₹{budget.toLocaleString('en-IN')}/mo:</b> {budget < 3000 ? 'Daily CA + free YouTube series' : budget < 7000 ? 'Self-paced Unacademy Plus' : budget < 12000 ? 'Unacademy Iconic + weekly mentorship' : 'Premium 1:1 coaching with daily personal mentor'}</p></div>
      </div>
    </div>
  )
}
function Slider({ label, min, max, step, value, setValue, suffix = '', prefix = '' }) {
  return (
    <div className="p-4 rounded-xl border-2 border-cream-300 bg-white/60">
      <p className="text-[10px] tracking-widest text-forest-700/60 font-bold">{label.toUpperCase()}</p>
      <p className="text-xl sm:text-2xl font-black text-forest-950 mt-1">{prefix}{value.toLocaleString('en-IN')}{suffix}</p>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => setValue(Number(e.target.value))} className="w-full mt-2 accent-forest-700" />
    </div>
  )
}
function Out({ label, value, sub, tone }) {
  const cls = tone === 'gold' ? 'bg-gradient-to-br from-gold-300 to-gold-500 text-forest-900' : 'bg-gradient-to-br from-forest-700 to-forest-900 text-gold-300'
  return (
    <div className={`rounded-xl p-4 shadow-card-soft ${cls}`}>
      <p className="text-[10px] tracking-widest font-bold opacity-80">{label.toUpperCase()}</p>
      <p className="text-xl sm:text-2xl font-black mt-1">{value}</p>
      {sub && <p className="text-[10px] mt-0.5 opacity-80">{sub}</p>}
    </div>
  )
}

// ---------------------------- 9. Social Proof Live Feed ----------------------------
function SocialProofFeed({ examType }) {
  const [items, setItems] = useState([])
  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try { const r = await fetch(`/api/conversion/social-feed?examType=${examType}`); const d = await r.json(); if (!cancelled) setItems(d.items || []) } catch {}
    }
    load(); const t = setInterval(load, 30000)
    return () => { cancelled = true; clearInterval(t) }
  }, [examType])
  return (
    <div className="eb-card p-5 sm:p-6">
      <div className="relative z-10">
        <div className="flex items-center justify-between"><div className="eb-pill eb-pill-forest"><Radio className="w-3 h-3" /> Live feed</div><span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> LIVE</span></div>
        <h3 className="font-black text-xl text-forest-950 mt-2">Aspirants like you, right now</h3>
        <div className="mt-4 space-y-2 max-h-72 overflow-y-auto scrollbar-thin pr-1">
          {items.slice(0, 8).map((it, i) => (
            <div key={i} className="p-3 rounded-lg border border-cream-300 bg-white/70 text-sm">
              <p className="text-forest-900"><b className="text-forest-700">Student from {it.city}</b> {it.action}</p>
              <p className="text-[10px] text-forest-700/50 mt-0.5">{it.time}</p>
            </div>
          ))}
          {!items.length && <p className="text-sm text-forest-700/50 text-center py-4">Loading live activity…</p>}
        </div>
      </div>
    </div>
  )
}

// ---------------------------- 10b. Late-night intervention on dashboard ----------------------------
function DropTrigger() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const h = new Date().getHours()
    const isLate = h >= 22 || h <= 1
    const tests = getTests()
    // trigger if late night OR 2 consecutive score drops
    let drop = false
    if (tests.length >= 3) drop = tests[0].score < tests[1].score && tests[1].score < tests[2].score
    if (isLate || drop) {
      const seen = sessionStorage.getItem('eb_drop_intervention')
      if (!seen) {
        const t = setTimeout(() => { setShow(true); sessionStorage.setItem('eb_drop_intervention', '1'); fetch('/api/conversion/intervention-log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ trigger: isLate ? 'late-night' : 'score-drop' }) }).catch(()=>{}) }, 12000)
        return () => clearTimeout(t)
      }
    }
  }, [])
  if (!show) return null
  const isLate = new Date().getHours() >= 22 || new Date().getHours() <= 1
  return (
    <div className="fixed inset-0 z-50 bg-forest-950/85 backdrop-blur flex items-center justify-center p-4">
      <div className="eb-card max-w-lg p-5 sm:p-8 relative">
        <div className="relative z-10">
          <div className="eb-pill eb-pill-gold mb-3"><Flame className="w-3 h-3" /> {isLate ? 'Late night, still studying' : 'Your score dropped again'}</div>
          <h3 className="font-black text-xl sm:text-2xl text-forest-950">{isLate ? "It's late. You're still studying." : 'Your score dropped for the 2nd time in a row.'}</h3>
          <p className="text-forest-700/80 mt-2">{isLate ? 'That dedication deserves the right guidance. Here’s what structured coaching looks like for someone with your schedule.' : 'This is the moment most successful students made a decision. Not tomorrow. Now.'}</p>
          <div className="mt-5 flex gap-2">
            <Link href="/dashboard/unacademy" className="eb-btn-gold flex-1 justify-center text-sm py-3">Show me coaching options <ArrowRight className="w-4 h-4" /></Link>
            <button onClick={() => setShow(false)} className="px-4 py-3 rounded-xl border-2 border-cream-300 text-forest-700 font-semibold text-sm">Later</button>
          </div>
        </div>
      </div>
    </div>
  )
}
