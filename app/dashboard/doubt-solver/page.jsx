'use client'
import { toast } from 'sonner'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Sparkles, Send, Brain, Loader2, CheckCircle2, BookOpen, Tag, Flame, ArrowRight, MessageCircle } from 'lucide-react'
import { getUser, EXAM_LABELS } from '@/lib/userStore'
import { SHOW_COACHING } from '@/lib/features'

// LocalStorage key for chat history (so detected topics persist)
const KEY = 'edubridge_doubt_history'

function loadHistory() {
  if (typeof window === 'undefined') return []
  try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] }
}
function saveHistory(arr) {
  if (typeof window === 'undefined') return
  try { localStorage.setItem(KEY, JSON.stringify(arr.slice(-100))) } catch { /* ignore quota */ }
}

export default function DoubtSolverPage() {
  const [user, setUser] = useState(null)
  const [history, setHistory] = useState([]) // [{q, a, topic, time}]
  const [draft, setDraft] = useState('')
  const [thinking, setThinking] = useState(false)
  const endRef = useRef(null)

  // Daily Question of the Day
  const [qotd, setQotd] = useState(null)
  const [qotdLoading, setQotdLoading] = useState(true)
  const [qotdPick, setQotdPick] = useState(null) // selected option index
  const [qotdRevealed, setQotdRevealed] = useState(false)

  useEffect(() => {
    const u = getUser(); setUser(u)
    setHistory(loadHistory())
  }, [])

  useEffect(() => {
    if (!user) return
    const examType = user.examType || 'upsc'
    setQotdLoading(true)
    fetch(`/api/ai/qotd?examType=${examType}`)
      .then(r => r.json())
      .then(d => setQotd(d))
      .finally(() => setQotdLoading(false))
  }, [user])

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [history])

  // NEET question of the day: fetch the answer from the server only after a pick.
  useEffect(() => {
    const q = qotd?.question
    if (!q?.checkable || qotdPick === null || qotdPick === undefined || q.correctAnswer !== undefined) return
    fetch('/api/ai/qotd/check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: q.id, answer: qotdPick }) })
      .then(r => r.ok ? r.json() : null)
      .then(res => res && setQotd(d => ({ ...d, question: { ...d.question, correctAnswer: res.correctAnswer, explanation: res.explanation } })))
      .catch(() => {})
  }, [qotd, qotdPick])

  // Topic frequency for pills
  const topicStats = useMemo(() => {
    const m = {}
    history.forEach(h => { if (h.topic) m[h.topic] = (m[h.topic] || 0) + 1 })
    return Object.entries(m).map(([topic, count]) => ({ topic, count })).sort((a, b) => b.count - a.count)
  }, [history])
  const maxCount = topicStats[0]?.count || 1

  const ask = async () => {
    if (thinking) return
    if (!draft.trim()) return toast.error('Please type your doubt first')
    if (draft.trim().length < 5) return toast.error('Your question is too short — please add a little more detail')
    const q = draft.trim()
    setDraft('')
    setThinking(true)
    const examType = user?.examType || 'upsc'
    try {
      // Parallel: topic detection + answer generation
      const [topicRes, answerRes] = await Promise.all([
        fetch('/api/ai/topic-detect', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: q, examType }) }).then(r => r.json()).catch(() => ({ topic: 'General' })),
        fetch('/api/ai/doubt-solver', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: q, examType }) }).then(r => r.json()).catch(() => ({ answer: '' })),
      ])
      if (!answerRes.answer) {
        setDraft(q)
        toast.error('Could not get an answer right now. Please check your connection and try again.')
        return
      }
      const entry = { q, a: answerRes.answer, topic: topicRes.topic || 'General', time: Date.now() }
      const next = [...history, entry]
      setHistory(next); saveHistory(next)
    } finally { setThinking(false) }
  }

  if (!user) return <div className="text-forest-700/60">Loading…</div>

  const examLabel = EXAM_LABELS[user.examType] || 'UPSC'

  return (
    <div className="space-y-7">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <div className="eb-pill eb-pill-gold mb-2"><Sparkles className="w-3 h-3" /> AI Doubt Solver</div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-forest-950">Ask anything. Get a {examLabel}-grade answer.</h1>
          <p className="text-forest-700/70 mt-1">Powered by Gemini. Topics you ask about are tracked to spot your weak areas automatically.</p>
        </div>
      </div>

      {/* Daily Question of the Day */}
      <div className="eb-card-dark p-5 sm:p-7 lg:p-9 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-gold-400/15 blur-3xl" />
        <div className="relative z-10">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="eb-pill" style={{ background: 'rgba(212,175,55,0.18)', color: '#E2BD3F', border: '1px solid rgba(212,175,55,0.4)' }}><Flame className="w-3 h-3" /> Question of the Day</div>
            <p className="text-[10px] tracking-widest text-gold-300 font-bold">{qotd?.date || 'TODAY'} · {examLabel.toUpperCase()}</p>
          </div>
          <h2 className="font-black text-xl sm:text-2xl text-white mt-3">One high-probability {examLabel.split(' ')[0]} question. Every morning.</h2>
          {qotdLoading ? (
            <p className="mt-5 text-cream-200"><Loader2 className="w-4 h-4 inline animate-spin mr-2" /> Fetching today’s question…</p>
          ) : qotd?.question ? (
            <div className="mt-5">
              <p className="text-cream-50 font-bold leading-relaxed">{qotd.question.question}</p>
              <div className="mt-4 grid sm:grid-cols-2 gap-2">
                {qotd.question.options.map((opt, i) => {
                  const picked = qotdRevealed
                  const isCorrect = i === qotd.question.correctAnswer
                  const isPicked = qotdPick === i
                  let cls = 'border-white/20 bg-white/5 text-cream-50 hover:border-gold-400/60'
                  if (picked) {
                    if (isCorrect) cls = 'border-emerald-400 bg-emerald-500/20 text-white'
                    else if (isPicked) cls = 'border-rose-400 bg-rose-500/20 text-white'
                    else cls = 'border-white/15 bg-white/5 text-cream-200'
                  }
                  return (
                    <button key={i} disabled={picked} onClick={() => { setQotdPick(i); setQotdRevealed(true) }} className={`text-left p-3 rounded-xl border-2 font-semibold text-sm transition disabled:cursor-default ${cls}`}>
                      <span className="font-extrabold mr-2">{String.fromCharCode(65 + i)}.</span>{opt}
                    </button>
                  )
                })}
              </div>
              {qotdRevealed && (
                <div className="mt-4 p-4 rounded-xl bg-gradient-to-br from-gold-300/15 to-gold-500/15 border border-gold-400/40">
                  <p className="text-[10px] tracking-widest text-gold-300 font-bold">EXPLANATION</p>
                  <p className="text-cream-50 mt-1 leading-relaxed">{qotd.question.explanation}</p>
                  <p className="text-[10px] tracking-widest text-gold-300 font-bold mt-3">TOPIC · {qotd.question.topic}</p>
                </div>
              )}
              <p className="text-[10px] text-cream-300/70 mt-3">Also sent to your WhatsApp every morning at 7am with the answer revealed at 9am.</p>
            </div>
          ) : (
            <p className="mt-5 text-cream-200">No question for today.</p>
          )}
        </div>
      </div>

      {/* Topic detection pills (above chat) */}
      {topicStats.length > 0 && (
        <div className="eb-card p-5">
          <div className="relative z-10">
            <div className="flex items-center gap-2 flex-wrap mb-3">
              <Tag className="w-4 h-4 text-gold-600" />
              <p className="font-extrabold text-forest-950 text-sm">Topics you ask about most</p>
              <p className="text-xs text-forest-700/60 italic">— feeds directly into your weak area heatmap.</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              {topicStats.map(t => {
                const weight = t.count / maxCount
                const size = weight >= 0.75 ? 'text-base px-4 py-2' : weight >= 0.5 ? 'text-sm px-3.5 py-1.5' : 'text-xs px-3 py-1'
                const tone = weight >= 0.75 ? 'bg-gradient-to-br from-gold-300 to-gold-500 text-forest-900 border-gold-500 font-extrabold' : weight >= 0.5 ? 'bg-gradient-to-br from-forest-700 to-forest-900 text-gold-300 border-forest-800 font-bold' : 'bg-cream-200 text-forest-800 border-cream-400 font-bold'
                return <span key={t.topic} className={`inline-flex items-center gap-1.5 rounded-full border-2 ${size} ${tone}`}>{t.topic}<span className="opacity-70 font-mono text-[10px]">×{t.count}</span></span>
              })}
            </div>
          </div>
        </div>
      )}

      {/* Chat */}
      <div className="eb-card p-5 sm:p-7">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-forest-700 to-forest-950 flex items-center justify-center"><MessageCircle className="w-4 h-4 text-gold-300" /></div>
            <div>
              <p className="font-extrabold text-forest-950">Your doubts</p>
              <p className="text-xs text-forest-700/60">Powered by Gemini · 24×7</p>
            </div>
          </div>
          <div className="space-y-3 max-h-[60vh] sm:max-h-[480px] overflow-y-auto pr-1 scrollbar-thin">
            {history.length === 0 && (
              <div className="text-center py-10 text-forest-700/50">
                <Brain className="w-12 h-12 mx-auto opacity-30" />
                <p className="mt-3 text-sm font-semibold">Ask your first doubt below.</p>
                <p className="text-xs italic mt-1">e.g. “Explain the difference between Article 370 and 371 in simple terms.”</p>
              </div>
            )}
            {history.map((h, i) => (
              <div key={i} className="space-y-2">
                <div className="flex items-start gap-3 justify-end">
                  <div className="max-w-[80%] p-3 rounded-2xl rounded-tr-sm bg-gradient-to-br from-forest-700 to-forest-900 text-cream-50 text-sm leading-relaxed shadow-card-soft">{h.q}</div>
                  <div className="w-8 h-8 rounded-lg bg-gold-400 text-forest-900 font-extrabold flex items-center justify-center text-xs flex-shrink-0">{(user.name || 'U')[0]}</div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gold-300 to-gold-500 text-forest-900 flex items-center justify-center flex-shrink-0"><Sparkles className="w-4 h-4" /></div>
                  <div className="max-w-[80%]">
                    {h.topic && <span className="eb-pill eb-pill-cream text-[10px] mb-1"><Tag className="w-3 h-3" />{h.topic}</span>}
                    <div className="p-3 rounded-2xl rounded-tl-sm bg-cream-100 border border-cream-300 text-forest-900 text-sm leading-relaxed whitespace-pre-wrap">{h.a}</div>
                  </div>
                </div>
              </div>
            ))}
            {thinking && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gold-300 to-gold-500 text-forest-900 flex items-center justify-center flex-shrink-0"><Sparkles className="w-4 h-4" /></div>
                <div className="p-3 rounded-2xl bg-cream-100 border border-cream-300 text-forest-700/70 text-sm"><Loader2 className="w-3.5 h-3.5 inline animate-spin mr-1" /> Thinking…</div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="mt-4 flex gap-2">
            <input value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') ask() }} placeholder={`Ask your ${examLabel.split(' ')[0]} doubt — e.g. “Explain GST”`} className="flex-1 min-w-0 h-12 px-3 sm:px-4 rounded-xl border-2 border-cream-300 bg-white/80 text-sm font-semibold text-forest-900 focus:outline-none focus:border-forest-600" />
            <button onClick={ask} disabled={thinking} className="eb-btn-primary py-2.5 px-4 sm:px-5 flex-shrink-0 disabled:opacity-40" aria-label="Send"><Send className="w-4 h-4" /> <span className="hidden sm:inline">Send</span></button>
          </div>
        </div>
      </div>

      {/* Conversion link */}
      {SHOW_COACHING && <div className="eb-card p-5 bg-gradient-to-br from-gold-50 to-cream-100 border-gold-300">
        <div className="relative z-10 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <p className="font-extrabold text-forest-950">Asking 5+ doubts on the same topic?</p>
            <p className="text-sm text-forest-700/70">A live teacher closes this loop in 15 minutes. AI takes you 70% of the way — coaching does the rest.</p>
          </div>
          <a href="/dashboard/unacademy" className="eb-btn-gold py-2.5 px-5 text-sm w-full sm:w-auto justify-center">See coaching options <ArrowRight className="w-4 h-4" /></a>
        </div>
      </div>}
    </div>
  )
}
