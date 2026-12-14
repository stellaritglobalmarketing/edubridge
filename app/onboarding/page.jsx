'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { toast } from 'sonner'
import { ChevronRight, ChevronLeft, GraduationCap, CheckCircle2 } from 'lucide-react'
import { saveUser, getUser } from '@/lib/userStore'
import { LIVE_EXAMS } from '@/lib/features'

const STATES = ['Jammu & Kashmir','Delhi','Maharashtra','Uttar Pradesh','Bihar','Tamil Nadu','Karnataka','West Bengal','Punjab','Haryana','Rajasthan','Madhya Pradesh','Gujarat','Kerala','Telangana','Andhra Pradesh','Other']
const CLASSES = ['Class 9','Class 10','Class 11','Class 12','Graduated']
const EXAMS = [
  { v: 'upsc', l: 'UPSC Civil Services' }, { v: 'neet', l: 'NEET (Medical)' }, { v: 'jee', l: 'JEE Main (Engineering)' },
  { v: 'jkpsc', l: 'JKPSC' }, { v: 'jkssb', l: 'JKSSB' }, { v: 'banking', l: 'Banking (IBPS/SBI)' }, { v: 'ssc', l: 'SSC CGL/CHSL' },
]

const _Y = new Date().getFullYear()
const TARGET_YEARS = [String(_Y), String(_Y + 1), String(_Y + 2), `Beyond ${_Y + 2}`]
const BUDGETS = [
  { l: 'Under ₹2,000', v: 2000 },
  { l: '₹2,000 – ₹5,000', v: 5000 },
  { l: '₹5,000 – ₹10,000', v: 10000 },
  { l: 'Above ₹10,000', v: 15000 },
]

const QUESTIONS = [
  { key: 'name', q: 'What is your name?', type: 'text', placeholder: 'Aarav Sharma' },
  { key: 'state', q: 'Which state are you from?', type: 'select', opts: STATES },
  { key: 'class', q: 'Which class are you in?', type: 'options', opts: CLASSES },
  { key: 'examType', q: 'Which exam are you preparing for?', type: 'options', opts: EXAMS.filter(e => LIVE_EXAMS.includes(e.v)).map(e=>e.l), values: EXAMS.filter(e => LIVE_EXAMS.includes(e.v)).map(e=>e.v) },
  { key: 'studyHoursPerDay', q: 'How many hours do you study per day?', type: 'number', placeholder: '4', min: 0, max: 24, label: 'study hours' },
  { key: 'preparationMonths', q: 'How many months have you been preparing?', type: 'number', placeholder: '6', min: 0, max: 120, label: 'months' },
  { key: 'previousAttempt', q: 'Have you attempted this exam before?', type: 'options', opts: ['Yes','No'], values: [true,false] },
  { key: 'previousScore', q: 'What was your last score or rank? (skip if first attempt)', type: 'text', placeholder: 'e.g. 92/200 or 25,000', optional: true },
  { key: 'weakArea', q: 'What is your biggest weak area?', type: 'text', placeholder: 'e.g. Environment, Organic Chemistry, Calculus' },
  { key: 'coachingOrSelf', q: 'Are you taking coaching or self-studying?', type: 'options', opts: ['Coaching','Self-study'] },
  { key: 'targetYear', q: 'What is your target year for this exam?', type: 'options', opts: TARGET_YEARS },
  { key: 'monthlyBudget', q: 'What is your monthly budget for coaching if needed?', type: 'options', opts: BUDGETS.map(b => b.l), values: BUDGETS.map(b => b.v) },
]

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [data, setData] = useState({})
  const cur = QUESTIONS[step]

  useEffect(() => {
    const u = getUser()
    if (!u) { router.push('/login'); return }
    if (u.name) setData(u)
  }, [router])

  const setVal = (v) => setData(d => ({ ...d, [cur.key]: v }))

  const next = () => {
    const v = data[cur.key]
    const empty = v === undefined || v === null || (typeof v === 'string' && v.trim() === '')
    if (!cur.optional && empty) {
      return toast.error(cur.type === 'options' || cur.type === 'select' ? 'Please select an option to continue' : 'This field is required — please fill it to continue')
    }
    if (cur.key === 'name' && v.trim().length < 2) return toast.error('Please enter your full name (at least 2 letters)')
    if (cur.key === 'name' && !/^[\p{L} .'-]+$/u.test(v.trim())) return toast.error('Name can only contain letters and spaces')
    if (cur.type === 'number' && (isNaN(v) || v < cur.min || v > cur.max)) {
      return toast.error(`Please enter a valid number of ${cur.label} (${cur.min}–${cur.max})`)
    }
    if (step < QUESTIONS.length - 1) setStep(step + 1)
    else finish()
  }
  const back = () => step > 0 && setStep(step - 1)

  const finish = async () => {
    const u = getUser() || {}
    const final = { ...u, ...data, createdAt: u.createdAt || Date.now() }
    saveUser(final)
    // also write to Firestore via API (best-effort)
    try { await fetch('/api/user/profile', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(final) }) } catch {}
    toast.success('Profile saved! Welcome to EduBridge.')
    router.push('/dashboard')
  }

  const pct = Math.round(((step + 1) / QUESTIONS.length) * 100)
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-cream-200 bg-white/85 backdrop-blur-xl sticky top-0 z-10">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-forest-700 to-forest-950 flex items-center justify-center"><GraduationCap className="w-4 h-4 text-gold-300" /></div>
            <div>
              <p className="font-extrabold text-forest-950 leading-none">EduBridge</p>
              <p className="text-[9px] tracking-[0.25em] text-gold-500 font-bold leading-none mt-1">INDIA</p>
            </div>
          </div>
          <span className="text-xs font-bold text-forest-700/70 bg-cream-50 border border-cream-300 rounded-full px-3 py-1">Setting up your profile</span>
        </div>
        <div className="h-1 bg-cream-200">
          <div className="h-full bg-gradient-to-r from-gold-400 to-forest-700 transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 sm:py-14 max-w-xl">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase tracking-[0.18em] text-gold-600">Step {step + 1} of {QUESTIONS.length}</span>
          <span className="text-xs font-bold text-forest-700/60">{pct}% done</span>
        </div>
        <div className="mt-3 flex gap-1" aria-hidden>
          {QUESTIONS.map((_, i) => <span key={i} className={`h-1.5 flex-1 rounded-full transition ${i <= step ? 'bg-forest-700' : 'bg-cream-200'}`} />)}
        </div>

        <h2 key={step} className="mt-7 sm:mt-9 text-2xl sm:text-3xl font-black tracking-tight text-forest-950 eb-fade-up">{cur.q}</h2>

        <div className="mt-6">
          {cur.type === 'text' && <input autoFocus value={data[cur.key] || ''} onChange={e => setVal(e.target.value)} onKeyDown={e => e.key === 'Enter' && next()} placeholder={cur.placeholder} className="w-full h-14 px-4 rounded-xl border-2 border-cream-300 bg-white text-lg font-semibold text-forest-950 placeholder:text-forest-700/30 focus:outline-none focus:border-forest-600 transition" />}
          {cur.type === 'number' && <input autoFocus type="number" value={data[cur.key] || ''} onChange={e => setVal(e.target.value === '' ? '' : Number(e.target.value))} onKeyDown={e => e.key === 'Enter' && next()} min={cur.min} max={cur.max} placeholder={cur.placeholder} className="w-full h-14 px-4 rounded-xl border-2 border-cream-300 bg-white text-lg font-semibold text-forest-950 placeholder:text-forest-700/30 focus:outline-none focus:border-forest-600 transition" />}
          {cur.type === 'select' && (
            <select value={data[cur.key] || ''} onChange={e => setVal(e.target.value)} className="w-full h-14 px-4 rounded-xl border-2 border-cream-300 bg-white text-base font-semibold text-forest-950 focus:outline-none focus:border-forest-600">
              <option value="">Select…</option>
              {cur.opts.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          )}
          {cur.type === 'options' && (
            <div className="grid sm:grid-cols-2 gap-2.5">
              {cur.opts.map((o, i) => {
                const val = cur.values ? cur.values[i] : o
                const active = data[cur.key] === val
                return (
                  <button key={o} onClick={() => setVal(val)}
                    className={`px-4 py-3.5 rounded-xl border-2 text-left text-sm sm:text-[15px] font-semibold transition flex items-center gap-3 ${active ? 'border-forest-700 bg-forest-50 text-forest-950 shadow-card-soft' : 'border-cream-300 bg-white text-forest-900 hover:border-gold-400'}`}>
                    <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${active ? 'border-forest-700 bg-forest-700' : 'border-cream-400'}`}>
                      {active && <CheckCircle2 className="w-4 h-4 text-gold-300" />}
                    </span>
                    {o}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <div className="mt-8 flex items-center justify-between gap-3">
          <button onClick={back} disabled={step === 0} className="h-12 px-4 rounded-xl text-sm font-bold text-forest-700 hover:bg-cream-100 disabled:opacity-30 disabled:hover:bg-transparent inline-flex items-center gap-1"><ChevronLeft className="w-4 h-4" /> Back</button>
          <button onClick={next} className={`${step === QUESTIONS.length - 1 ? 'eb-btn-gold' : 'eb-btn-primary'} h-12 px-7 inline-flex items-center gap-1.5`}>
            {step === QUESTIONS.length - 1 ? 'Finish' : 'Continue'} <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        {cur.type !== 'options' && cur.type !== 'select' && <p className="mt-4 text-xs text-forest-700/50 text-right hidden sm:block">Press <kbd className="px-1.5 py-0.5 rounded border border-cream-300 bg-cream-50 font-sans">Enter ↵</kbd> to continue</p>}
      </div>
    </div>
  )
}
