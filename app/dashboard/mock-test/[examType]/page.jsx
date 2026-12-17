'use client'
import PaperQuestion, { Inline } from '@/components/PaperQuestion'

import { useEffect, useState, useCallback, useMemo, useRef } from 'react'
import { useLang } from '@/lib/i18n'
import { useRouter, useParams } from 'next/navigation'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { toast } from 'sonner'
import { Clock, ChevronLeft, ChevronRight, Flag, Loader2, AlertCircle, Sparkles, CheckCircle2, Brain, PenLine, Lock } from 'lucide-react'
import RoughPaper from '@/components/RoughPaper'
import { getUser, getTests, saveTest, getSeenTopics, addSeenTopics, EXAM_LABELS } from '@/lib/userStore'

const MOTIVATION = [
  '"Success is the sum of small efforts repeated day in and day out."',
  '"The expert in anything was once a beginner."',
  '"Don\'t watch the clock; do what it does — keep going."',
  '"The only way to do great work is to love what you do."',
  '"Your limitation — it\'s only your imagination."',
]

const LOADING_STEPS = [
  'Setting up your exam structure…',
  'Loading official exam pattern and marking scheme…',
  'Preparing your first question…',
  'Almost ready…',
]

const BRIEFINGS = {
  upsc: { pattern: '100 questions · 120 minutes · 7 sections', marking: '+2 for correct · -2/3 for wrong · 0 for skipped', secondsPerQ: 72, tip: 'Toppers spend 45 seconds on questions they know and use saved time for harder ones. Do not spend more than 90 seconds on any single question.' },
  neet: { pattern: '180 questions · 180 minutes · Phy, Chem, Bio', marking: '+4 for correct · -1 for wrong · 0 for skipped', secondsPerQ: 60, tip: 'Toppers attempt Biology first, then Chemistry, then Physics. Skip any question you are not confident about and come back later — it does not cost you anything extra to skip.' },
  jee: { pattern: '90 questions · 180 minutes · MCQ + Numerical', marking: '+4 for correct · -1 for MCQ wrong · 0 for numerical wrong', secondsPerQ: 120, tip: 'Numerical questions have NO negative marking. Always attempt every numerical, even if uncertain. Save MCQ negative marking for questions you can confidently eliminate 2 options on.' },
  jkpsc: { pattern: '200 questions · 120 minutes · 6 sections', marking: '+1 for correct · -0.33 for wrong · 0 for skipped', secondsPerQ: 36, tip: 'J&K GK is high-yield and low-time. Attempt it FIRST — saves you 5-7 minutes for harder Reasoning puzzles later.' },
  jkssb: { pattern: '100 questions · 120 minutes · 4 sections', marking: '+1 for correct · 0 for wrong · 0 for skipped', secondsPerQ: 72, tip: 'No negative marking. Attempt EVERY question. Make educated guesses on Reasoning puzzles — pure probability says you will get 25% right with random guessing.' },
  ssc: { pattern: '100 questions · 60 minutes · 4 sections', marking: '+2 for correct · -0.5 for wrong · 0 for skipped', secondsPerQ: 36, tip: 'You have only 36 seconds per question. Speed > depth. Skip any question that needs more than 50 seconds — come back to it only if time permits.' },
  banking: { pattern: '100 questions · 60 minutes · Sectional timing 20 min each', marking: '+1 for correct · -0.25 for wrong · 0 for skipped', secondsPerQ: 36, tip: 'Sectional timing is unforgiving — you CANNOT skip a section. Topper move: attempt easy questions in each section first within 12 minutes, then hard ones in remaining 8 minutes.' },
}

function getBriefing(examType) { return BRIEFINGS[examType] || BRIEFINGS.upsc }

function paceLabel(elapsed, answered, total, durMinutes) {
  const expected = (elapsed / (durMinutes * 60)) * total
  const diff = answered - expected
  if (diff > 4) return { tag: 'ahead of pace', detail: 'Slow down a bit — accuracy beats speed.', tone: 'forest' }
  if (diff > -3) return { tag: 'on track', detail: 'Keep this rhythm.', tone: 'forest' }
  if (diff > -8) return { tag: 'slightly slow', detail: 'Pick up speed — do not over-think.', tone: 'gold' }
  return { tag: 'too slow', detail: 'You will not finish at this rate. Start skipping the hardest questions.', tone: 'rose' }
}

function computeSectionRanges(test) {
  const sectionsMeta = test?.sections || []
  const r = []
  let off = 0
  sectionsMeta.forEach((s) => { r.push({ start: off, end: off + s.count, ...s }); off += s.count })
  return r
}

// ─── Smart Question Renderer ────────────────────────────────────────────────
// Detects question type from the text and renders it cleanly:
//   - Match List    → header | two-column table (List I / List II)
//   - Statement     → intro line + labelled A/B/C/D statements
//   - Plain MCQ     → single paragraph
// This handles both \n-separated and inline (space-separated) formats from AI.
// Official papers mark underlined words as [word]. Only prose is underlined:
// chemistry/maths brackets contain digits, symbols or single tokens we leave alone.
function renderUnderlines(text = '') {
  return String(text).split(/(\[[a-z][a-z' -]{4,}\])/).map((t, i) => (i % 2 ? <u key={i}>{t.slice(1, -1)}</u> : t))
}

function QuestionText({ text }) {
  if (!text) return null

  const isMatchList = /match list/i.test(text) || /list[\s-]*i\b/i.test(text)
  const isStatement = /consider the following|which of the following statements|statements?\s+(given|are|about|with regard|with reference)/i.test(text)

  // ── MATCH LIST ──────────────────────────────────────────────────────────
  if (isMatchList) {
    // Normalise: if the AI smashed everything onto one line, insert newlines
    // before "List I", "List II", "A.", "B.", "C.", "D.", "I.", "II.", "III.", "IV.", "Code", "Choose"
    const normalised = text
      .replace(/\s+(List\s+I{1,2})\s*/gi, '\n$1\n')
      .replace(/\s+([A-D])\.\s+/g, '\n$1. ')
      .replace(/\s+(I{1,3}V?|IV|VI{0,3})\.\s+/g, '\n$1. ')
      .replace(/\s+(Code\s*:)/gi, '\n$1')
      .replace(/\s+(Choose the correct)/gi, '\n$1')

    const lines = normalised.split('\n').map(l => l.trim()).filter(Boolean)

    const introLines = []
    const listIItems = []
    const listIIItems = []
    const footerLines = []
    let section = 'intro'

    for (const line of lines) {
      if (/^list\s*i{2}/i.test(line)) { section = 'listII'; continue }
      if (/^list\s*i\b/i.test(line)) { section = 'listI'; continue }
      if (/^(code\s*:|choose the correct)/i.test(line)) { section = 'footer' }

      if (section === 'intro') introLines.push(line)
      else if (section === 'listI') {
        const m = line.match(/^([A-D])\.\s*(.+)/)
        if (m) listIItems.push({ label: m[1], text: m[2] })
        else introLines.push(line)
      } else if (section === 'listII') {
        const m = line.match(/^(I{1,3}V?|IV|VI{0,3})\.\s*(.+)/)
        if (m) listIIItems.push({ label: m[1], text: m[2] })
        else footerLines.push(line)
      } else {
        footerLines.push(line)
      }
    }

    return (
      <div className="space-y-4">
        {introLines.map((l, i) => (
          <p key={i} className={`${i === 0 ? 'text-xl lg:text-2xl font-bold text-forest-950' : 'text-base font-medium text-forest-800'} leading-relaxed`}>{l}</p>
        ))}

        {(listIItems.length > 0 || listIIItems.length > 0) && (
          <div className="grid grid-cols-2 gap-3 mt-2">
            {/* List I */}
            <div className="rounded-xl border-2 border-forest-200 bg-forest-50/60 overflow-hidden">
              <div className="bg-forest-700 text-gold-300 text-xs font-extrabold tracking-widest px-4 py-2">LIST I</div>
              <div className="divide-y divide-forest-100">
                {listIItems.map(({ label, text }) => (
                  <div key={label} className="flex gap-3 px-4 py-3 items-start">
                    <span className="font-extrabold text-forest-700 text-sm w-5 flex-shrink-0">{label}.</span>
                    <span className="text-sm font-medium text-forest-900 leading-snug">{text}</span>
                  </div>
                ))}
              </div>
            </div>
            {/* List II */}
            <div className="rounded-xl border-2 border-gold-300 bg-gold-50/60 overflow-hidden">
              <div className="bg-gold-500 text-forest-900 text-xs font-extrabold tracking-widest px-4 py-2">LIST II</div>
              <div className="divide-y divide-gold-100">
                {listIIItems.map(({ label, text }) => (
                  <div key={label} className="flex gap-3 px-4 py-3 items-start">
                    <span className="font-extrabold text-gold-700 text-sm w-6 flex-shrink-0">{label}.</span>
                    <span className="text-sm font-medium text-forest-900 leading-snug">{text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {footerLines.map((l, i) => (
          <p key={i} className="text-base font-semibold text-forest-800 leading-relaxed">{l}</p>
        ))}
      </div>
    )
  }

  // ── STATEMENT BASED ──────────────────────────────────────────────────────
  if (isStatement) {
    // Normalise inline statements onto separate lines
    const normalised = text
      .replace(/\s+([A-E])\.\s+/g, '\n$1. ')
      .replace(/\s+(Consider the following|Which of the following|Select the answer|Choose the correct)/gi, '\n$1')

    const lines = normalised.split('\n').map(l => l.trim()).filter(Boolean)
    const introLines = []
    const statements = []
    const footerLines = []
    let inStatements = false

    for (const line of lines) {
      const stmtMatch = line.match(/^([A-E])\.\s*(.+)/)
      if (stmtMatch) {
        inStatements = true
        statements.push({ label: stmtMatch[1], text: stmtMatch[2] })
      } else if (inStatements) {
        footerLines.push(line)
      } else {
        introLines.push(line)
      }
    }

    return (
      <div className="space-y-3">
        {introLines.map((l, i) => (
          <p key={i} className={`${i === 0 ? 'text-xl lg:text-2xl font-bold text-forest-950' : 'text-base font-medium text-forest-800'} leading-relaxed`}>{l}</p>
        ))}

        {statements.length > 0 && (
          <div className="rounded-xl border-2 border-cream-300 bg-cream-50/80 divide-y divide-cream-200 mt-1">
            {statements.map(({ label, text }) => (
              <div key={label} className="flex gap-3 px-5 py-3.5 items-start">
                <span className="font-extrabold text-forest-700 text-base w-6 flex-shrink-0">{label}.</span>
                <span className="text-base font-medium text-forest-900 leading-relaxed">{text}</span>
              </div>
            ))}
          </div>
        )}

        {footerLines.map((l, i) => (
          <p key={i} className="text-base font-semibold text-forest-800 leading-relaxed mt-1">{l}</p>
        ))}
      </div>
    )
  }

  // ── PLAIN QUESTION ───────────────────────────────────────────────────────
  return (
    <h2 className="text-xl lg:text-2xl font-bold leading-relaxed text-forest-950">{text}</h2>
  )
}
// ────────────────────────────────────────────────────────────────────────────

export default function MockTestRunner() {
  const router = useRouter()
  const params = useParams()
  const examType = params?.examType

  const [phase, setPhase] = useState('loading')
  const [loadStep, setLoadStep] = useState(0)
  const [briefingSecs, setBriefingSecs] = useState(30)
  const [midShown, setMidShown] = useState(false)
  const [midBanner, setMidBanner] = useState(null)
  const [test, setTest] = useState(null)
  const [activeSection, setActiveSection] = useState(0)
  const [idx, setIdx] = useState(0)
  const [answers, setAnswers] = useState({})
  // Practice mode adds an optional confidence tap per question; exam mode is the real-exam screen.
  const [practice, setPractice] = useState(false)
  const [confidence, setConfidence] = useState({}) // question index -> 'sure' | 'unsure' | 'guess'
  const [visited, setVisited] = useState({})
  const [marked, setMarked] = useState({})
  const [secondsLeft, setSecondsLeft] = useState(7200)
  const [submitting, setSubmitting] = useState(false)
  const [numericalInput, setNumericalInput] = useState('')
  const [roughOpen, setRoughOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [loadingIndices, setLoadingIndices] = useState(() => new Set())

const startedAtRef = useRef(Date.now())
const questionsRef = useRef([])
const seenTopicsRef = useRef([])
const recentTypesRef = useRef([])
const questionStartTimeRef = useRef(Date.now())
const timesRef = useRef({})      // question index -> seconds on screen
const changesRef = useRef({})    // question index -> [{ from, to }]
const attemptOrderRef = useRef([]) // question indexes in the order first answered
const answeredAtRef = useRef({}) // question index -> seconds since test start of the latest answer
const enteredRef = useRef(null)  // { idx, at } for the question on screen
const { t: tr } = useLang()
const flushTime = () => {
  const e = enteredRef.current
  if (e) timesRef.current[e.idx] = (timesRef.current[e.idx] || 0) + (Date.now() - e.at) / 1000
  enteredRef.current = null
}

  const motivation = MOTIVATION[Math.floor(Math.random() * MOTIVATION.length)]

  const sectionRanges = useMemo(() => (test ? computeSectionRanges(test) : []), [test])
  const totalQuestions = useMemo(
    () => (sectionRanges.length ? sectionRanges[sectionRanges.length - 1].end : 0),
    [sectionRanges]
  )

  const ensureQuestionLoaded = useCallback(async (absoluteIdx) => {
    if (questionsRef.current[absoluteIdx]) return questionsRef.current[absoluteIdx]
    if (!test) return null
    if (loadingIndices.has(absoluteIdx)) return null

    const ranges = computeSectionRanges(test)
    const section = ranges.find(r => absoluteIdx >= r.start && absoluteIdx < r.end)
    if (!section) return null

    const questionNumber = absoluteIdx - section.start + 1

    setLoadingIndices(prev => new Set(prev).add(absoluteIdx))
    try {
      const res = await fetch('/api/test/question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          examType,
          sectionId: section.id,
          questionNumber,
          totalInSection: section.count,
          seenTopics: seenTopicsRef.current,
          recentTypes: recentTypesRef.current,
          pyqSeed: test.pyqSeed || null,
          pyqYear: test.pyqYear || null,
          testIndex: test.testIndex || 0,
          timeSpentOnPrevious: Math.floor((Date.now() - questionStartTimeRef.current) / 1000),
          answerChanges: [],
        }),
      })
      questionStartTimeRef.current = Date.now()
      if (!res.ok) throw new Error('question fetch failed')
      if (!res.ok) throw new Error('question fetch failed')
      const data = await res.json()
      const q = data.question
      questionsRef.current[absoluteIdx] = q
      if (q?.topic) seenTopicsRef.current = [...seenTopicsRef.current, q.topic].slice(-60)
      if (q?.type) recentTypesRef.current = [...recentTypesRef.current, q.type].slice(-6)
      return q
    } catch (e) {
      console.error('[question] fetch error', e)
      toast.error('Could not load this question. Retrying…')
      return null
    } finally {
      setLoadingIndices(prev => { const next = new Set(prev); next.delete(absoluteIdx); return next })
    }
  }, [test, examType, loadingIndices])

  useEffect(() => {
    if (phase !== 'running' || !test) return
    ensureQuestionLoaded(idx)
    if (idx + 1 < totalQuestions) ensureQuestionLoaded(idx + 1)
  }, [phase, test, idx, totalQuestions, ensureQuestionLoaded])

  useEffect(() => {
    let cancelled = false
    async function load() {
      const u = getUser()
      const seenTopics = getSeenTopics(u?.uid || 'anon', examType)
      seenTopicsRef.current = seenTopics || []
      const stepTimer = setInterval(() => setLoadStep(s => Math.min(LOADING_STEPS.length - 1, s + 1)), 500)
      try {
        const res = await fetch('/api/test/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ examType, userId: u?.uid, year: new URLSearchParams(window.location.search).get('year'), localTestCount: getTests().filter(t => t.examType === examType).length }),
        })
        if (res.status === 403) { clearInterval(stepTimer); if (!cancelled) setPhase('closed'); return }
        if (!res.ok) throw new Error('start failed')
        const data = await res.json()
        if (cancelled) return
        clearInterval(stepTimer)
        setLoadStep(LOADING_STEPS.length - 1)
        questionsRef.current = []
        setTest(data)
        setSecondsLeft((data.durationMinutes || 120) * 60)
        startedAtRef.current = Date.now()
        setTimeout(() => { if (!cancelled) setPhase('briefing') }, 500)
      } catch (e) {
        clearInterval(stepTimer)
        toast.error('Could not start test. Please retry.')
        setTimeout(() => router.push('/dashboard/mock-test'), 1200)
      }
    }
    load()
    return () => { cancelled = true }
  }, [examType, router])

  useEffect(() => {
    if (phase !== 'briefing') return
    if (briefingSecs <= 0) { startedAtRef.current = Date.now(); setPhase('running'); return }
    const t = setTimeout(() => setBriefingSecs(s => Math.max(0, s - 1)), 1000)
    return () => clearTimeout(t)
  }, [phase, briefingSecs])

  useEffect(() => {
    if (phase !== 'running' || !test || midShown || !totalQuestions) return
    const answered = Object.keys(answers).filter(k => answers[k] !== undefined && answers[k] !== '').length
    if (answered >= Math.floor(totalQuestions / 2)) {
      const elapsed = Math.floor((Date.now() - startedAtRef.current) / 1000)
      const pace = paceLabel(elapsed, answered, totalQuestions, test.durationMinutes || 120)
      setMidBanner(pace)
      setMidShown(true)
      setTimeout(() => setMidBanner(null), 5000)
    }
  }, [phase, test, answers, midShown, totalQuestions])

  useEffect(() => {
    if (phase !== 'running') return
    const t = setInterval(() => setSecondsLeft(s => Math.max(0, s - 1)), 1000)
    return () => clearInterval(t)
  }, [phase])

  useEffect(() => {
    if (phase !== 'running') return
    setVisited(v => ({ ...v, [idx]: true }))
    enteredRef.current = { idx, at: Date.now() }
    return flushTime
  }, [idx, phase])

  // Keep the section tab in sync with the current question (e.g. Save & Next crossing into Botany)
  useEffect(() => {
    const si = sectionRanges.findIndex(r => idx >= r.start && idx < r.end)
    if (si !== -1) setActiveSection(prev => (prev === si ? prev : si))
  }, [idx, sectionRanges])

  useEffect(() => {
    const q = questionsRef.current[idx]
    if (q?.type === 'numerical') setNumericalInput(answers[idx] !== undefined ? String(answers[idx]) : '')
  }, [idx, answers])

  const submit = useCallback(async () => {
    if (submitting || !test) return
    flushTime()
    setSubmitting(true); setPhase('submitting')
    const u = getUser()
    const timeTaken = Math.floor((Date.now() - startedAtRef.current) / 1000)

    const finalQuestions = questionsRef.current
      .map((q, i) => (q ? { ...q, sectionId: q._sectionId || q.sectionId, _absoluteIndex: i, _timeSpent: Math.round(timesRef.current[i] || 0), _answerChanges: changesRef.current[i] || [], _attemptOrder: attemptOrderRef.current.indexOf(i) + 1 || null, _visited: !!visited[i], _confidence: practice ? (confidence[i] || null) : null, _answeredAtSec: answeredAtRef.current[i] ?? null } : null))
      .filter(Boolean)
    const finalAnswers = {}
    finalQuestions.forEach((q, newIdx) => {
      const origIdx = q._absoluteIndex
      if (answers[origIdx] !== undefined) finalAnswers[newIdx] = answers[origIdx]
    })

    const payload = { examType, mode: practice ? 'practice' : 'exam', questions: finalQuestions, answers: finalAnswers, timeTaken, userId: u?.uid, userName: u?.name }
    try { localStorage.setItem('edubridge_pending_submit', JSON.stringify({ payload, savedAt: Date.now(), test })) } catch {}

    const tryOnce = async () => {
      const res = await fetch('/api/test/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      if (!res.ok) throw new Error('http ' + res.status)
      return res.json()
    }

    let attempt = 0
    while (attempt < 3) {
      try {
        const data = await tryOnce()
        const testId = data.testId
        saveTest({ ...data, id: testId, examType, examName: test.examName, sections: test.sections, questions: data.questions || finalQuestions, answers: finalAnswers, completedAt: Date.now(), durationMinutes: test.durationMinutes })
        try { localStorage.removeItem('edubridge_pending_submit') } catch {}
        addSeenTopics(u?.uid || 'anon', examType, seenTopicsRef.current)
        router.push(`/dashboard/results/${testId}`)
        return
      } catch (e) {
        attempt++
        if (attempt < 3) {
          toast.warning('Submission is taking time. Your answers are saved. Retrying automatically.')
          await new Promise(r => setTimeout(r, 1500 * attempt))
        }
      }
    }
    setSubmitting(false); setPhase('running')
    toast.error('Could not submit. Your answers are saved locally — please retry when your connection is stable.')
  }, [submitting, examType, test, answers, router, visited, practice, confidence])

  // Warn before closing/refreshing the tab mid-test (progress would be lost)
  useEffect(() => {
    if (phase !== 'running') return
    const h = (e) => { e.preventDefault(); e.returnValue = '' }
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [phase])

  useEffect(() => {
    if (phase === 'running' && secondsLeft === 0) { toast.warning('Time up! Auto-submitting…'); submit() }
  }, [secondsLeft, phase, submit])

  // ── LOADING ────────────────────────────────────────────────────────────────
  // No question bank for this exam yet
  if (phase === 'closed') {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="w-full max-w-md text-center eb-card p-7 sm:p-9">
          <div className="relative z-10">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-cream-200 flex items-center justify-center">
              <Lock className="w-7 h-7 text-forest-700/60" />
            </div>
            <h1 className="mt-5 text-2xl sm:text-3xl font-black tracking-tight text-forest-950">{EXAM_LABELS[examType] || 'This exam'} tests are coming soon</h1>
            <p className="mt-2 text-forest-700/70">We are adding its question bank. Right now you can take a full NEET mock test.</p>
            <div className="mt-6 flex flex-col gap-2.5">
              <button onClick={() => router.push('/dashboard/mock-test/neet')} className="eb-btn-gold justify-center py-3.5">Take NEET mock test</button>
              <button onClick={() => router.push('/dashboard/mock-test')} className="eb-btn-outline justify-center py-3">See all mock tests</button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (phase === 'loading') {
    return (
      <div className="-mt-8 -mx-4 min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
        <div className="w-full max-w-xl text-center">
          <div className="relative w-24 h-24 mx-auto">
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-forest-700 to-forest-950 animate-pulse-soft" />
            <div className="absolute inset-0 rounded-3xl flex items-center justify-center"><Sparkles className="w-10 h-10 text-gold-300" /></div>
            <div className="absolute -inset-3 rounded-3xl border-2 border-gold-400/40 animate-ping" />
          </div>
          <h1 className="mt-8 text-3xl lg:text-4xl font-black tracking-tight text-forest-950">
            Setting up your <span className="text-gold-600">{EXAM_LABELS[examType]}</span> mock
          </h1>
          <p className="mt-2 text-forest-700/70">Questions from the EduBridge question bank · Exam-style timer and marking.</p>
          <div className="mt-8 space-y-2 text-left max-w-md mx-auto">
            {LOADING_STEPS.map((s, i) => (
              <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border transition-all duration-300 ${i <= loadStep ? 'bg-white/80 border-gold-300 shadow-card-soft' : 'bg-cream-100/40 border-cream-300'}`}>
                {i < loadStep ? <CheckCircle2 className="w-5 h-5 text-forest-700 flex-shrink-0" />
                  : i === loadStep ? <Loader2 className="w-5 h-5 text-gold-600 animate-spin flex-shrink-0" />
                  : <div className="w-5 h-5 rounded-full border-2 border-cream-400 flex-shrink-0" />}
                <span className={`text-sm ${i <= loadStep ? 'font-semibold text-forest-900' : 'text-forest-700/40'}`}>{s}</span>
              </div>
            ))}
          </div>
          <p className="mt-10 text-sm italic text-forest-700/60">{motivation}</p>
        </div>
      </div>
    )
  }

  // ── BRIEFING ───────────────────────────────────────────────────────────────
  if (phase === 'briefing' && test) {
    const b = getBriefing(examType)
    const startNow = (asPractice = false) => { setPractice(asPractice); startedAtRef.current = Date.now(); setPhase('running') }
    return (
      <div className="-mt-8 -mx-4 min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-2xl">
          <div className="eb-card-dark p-5 sm:p-9 lg:p-12 relative overflow-hidden">
            <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-gold-400/20 blur-3xl" />
            <div className="relative z-10">
              <div className="eb-pill mb-3" style={{ background: 'rgba(212,175,55,0.18)', color: '#E2BD3F', border: '1px solid rgba(212,175,55,0.4)' }}>
                <Sparkles className="w-3 h-3" /> 30-second briefing
              </div>
              <h1 className="text-3xl lg:text-4xl font-black tracking-tight text-white">Before you begin — read this carefully.</h1>
              <p className="text-cream-200 mt-2">{test.examName || EXAM_LABELS[examType]} · Fresh AI-generated questions</p>
              <div className="mt-7 grid sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-gold-400/30 bg-white/5 p-4">
                  <p className="text-[10px] tracking-widest text-gold-300 font-bold">PATTERN</p>
                  <p className="text-sm font-bold text-white mt-1 leading-tight">{b.pattern}</p>
                </div>
                <div className="rounded-xl border border-gold-400/30 bg-white/5 p-4">
                  <p className="text-[10px] tracking-widest text-gold-300 font-bold">MARKING</p>
                  <p className="text-sm font-bold text-white mt-1 leading-tight">{b.marking}</p>
                </div>
                <div className="rounded-xl border border-gold-400/30 bg-white/5 p-4">
                  <p className="text-[10px] tracking-widest text-gold-300 font-bold">PER QUESTION</p>
                  <p className="text-sm font-bold text-white mt-1 leading-tight">{b.secondsPerQ} seconds avg</p>
                </div>
              </div>
              <div className="mt-5 p-4 rounded-xl bg-gradient-to-br from-gold-300/15 to-gold-500/15 border border-gold-400/40">
                <p className="text-[10px] tracking-widest text-gold-300 font-bold mb-1">TOPPER STRATEGY</p>
                <p className="text-cream-50 leading-relaxed">{b.tip}</p>
              </div>
              <div className="mt-7 flex items-center justify-between flex-wrap gap-3">
                <div className="text-xs text-cream-300">Exam mode auto-starts in <span className="font-extrabold text-gold-300 text-base">{briefingSecs}s</span><br /><span className="text-cream-300/70">Practice mode: tap how sure you are on each question.</span></div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => startNow(true)} className="px-5 py-3.5 rounded-xl border border-gold-400/50 text-gold-200 font-bold text-sm hover:bg-white/5" title="Tap Sure / Not sure / Guess on each question">Practice mode</button>
                  <button onClick={() => startNow(false)} className="eb-btn-gold px-7 py-3.5 text-base">Start Test <ChevronRight className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── SUBMITTING ─────────────────────────────────────────────────────────────
  if (phase === 'submitting') {
    return (
      <div className="-mt-8 -mx-4 min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
        <div className="w-full max-w-md text-center">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-gold-300 to-gold-500 flex items-center justify-center shadow-gold-glow">
            <Brain className="w-10 h-10 text-forest-900" />
          </div>
          <h1 className="mt-7 text-2xl lg:text-3xl font-black text-forest-950">Analysing your performance…</h1>
          <p className="mt-2 text-forest-700/70">Generating your personalised report…</p>
          <div className="mt-6 eb-progress h-2.5"><div className="eb-progress-fill animate-pulse" style={{ width: '85%' }} /></div>
          <p className="mt-6 text-xs text-forest-700/50 italic">{motivation}</p>
        </div>
      </div>
    )
  }

  // ── RUNNING ────────────────────────────────────────────────────────────────
  if (!test) return null
  const cur = questionsRef.current[idx]
  const curIsLoading = loadingIndices.has(idx)
  const curSection = sectionRanges[activeSection] || sectionRanges[0]

  const counts = { answered: 0, notAnswered: 0, notVisited: 0, marked: 0, answeredMarked: 0 }
  for (let i = 0; i < totalQuestions; i++) {
    const a = answers[i] !== undefined && answers[i] !== ''
    const v = visited[i]
    const m = marked[i]
    if (m && a) counts.answeredMarked++
    else if (m) counts.marked++
    else if (a) counts.answered++
    else if (v) counts.notAnswered++
    else counts.notVisited++
  }
  const mm = Math.floor(secondsLeft / 60), ss = secondsLeft % 60
  const timeLow = secondsLeft < 300

  let optionalCounter = null
  if (curSection?.optional && curSection?.attemptCount) {
    let attempted = 0
    for (let i = curSection.start; i < curSection.end; i++) if (answers[i] !== undefined && answers[i] !== '') attempted++
    optionalCounter = { attempted, cap: curSection.attemptCount }
  }

  const isAnswered = (v) => v !== undefined && v !== ''
  const setAnswer = (val) => {
    if (optionalCounter && !isAnswered(answers[idx]) && optionalCounter.attempted >= optionalCounter.cap) {
      return toast.error(`You can attempt only ${optionalCounter.cap} questions in this section. Clear another answer first to attempt this one.`)
    }
    const from = answers[idx]
    if (from !== undefined && from !== val) (changesRef.current[idx] ||= []).push({ from, to: val })
    if (!attemptOrderRef.current.includes(idx)) attemptOrderRef.current.push(idx)
    answeredAtRef.current[idx] = Math.round((Date.now() - startedAtRef.current) / 1000)
    setAnswers(a => ({ ...a, [idx]: val }))
  }
  const clearAnswer = () => {
    if (answers[idx] !== undefined) (changesRef.current[idx] ||= []).push({ from: answers[idx], to: null })
    delete answeredAtRef.current[idx]
    setAnswers(a => { const c = { ...a }; delete c[idx]; return c })
  }
  const goToIdx = (i) => setIdx(Math.max(0, Math.min(totalQuestions - 1, i)))
  const saveAndNext = () => {
    const v = answers[idx]
    if (cur?.type === 'numerical' && isAnswered(v) && !/^-?\d+(\.\d+)?$/.test(String(v))) {
      return toast.error('Please enter a valid number (e.g. 42, -3 or 3.14)')
    }
    if (idx === totalQuestions - 1) return toast.info('This is the last question. Review your answers or click "Submit Test" at the top.')
    goToIdx(idx + 1)
  }

  const answeredCount = Object.keys(answers).filter(k => answers[k] !== '').length
  const letter = (i) => String.fromCharCode(65 + i)

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-cream-50">
      {/* Mid-test motivator */}
      {midBanner && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[48] w-[92%] max-w-xl">
          <div className={`rounded-2xl p-4 shadow-2xl border-2 backdrop-blur ${midBanner.tone === 'forest' ? 'border-forest-500 bg-gradient-to-br from-forest-700 to-forest-950 text-cream-50' : midBanner.tone === 'gold' ? 'border-gold-400 bg-gradient-to-br from-gold-300 to-gold-500 text-forest-900' : 'border-rose-500 bg-gradient-to-br from-rose-500 to-rose-700 text-white'}`}>
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0"><Flag className="w-4 h-4" /></div>
              <div>
                <p className="font-extrabold text-lg leading-tight">Halfway there. Your pace is {midBanner.tag}.</p>
                <p className="text-sm opacity-90 mt-0.5">{midBanner.detail}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Top bar ── */}
      <header className="flex-shrink-0 bg-gradient-to-r from-forest-700 via-forest-800 to-forest-950 text-white shadow-card-soft">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 sm:h-[72px] grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <div className="min-w-0">
            <p className="font-extrabold text-sm sm:text-base leading-tight truncate">{curSection?.name}</p>
            <div className="relative inline-flex items-center mt-0.5">
              <select
                value={activeSection}
                onChange={e => { const i = Number(e.target.value); setActiveSection(i); goToIdx(sectionRanges[i].start) }}
                className="appearance-none bg-transparent text-cream-300/80 text-[11px] sm:text-sm font-semibold pr-5 cursor-pointer focus:outline-none max-w-[42vw] truncate"
                aria-label="Switch section"
              >
                {sectionRanges.map((s, i) => <option key={s.id} value={i} className="text-forest-950">{s.name}{s.optional ? ' (optional)' : ''}</option>)}
              </select>
              <ChevronLeft className="w-3.5 h-3.5 -rotate-90 text-cream-300/80 absolute right-0 pointer-events-none" />
            </div>
          </div>
          <div className="text-center">
            <p className={`font-black tabular-nums tracking-wide text-xl sm:text-2xl leading-none ${timeLow ? 'text-rose-300 animate-pulse-soft' : 'text-gold-300'}`}>
              {String(mm).padStart(2, '0')} : {String(ss).padStart(2, '0')}
            </p>
            <p className="text-[10px] sm:text-xs text-cream-200/80 font-semibold tracking-wide mt-1">{test.examName || EXAM_LABELS[examType]}</p>
          </div>
          <div className="flex items-center justify-end gap-1.5 sm:gap-2">
            <button onClick={() => setRoughOpen(true)} className="inline-flex items-center gap-1.5 h-9 sm:h-10 px-2.5 sm:px-4 rounded-lg text-sm font-semibold border border-gold-400/40 text-cream-50 hover:bg-white/10" title="Rough paper">
              <PenLine className="w-4 h-4" /> <span className="hidden md:inline">Rough Paper</span>
            </button>
            <AlertDialog>
              <AlertDialogTrigger asChild><button className="h-9 sm:h-10 px-3 sm:px-5 rounded-lg text-sm font-extrabold bg-gradient-to-br from-gold-300 to-gold-500 text-forest-950 shadow-gold-glow hover:brightness-105">Submit</button></AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Submit your test?</AlertDialogTitle>
                  <AlertDialogDescription>
                    You have answered {answeredCount} out of {totalQuestions} questions. {totalQuestions - answeredCount} questions are unattempted. Are you sure you want to submit?
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Keep going</AlertDialogCancel>
                  <AlertDialogAction onClick={submit} className="bg-forest-700 hover:bg-forest-800">Yes, submit</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </header>
      <RoughPaper open={roughOpen} onClose={() => setRoughOpen(false)} />

      {/* ── Question strip ── */}
      <div className="flex-shrink-0 border-b border-cream-300 bg-cream-100">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center gap-3">
          <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-forest-700 to-forest-950 text-gold-300 font-black flex items-center justify-center text-sm sm:text-base flex-shrink-0">{idx + 1}</span>
          <div className="flex items-center gap-1.5 min-w-0 overflow-hidden">
            {cur && <span className={`text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${cur.isPYQ ? 'bg-gold-100 text-gold-800' : cur.bankLabel ? 'bg-forest-50 text-forest-800' : 'bg-amber-50 text-amber-700'}`}>{cur.isPYQ ? tr('Official question') : (cur.bankLabel || tr('Predicted Practice'))}</span>}
            {optionalCounter && <span className="text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-full bg-forest-50 text-forest-800 whitespace-nowrap">Attempt {optionalCounter.attempted}/{optionalCounter.cap}</span>}
          </div>
          <div className="ml-auto flex items-center gap-2">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none text-sm font-semibold text-forest-800">
              <input type="checkbox" checked={!!marked[idx]} onChange={() => setMarked(m => ({ ...m, [idx]: !m[idx] }))} className="w-4 h-4 sm:w-5 sm:h-5 accent-purple-600" />
              <span className="hidden sm:inline">{tr('Mark for Review')}</span>
              <Flag className={`w-4 h-4 sm:hidden ${marked[idx] ? 'text-purple-600' : 'text-slate-400'}`} />
            </label>
            {isAnswered(answers[idx]) && (
              <button onClick={clearAnswer} className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-lg border border-cream-400 text-xs sm:text-sm font-bold text-forest-800 hover:border-rose-400 hover:text-rose-600">{tr('Clear')}</button>
            )}
          </div>
        </div>
      </div>

      {/* ── Body: question | answer ── */}
      <main className="flex-1 min-h-0 overflow-y-auto lg:overflow-hidden">
        <div className="max-w-7xl mx-auto h-full lg:grid lg:grid-cols-2">
          {curIsLoading || !cur ? (
            <div className="lg:col-span-2 h-full min-h-[50vh] flex flex-col items-center justify-center gap-3 text-center">
              <Loader2 className="w-8 h-8 text-gold-600 animate-spin" />
              <p className="text-sm font-semibold text-forest-700/60">Preparing your next question…</p>
            </div>
          ) : (
            <>
              {/* Left: question */}
              <section className="lg:h-full lg:overflow-y-auto px-4 sm:px-8 lg:px-10 py-5 sm:py-8 lg:border-r border-cream-300">
                {cur.imageFull && cur.image ? (
                  <figure>
                    <img src={cur.image} alt={cur.question} className="w-full max-w-2xl rounded-lg border border-slate-200 bg-white p-2" />
                    <figcaption className="sr-only">{cur.question}</figcaption>
                  </figure>
                ) : (
                  <article className="relative w-full lg:min-h-full rounded-md bg-white border border-cream-300 shadow-card-soft px-4 sm:px-7 py-5 sm:py-6">
                    <span className="absolute left-0 top-5 bottom-5 w-[3px] rounded-r bg-gradient-to-b from-gold-400 to-forest-700" aria-hidden />
                    <div className="font-serif text-[15px] sm:text-base lg:text-[17px] text-forest-950 leading-[1.75] break-words">
                      <PaperQuestion text={cur.question} />
                    </div>
                    {cur.image && <img src={cur.image} alt="Figure for this question" className="mt-5 mx-auto max-w-full rounded border border-cream-200 bg-white" />}
                  </article>
                )}
              </section>

              {/* Right: answer */}
              <section className="lg:h-full lg:overflow-y-auto px-4 sm:px-8 lg:px-10 py-5 sm:py-8 border-t lg:border-t-0 border-cream-300 pb-8">
                <p className="font-serif text-base sm:text-[17px] text-forest-950 leading-snug mb-4 sm:mb-5">
                  {cur.type === 'numerical' ? 'Enter your answer as a number.' : 'Choose the correct answer.'}
                </p>
                {cur.type === 'numerical' ? (
                  <input
                    type="text"
                    inputMode="decimal"
                    value={numericalInput}
                    onChange={e => {
                      const v = e.target.value.replace(/[^\d.\-]/g, '')
                      if (optionalCounter && !isAnswered(answers[idx]) && v !== '' && optionalCounter.attempted >= optionalCounter.cap) {
                        return toast.error(`You can attempt only ${optionalCounter.cap} questions in this section. Clear another answer first.`)
                      }
                      setNumericalInput(v)
                      if (v !== '' && !attemptOrderRef.current.includes(idx)) attemptOrderRef.current.push(idx)
                      if (v !== '') answeredAtRef.current[idx] = Math.round((Date.now() - startedAtRef.current) / 1000)
                      setAnswers(a => ({ ...a, [idx]: v }))
                    }}
                    placeholder="e.g. 42 or 3.14"
                    className="w-full max-w-sm h-14 px-5 rounded-xl border-2 border-cream-400 bg-white text-2xl font-bold text-forest-950 focus:outline-none focus:border-forest-700"
                  />
                ) : (
                  <div className="space-y-2.5">
                    {cur.options?.map((opt, i) => {
                      const active = answers[idx] === i
                      return (
                        <button key={i} onClick={() => setAnswer(i)}
                          className={`w-full text-left px-3.5 sm:px-4 py-3 rounded-xl border-2 transition flex gap-3 items-center ${active ? 'border-forest-700 bg-gradient-to-br from-forest-50 to-cream-100 shadow-card-soft' : 'border-cream-300 bg-white hover:border-gold-400'}`}>
                          <span className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold flex-shrink-0 ${active ? 'bg-gradient-to-br from-forest-700 to-forest-950 border-forest-800 text-gold-300' : 'border-cream-400 bg-cream-100 text-forest-800'}`}>{letter(i)}</span>
                          <span className="font-serif text-[15px] sm:text-base text-forest-950 leading-snug min-w-0 break-words">
                            <Inline text={opt} />
                            {cur.optionImages?.[i] && <img src={cur.optionImages[i]} alt={`Option ${letter(i)}`} className="mt-2 max-h-40 rounded border border-slate-200 bg-white" />}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )}
                {practice && (
                  <div className="mt-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-forest-700/60 mb-2">How sure are you? <span className="normal-case font-semibold tracking-normal">(optional)</span></p>
                    <div className="flex flex-wrap gap-2">
                      {[['sure', 'Sure'], ['unsure', 'Not sure'], ['guess', 'Guess']].map(([k, l]) => {
                        const on = confidence[idx] === k
                        return (
                          <button key={k} onClick={() => setConfidence(c => { const n = { ...c }; if (on) delete n[idx]; else n[idx] = k; return n })}
                            className={`h-9 px-4 rounded-full border-2 text-sm font-bold transition ${on ? 'border-forest-700 bg-forest-800 text-gold-300' : 'border-cream-300 bg-white text-forest-800 hover:border-gold-400'}`}>{l}</button>
                        )
                      })}
                    </div>
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </main>

      {/* ── Bottom bar ── */}
      <footer className="flex-shrink-0 border-t border-cream-300 bg-cream-100" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 sm:h-[72px] grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <div className="hidden sm:block text-xs text-forest-700/70 font-semibold">{answeredCount}/{totalQuestions} answered</div>
          <button onClick={() => setPaletteOpen(true)} className="sm:col-start-2 col-span-1 inline-flex items-center gap-2 h-10 sm:h-11 px-4 sm:px-6 rounded-full bg-gradient-to-br from-forest-700 to-forest-950 text-gold-300 font-bold text-sm whitespace-nowrap shadow-card-soft hover:brightness-110">
            <span className="grid grid-cols-3 gap-[2px]" aria-hidden>{Array.from({ length: 9 }).map((_, k) => <span key={k} className="w-[3px] h-[3px] rounded-full bg-gold-300" />)}</span>
            {tr('All questions')}
          </button>
          <div className="flex items-center justify-end gap-2">
            <button onClick={() => goToIdx(idx - 1)} disabled={idx === 0} className="h-10 sm:h-11 px-3 sm:px-6 rounded-lg border-2 border-cream-400 bg-white font-bold text-sm text-forest-800 disabled:opacity-40 hover:border-forest-500">Back</button>
            <button onClick={saveAndNext} className="h-10 sm:h-11 px-4 sm:px-7 rounded-lg bg-gradient-to-br from-gold-300 to-gold-500 text-forest-950 font-extrabold text-sm shadow-gold-glow hover:brightness-105">Next</button>
          </div>
        </div>
      </footer>

      {/* ── Question palette ── */}
      {paletteOpen && (
        <div className="fixed inset-0 z-[45] flex items-end sm:items-center justify-center bg-black/40" onClick={() => setPaletteOpen(false)}>
          <div className="w-full sm:max-w-xl max-h-[80vh] overflow-y-auto bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl p-5" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-[10px] tracking-widest text-slate-500 font-bold">SECTION</p>
                <p className="font-extrabold text-slate-900">{curSection?.name}</p>
              </div>
              <button onClick={() => setPaletteOpen(false)} className="w-9 h-9 rounded-lg hover:bg-slate-100 text-slate-500" aria-label="Close">✕</button>
            </div>
            <div className="flex gap-1.5 overflow-x-auto pb-2 mb-3 -mx-1 px-1">
              {sectionRanges.map((s, i) => (
                <button key={s.id} onClick={() => { setActiveSection(i); goToIdx(s.start) }}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap border ${i === activeSection ? 'bg-gradient-to-br from-forest-700 to-forest-950 text-gold-300 border-forest-800' : 'bg-white text-forest-800 border-cream-300'}`}>{s.name}</button>
              ))}
            </div>
            <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
              {Array.from({ length: curSection.end - curSection.start }).map((_, k) => {
                const i = curSection.start + k
                const a = isAnswered(answers[i]), v = visited[i], m = marked[i], isCur = i === idx
                let cls = 'bg-white border-slate-300 text-slate-700'
                if (m && a) cls = 'bg-emerald-600 text-white border-emerald-600'
                else if (m) cls = 'bg-purple-600 text-white border-purple-600'
                else if (a) cls = 'bg-emerald-600 text-white border-emerald-600'
                else if (v) cls = 'bg-rose-500 text-white border-rose-500'
                return (
                  <button key={i} onClick={() => { goToIdx(i); setPaletteOpen(false) }}
                    className={`relative h-10 rounded-lg text-sm font-bold border-2 ${cls} ${isCur ? 'ring-2 ring-gold-400 ring-offset-2 ring-offset-white' : ''}`}>
                    {k + 1}
                    {m && a && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-purple-500 ring-2 ring-white" />}
                  </button>
                )
              })}
            </div>
            <div className="mt-5 pt-4 border-t border-slate-200 grid grid-cols-2 gap-2 text-[11px]">
              <Legend className="from-emerald-500 to-emerald-700" label={`Answered ${counts.answered}`} />
              <Legend className="from-rose-400 to-rose-600" label={`Not Answered ${counts.notAnswered}`} />
              <Legend white label={`Not Visited ${counts.notVisited}`} />
              <Legend className="from-purple-500 to-purple-700" label={`Marked ${counts.marked}`} />
              <Legend className="from-emerald-500 to-emerald-700" dot label={`Ans+Marked ${counts.answeredMarked}`} />
            </div>
            {timeLow && (
              <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl flex gap-2">
                <AlertCircle className="w-4 h-4 text-rose-700 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-rose-800 font-semibold">Less than 5 min left. Auto-submit at 0:00.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function Legend({ className, label, white, dot }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`relative w-4 h-4 rounded ${white ? 'bg-white border border-cream-400' : `bg-gradient-to-br ${className}`}`}>
        {dot && <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-purple-500 ring-1 ring-white" />}
      </div>
      <span className="text-forest-700/70 font-semibold">{label}</span>
    </div>
  )
}
