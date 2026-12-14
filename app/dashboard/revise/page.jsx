'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, XCircle, RotateCcw, Trophy } from 'lucide-react'
import PaperQuestion, { Inline } from '@/components/PaperQuestion'
import { wrongQuestions, markFixed } from '@/lib/practiceStore'

export default function RevisePage() {
  const [list, setList] = useState(null)
  const [i, setI] = useState(0)
  const [pick, setPick] = useState(null)
  const [num, setNum] = useState('')
  const [checked, setChecked] = useState(false)
  const [fixedCount, setFixedCount] = useState(0)

  useEffect(() => { setList(wrongQuestions().slice(0, 20)) }, [])
  if (!list) return null

  if (!list.length || i >= list.length) {
    return (
      <div className="max-w-xl mx-auto text-center py-12 sm:py-16">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-gold-300 to-gold-500 flex items-center justify-center shadow-gold-glow">
          <Trophy className="w-8 h-8 text-forest-950" />
        </div>
        <h1 className="mt-5 text-2xl sm:text-3xl font-black text-forest-950">{list.length ? 'Revision done!' : 'Nothing to revise'}</h1>
        <p className="mt-2 text-forest-700/70">
          {list.length ? `You fixed ${fixedCount} of ${list.length} mistakes. The ones still wrong stay in your list for next time.` : 'Take a mock test. Every question you get wrong will appear here.'}
        </p>
        <Link href="/dashboard" className="eb-btn-primary inline-flex mt-6 px-6 py-2.5">Back to dashboard</Link>
      </div>
    )
  }

  const q = list[i]
  const isNum = q.type === 'numerical'
  const correct = isNum
    ? Math.abs(Number(num) - Number(q.correctAnswer)) <= (Number(q.tolerance) || 0.01)
    : pick === Number(q.correctAnswer)
  const canCheck = isNum ? num !== '' : pick !== null

  const check = () => {
    setChecked(true)
    if (correct) { markFixed(q.key); setFixedCount(n => n + 1) }
  }
  const next = () => { setI(i + 1); setPick(null); setNum(''); setChecked(false) }

  return (
    <div className="max-w-3xl mx-auto space-y-4 sm:space-y-5">
      <div className="flex items-center justify-between gap-3">
        <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-bold text-forest-700 hover:text-forest-950"><ArrowLeft className="w-4 h-4" /> Dashboard</Link>
        <span className="eb-pill eb-pill-cream text-xs"><RotateCcw className="w-3 h-3" /> Revise mistakes · {i + 1}/{list.length}</span>
      </div>

      <div className="h-1.5 rounded-full bg-cream-200 overflow-hidden">
        <div className="h-full bg-gradient-to-r from-gold-400 to-forest-700 transition-all" style={{ width: `${((i + (checked ? 1 : 0)) / list.length) * 100}%` }} />
      </div>

      <article className="relative bg-white border border-cream-300 rounded-md shadow-card-soft px-4 sm:px-8 py-5 sm:py-7">
        <span className="absolute left-0 top-5 bottom-5 w-[3px] rounded-r bg-gradient-to-b from-gold-400 to-forest-700" aria-hidden />
        <div className="flex flex-wrap gap-1.5 mb-3">
          {(q.subject || q.topic) && <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-cream-100 text-forest-800 border border-cream-300">{q.subject || q.topic}</span>}
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">You got this wrong on {new Date(q.takenAt).toLocaleDateString()}</span>
        </div>
        {q.imageFull && q.image
          ? <img src={q.image} alt={q.question} className="w-full bg-white" />
          : <>
              <div className="font-serif text-[15px] sm:text-base lg:text-[17px] text-forest-950 leading-[1.75] break-words"><PaperQuestion text={q.question} /></div>
              {q.image && <img src={q.image} alt="Figure for this question" className="mt-4 mx-auto max-w-full max-h-[320px] object-contain bg-white" />}
            </>}
      </article>

      {isNum ? (
        <input type="text" inputMode="decimal" value={num} disabled={checked} onChange={e => setNum(e.target.value.replace(/[^\d.\-]/g, ''))}
          placeholder="Your answer" className="w-full max-w-xs h-12 px-4 rounded-xl border-2 border-cream-400 bg-white text-xl font-bold text-forest-950 focus:outline-none focus:border-forest-700" />
      ) : (
        <div className="space-y-2.5">
          {q.options.map((o, k) => {
            const right = k === Number(q.correctAnswer)
            const mine = k === pick
            const cls = !checked
              ? mine ? 'border-forest-700 bg-forest-50' : 'border-cream-300 bg-white hover:border-gold-400'
              : right ? 'border-forest-600 bg-forest-50' : mine ? 'border-rose-400 bg-rose-50' : 'border-cream-200 bg-white opacity-60'
            return (
              <button key={k} disabled={checked} onClick={() => setPick(k)} className={`w-full text-left px-3.5 py-3 rounded-xl border-2 transition flex gap-3 items-center ${cls}`}>
                <span className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold flex-shrink-0 ${mine && !checked ? 'bg-gradient-to-br from-forest-700 to-forest-950 border-forest-800 text-gold-300' : 'border-cream-400 bg-cream-100 text-forest-800'}`}>{String.fromCharCode(65 + k)}</span>
                <span className="font-serif text-[15px] sm:text-base text-forest-950 leading-snug min-w-0 break-words flex-1"><Inline text={o} /></span>
                {checked && right && <CheckCircle2 className="w-5 h-5 text-forest-600 flex-shrink-0" />}
                {checked && mine && !right && <XCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />}
              </button>
            )
          })}
        </div>
      )}

      {checked && (
        <div className={`rounded-xl px-4 py-3 text-sm ${correct ? 'bg-forest-50 border border-forest-200' : 'bg-rose-50 border border-rose-200'}`}>
          <p className="font-bold text-forest-950">
            {correct ? 'Correct now! Removed from your mistakes. 🎯' : `Still wrong. Correct answer: ${isNum ? q.correctAnswer : String.fromCharCode(65 + Number(q.correctAnswer))}`}
          </p>
          {q.explanation && !/^correct answer\s*:/i.test(q.explanation) && <p className="text-forest-800 mt-1 leading-relaxed"><Inline text={q.explanation} /></p>}
        </div>
      )}

      <div className="flex justify-end gap-2 pb-4">
        {!checked
          ? <button onClick={check} disabled={!canCheck} className="eb-btn-gold inline-flex px-7 disabled:opacity-50">Check answer</button>
          : <button onClick={next} className="eb-btn-primary inline-flex items-center gap-2 px-7">{i + 1 < list.length ? 'Next question' : 'Finish'} <ArrowRight className="w-4 h-4" /></button>}
      </div>
    </div>
  )
}
