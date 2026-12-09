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
  { key: 'examType', q: 'Which exam are you preparing for?', type: 'options', opts: EXAMS.map(e=>e.l), values: EXAMS.map(e=>e.v) },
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

  return (
    <div className="min-h-screen bg-cream-100">
      <header className="border-b border-cream-300 bg-cream-50">
        <div className="container mx-auto px-4 h-16 flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-forest-700 to-forest-950 flex items-center justify-center"><GraduationCap className="w-5 h-5 text-white" /></div>
          <span className="font-bold tracking-tight">EduBridge India</span>
        </div>
      </header>
      <div className="container mx-auto px-4 py-6 sm:py-10 max-w-2xl">
        <div className="mb-6">
          <div className="flex justify-between text-xs text-slate-500 mb-2">
            <span>Question {step + 1} of {QUESTIONS.length}</span>
            <span>{Math.round(((step + 1) / QUESTIONS.length) * 100)}%</span>
          </div>
          <Progress value={((step + 1) / QUESTIONS.length) * 100} />
        </div>
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-5 sm:p-8">
            <h2 className="text-xl sm:text-2xl font-bold">{cur.q}</h2>
            <div className="mt-6">
              {cur.type === 'text' && <Input autoFocus value={data[cur.key] || ''} onChange={e => setVal(e.target.value)} onKeyDown={e => e.key === 'Enter' && next()} placeholder={cur.placeholder} className="h-12 text-base" />}
              {cur.type === 'number' && <Input autoFocus type="number" value={data[cur.key] || ''} onChange={e => setVal(e.target.value === '' ? '' : Number(e.target.value))} onKeyDown={e => e.key === 'Enter' && next()} min={cur.min} max={cur.max} placeholder={cur.placeholder} className="h-12 text-base" />}
              {cur.type === 'select' && (
                <select value={data[cur.key] || ''} onChange={e => setVal(e.target.value)} className="w-full h-12 px-3 border border-slate-300 rounded-md bg-white text-base">
                  <option value="">Select…</option>
                  {cur.opts.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              )}
              {cur.type === 'options' && (
                <div className="grid sm:grid-cols-2 gap-3">
                  {cur.opts.map((o, i) => {
                    const val = cur.values ? cur.values[i] : o
                    const active = data[cur.key] === val
                    return (
                      <button key={o} onClick={() => setVal(val)} className={`px-4 py-3 rounded-lg border text-left text-sm font-medium transition ${active ? 'bg-forest-800 text-white border-forest-800' : 'bg-white border-cream-300 hover:border-forest-500'}`}>
                        {active && <CheckCircle2 className="inline w-4 h-4 mr-1" />}{o}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
            <div className="mt-8 flex justify-between">
              <Button variant="ghost" onClick={back} disabled={step === 0}><ChevronLeft className="w-4 h-4 mr-1" /> Back</Button>
              <Button onClick={next} className="bg-forest-800 hover:bg-forest-900">
                {step === QUESTIONS.length - 1 ? 'Finish' : 'Next'} <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
