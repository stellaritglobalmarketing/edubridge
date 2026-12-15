'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { FaFire as Flame } from 'react-icons/fa6'
import { TbTargetArrow as Target, TbLoader2 as Loader2 } from 'react-icons/tb'
import { HiOutlineSparkles as Sparkles, HiOutlineArrowPath as RotateCcw, HiArrowRight as ArrowRight, HiCheckCircle as CheckCircle2, HiXCircle as XCircle } from 'react-icons/hi2'
import PaperQuestion, { Inline } from '@/components/PaperQuestion'
import { getGoal, setGoal, todayProgress, streak, getQotdAnswer, saveQotdAnswer, wrongQuestions } from '@/lib/practiceStore'

const GOALS = [20, 30, 50, 100]

// ─── Today's target + streak ────────────────────────────────────────────────
export function DailyGoal({ examType }) {
  const [goal, setG] = useState(30)
  const [done, setDone] = useState(0)
  const [st, setSt] = useState({ days: 0, doneToday: false })
  const refresh = () => { setG(getGoal()); setDone(todayProgress()); setSt(streak()) }
  useEffect(() => {
    refresh()
    window.addEventListener('eb-progress', refresh)
    return () => window.removeEventListener('eb-progress', refresh)
  }, [])

  const pct = done ? Math.max(4, Math.min(100, Math.round((done / goal) * 100))) : 0
  const R = 42, C = 2 * Math.PI * R
  const week = Array.from({ length: 7 }, (_, i) => i < Math.min(st.days, 7)) // index 0 = most recent day

  return (
    <div className="eb-card p-5 sm:p-6 h-full">
      <div className="relative z-10 h-full flex flex-col">
        <div className="flex items-center justify-between">
          <div className="eb-pill eb-pill-gold"><Target className="w-3 h-3" /> Today's target</div>
          <select value={goal} onChange={e => { setGoal(+e.target.value); refresh() }}
            className="text-xs font-bold text-forest-800 bg-cream-100 border border-cream-300 rounded-lg px-2 py-1 focus:outline-none">
            {GOALS.map(g => <option key={g} value={g}>{g} Qs / day</option>)}
          </select>
        </div>

        <div className="flex items-center gap-5 mt-4">
          <div className="relative w-24 h-24 flex-shrink-0">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              <circle cx="50" cy="50" r={R} fill="none" strokeWidth="10" className="stroke-cream-200" />
              <circle cx="50" cy="50" r={R} fill="none" strokeWidth="10" strokeLinecap="round"
                stroke="url(#goalGrad)" strokeDasharray={C} strokeDashoffset={C - (C * pct) / 100} className="transition-all duration-700" style={{ opacity: done ? 1 : 0 }} />
              <defs><linearGradient id="goalGrad" x1="0" x2="1"><stop offset="0" stopColor="#D4AF37" /><stop offset="1" stopColor="#1B4D35" /></linearGradient></defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-black text-forest-950 leading-none">{done}</span>
              <span className="text-[10px] text-forest-700/60 font-semibold">of {goal}</span>
            </div>
          </div>
          <div className="min-w-0">
            <p className="font-black text-lg text-forest-950 leading-tight">
              {pct >= 100 ? 'Target done! 🎉' : done === 0 ? 'Start your day' : `${goal - done} more to go`}
            </p>
            <p className="text-xs text-forest-700/60 mt-1">Questions solved today in tests, revision and Question of the Day.</p>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-cream-300 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${st.days ? 'bg-gradient-to-br from-orange-400 to-rose-500' : 'bg-cream-200'}`}>
              <Flame className={`w-5 h-5 ${st.days ? 'text-white' : 'text-forest-700/40'}`} />
            </div>
            <div>
              <p className="font-black text-forest-950 leading-none">{st.days} day{st.days === 1 ? '' : 's'}</p>
              <p className="text-[11px] text-forest-700/60 mt-0.5">{st.doneToday ? 'Streak safe today' : st.days ? 'Practise today to keep it' : 'Start a streak today'}</p>
            </div>
          </div>
          <div className="flex gap-1" aria-hidden>
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((l, i) => {
              const on = week[6 - i]
              return (
                <span key={i} className="flex flex-col items-center gap-1">
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center ${on ? 'bg-gradient-to-br from-orange-400 to-rose-500' : 'bg-cream-200'}`}>{on && <Flame className="w-3 h-3 text-white" />}</span>
                </span>
              )
            })}
          </div>
        </div>

        <Link href={`/dashboard/mock-test/${examType || 'neet'}`} className="eb-btn-primary mt-4 w-full justify-center text-sm py-2.5 inline-flex items-center gap-2">
          Practise now <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  )
}

// ─── Question of the Day ────────────────────────────────────────────────────
export function QuestionOfDay({ examType }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [pick, setPick] = useState(null)

  useEffect(() => {
    fetch(`/api/ai/qotd?examType=${examType || 'neet'}`)
      .then(r => r.json())
      .then(d => { setData(d); setPick(getQotdAnswer(d.date)) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [examType])

  const q = data?.question
  // NEET: the answer comes from the server only after the student has picked.
  useEffect(() => {
    if (!q?.checkable || pick === null || q.correctAnswer !== undefined) return
    fetch('/api/ai/qotd/check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: q.id, answer: pick }) })
      .then(r => r.ok ? r.json() : null)
      .then(res => res && setData(d => ({ ...d, question: { ...d.question, correctAnswer: res.correctAnswer, explanation: res.explanation } })))
      .catch(() => {})
  }, [q, pick])
  const revealed = pick !== null && (!q?.checkable || q.correctAnswer !== undefined)
  const choose = i => {
    if (revealed) return
    setPick(i)
    saveQotdAnswer(data.date, i)
    window.dispatchEvent(new Event('eb-progress'))
  }

  return (
    <div className="eb-card p-5 sm:p-6 h-full">
      <div className="relative z-10">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="eb-pill eb-pill-gold"><Sparkles className="w-3 h-3" /> Question of the Day</div>
          {q?.source && <span className="text-[11px] font-semibold text-forest-700/60">{q.source}</span>}
        </div>

        {loading ? (
          <div className="py-14 flex justify-center"><Loader2 className="w-6 h-6 text-gold-600 animate-spin" /></div>
        ) : !q ? (
          <p className="py-10 text-center text-sm text-forest-700/60">Could not load today's question.</p>
        ) : (
          <>
            <div className="mt-4 font-serif text-[15px] sm:text-base text-forest-950 leading-[1.7] break-words">
              <PaperQuestion text={q.question} />
            </div>
            {q.image && <img src={q.image} alt="Figure for this question" className="mt-3 max-h-56 max-w-full rounded border border-cream-200 bg-white" />}

            <div className="mt-4 grid sm:grid-cols-2 gap-2">
              {q.options.map((o, i) => {
                const right = i === Number(q.correctAnswer)
                const mine = i === pick
                const cls = !revealed
                  ? 'border-cream-300 bg-white hover:border-gold-400'
                  : right ? 'border-forest-600 bg-forest-50' : mine ? 'border-rose-400 bg-rose-50' : 'border-cream-200 bg-white opacity-60'
                return (
                  <button key={i} onClick={() => choose(i)} disabled={revealed}
                    className={`text-left px-3 py-2.5 rounded-xl border-2 transition flex gap-2.5 items-start ${cls}`}>
                    <span className="w-6 h-6 rounded-full border border-cream-400 bg-cream-100 text-xs font-bold flex items-center justify-center flex-shrink-0 text-forest-800">{String.fromCharCode(65 + i)}</span>
                    <span className="font-serif text-sm sm:text-[15px] text-forest-950 leading-snug min-w-0 break-words flex-1"><Inline text={o} /></span>
                    {revealed && right && <CheckCircle2 className="w-4 h-4 text-forest-600 flex-shrink-0 mt-0.5" />}
                    {revealed && mine && !right && <XCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />}
                  </button>
                )
              })}
            </div>

            {revealed && (
              <div className={`mt-4 rounded-xl px-4 py-3 text-sm ${pick === Number(q.correctAnswer) ? 'bg-forest-50 border border-forest-200' : 'bg-rose-50 border border-rose-200'}`}>
                <p className="font-bold text-forest-950">{pick === Number(q.correctAnswer) ? 'Correct! 🎯' : `Not quite. The answer is ${String.fromCharCode(65 + Number(q.correctAnswer))}.`}</p>
                {q.explanation
                  ? <p className="text-forest-800 mt-1 leading-relaxed"><Inline text={q.explanation} /></p>
                  : <p className="text-forest-800 mt-1">Answer as per the official answer key. Ask the <a href="/dashboard/doubt-solver" className="font-bold underline">Doubt Solver</a> for a step-by-step solution.</p>}
                <p className="text-[11px] text-forest-700/60 mt-2">A new question comes tomorrow.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

// ─── Revise mistakes ────────────────────────────────────────────────────────
export function ReviseMistakes() {
  const [list, setList] = useState(null)
  useEffect(() => { setList(wrongQuestions()) }, [])
  if (!list) return null

  const bySubject = list.reduce((m, q) => { const k = q.subject || q.topic || 'Other'; m[k] = (m[k] || 0) + 1; return m }, {})
  const top = Object.entries(bySubject).sort((a, b) => b[1] - a[1]).slice(0, 3)

  return (
    <div className="eb-card p-5 sm:p-6">
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-400 to-rose-600 flex items-center justify-center flex-shrink-0">
          <RotateCcw className="w-6 h-6 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-black text-lg text-forest-950">
            {list.length ? `${list.length} wrong question${list.length === 1 ? '' : 's'} to revise` : 'No mistakes to revise'}
          </p>
          <p className="text-sm text-forest-700/70 mt-0.5">
            {list.length ? 'Solve the questions you got wrong in your tests again. Get one right and it leaves the list.' : 'Take a mock test. Every question you get wrong will appear here for revision.'}
          </p>
          {top.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {top.map(([s, n]) => <span key={s} className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">{s} · {n}</span>)}
            </div>
          )}
        </div>
        {list.length > 0 && (
          <Link href="/dashboard/revise" className="eb-btn-gold inline-flex justify-center whitespace-nowrap">Revise now <ArrowRight className="w-4 h-4" /></Link>
        )}
      </div>
    </div>
  )
}
