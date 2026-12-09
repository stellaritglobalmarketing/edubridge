'use client'

import { useEffect, useState } from 'react'
import { Sparkles, Loader2, RefreshCw, BookOpen, TrendingUp, AlertCircle, ChevronDown, ChevronUp, Zap, Clock, Target, HelpCircle } from 'lucide-react'
import { getUser, EXAM_LABELS } from '@/lib/userStore'

export default function ExpectedQuestionsPage() {
  const [user, setUser] = useState(null)
  const [guessPaper, setGuessPaper] = useState([])
  const [loading, setLoading] = useState(true)
  const [openTopic, setOpenTopic] = useState(null)
  const [openSample, setOpenSample] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    const u = getUser()
    setUser(u)
    load(u)
  }, [])

  async function load(u) {
    setLoading(true)
    setError(null)
    const currentUser = u || getUser()
    const examType = currentUser?.examType || 'neet'
    try {
      const res = await fetch('/api/ai/expected-topics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examType, weakArea: currentUser?.weakArea || '' }),
      })
      const data = await res.json()
      if (data.topics?.length) {
        setGuessPaper(data.topics)
      } else {
        setError('Could not generate guess paper. Try again.')
      }
    } catch (e) {
      setError('Network error. Please try again.')
    }
    setLoading(false)
  }

  const examLabel = EXAM_LABELS?.[user?.examType] || user?.examType?.toUpperCase() || 'NEET'

  const probStyle = (p) => {
    if (p === 'Very High') return { pill: 'bg-red-100 text-red-700 border border-red-200', bar: 'bg-red-500', width: 'w-full' }
    if (p === 'High') return { pill: 'bg-orange-100 text-orange-700 border border-orange-200', bar: 'bg-orange-400', width: 'w-3/4' }
    return { pill: 'bg-yellow-100 text-yellow-700 border border-yellow-200', bar: 'bg-yellow-400', width: 'w-1/2' }
  }

  const veryHigh = guessPaper.filter(t => t.probability === 'Very High')
  const high = guessPaper.filter(t => t.probability === 'High')
  const medium = guessPaper.filter(t => t.probability === 'Medium')

  return (
    <div className="space-y-6 max-w-6xl mx-auto">

      {/* Header */}
      <div className="eb-card-dark p-5 sm:p-7 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-gold-400/10 blur-3xl" />
        <div className="relative z-10 flex items-start justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-gold-400" />
              <span className="text-xs font-bold tracking-widest text-gold-400">AI FORECAST ENGINE</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {examLabel} 2026 — Guess Paper
            </h1>
            <p className="text-cream-200 mt-1 text-sm">
              Predicted Practice · AI estimates, not a count of real papers and not a guarantee
            </p>
            {user?.weakArea && (
              <p className="text-gold-300 text-sm mt-1">
                Your weak area <strong>{user.weakArea}</strong> is included with extra focus
              </p>
            )}
          </div>
          <button
            onClick={() => load(user)}
            disabled={loading}
            className="eb-btn-gold px-5 py-2.5 text-sm flex items-center justify-center gap-2 w-full sm:w-auto"
          >
            {loading
              ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating...</>
              : <><RefreshCw className="w-4 h-4" /> Regenerate</>}
          </button>
        </div>

        {/* 6 method pills */}
        {!loading && guessPaper.length > 0 && (
          <div className="relative z-10 mt-5 flex flex-wrap gap-2">
            {['PYQ Frequency', 'NCERT Line Tracking', 'Gap Year Analysis', 'Chapter Weightage', 'Pattern Shift', 'Current Affairs Link'].map((m, i) => (
              <span key={i} className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white/10 text-cream-200 border border-white/20">
                {i + 1}. {m}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-forest-700/70 text-sm">
            <Loader2 className="w-4 h-4 animate-spin" />
            AI is preparing likely {examLabel} topics. This takes about a minute...
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="eb-card p-5 space-y-3">
                <div className="h-4 w-24 bg-cream-200 rounded animate-pulse" />
                <div className="h-5 w-40 bg-cream-300 rounded animate-pulse" />
                <div className="h-3 w-full bg-cream-100 rounded animate-pulse" />
                <div className="h-3 w-3/4 bg-cream-100 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="text-center py-16">
          <AlertCircle className="w-12 h-12 text-rose-400 mx-auto mb-3" />
          <p className="text-forest-700/70">{error}</p>
          <button onClick={() => load(user)} className="eb-btn-primary mt-4 px-6 py-2.5 text-sm">
            Try Again
          </button>
        </div>
      )}

      {/* Stats bar */}
      {!loading && !error && guessPaper.length > 0 && (
        <>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <div className="eb-card p-3 sm:p-4 text-center border-l-4 border-red-400">
              <div className="text-xl sm:text-2xl font-black text-red-600">{veryHigh.length}</div>
              <div className="text-[10px] sm:text-xs font-bold text-forest-700/60 mt-0.5 whitespace-nowrap">VERY HIGH</div>
              <div className="text-[10px] text-forest-700/40">AI estimate</div>
            </div>
            <div className="eb-card p-3 sm:p-4 text-center border-l-4 border-orange-400">
              <div className="text-xl sm:text-2xl font-black text-orange-600">{high.length}</div>
              <div className="text-[10px] sm:text-xs font-bold text-forest-700/60 mt-0.5 whitespace-nowrap">HIGH</div>
              <div className="text-[10px] text-forest-700/40">AI estimate</div>
            </div>
            <div className="eb-card p-3 sm:p-4 text-center border-l-4 border-yellow-400">
              <div className="text-xl sm:text-2xl font-black text-yellow-600">{medium.length}</div>
              <div className="text-[10px] sm:text-xs font-bold text-forest-700/60 mt-0.5 whitespace-nowrap">MEDIUM</div>
              <div className="text-[10px] text-forest-700/40">AI estimate</div>
            </div>
          </div>

          {/* Topic cards grouped by probability */}
          {[
            { label: 'VERY HIGH PROBABILITY — Attempt first in exam', topics: veryHigh, accent: 'border-red-300 bg-red-50/40' },
            { label: 'HIGH PROBABILITY — Study before exam day', topics: high, accent: 'border-orange-300 bg-orange-50/40' },
            { label: 'MEDIUM PROBABILITY — Cover if time permits', topics: medium, accent: 'border-yellow-300 bg-yellow-50/40' },
          ].map(({ label, topics, accent }) => topics.length > 0 && (
            <div key={label} className="space-y-3">
              <h2 className="text-xs font-extrabold tracking-widest text-forest-700/50 uppercase pt-2">{label}</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {topics.map((topic, i) => {
                  const gi = guessPaper.indexOf(topic)
                  const ps = probStyle(topic.probability)
                  return (
                    <div key={i} className={`eb-card p-5 border-l-4 ${accent} flex flex-col gap-3`}>

                      {/* Top row */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap mb-1.5">
                            <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${ps.pill}`}>
                              {topic.probability}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-forest-100 text-forest-700">
                              {topic.subject}
                            </span>
                            {topic.gapYearWarning && (
                              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 border border-purple-200 flex items-center gap-1">
                                <Zap className="w-2.5 h-2.5" /> OVERDUE
                              </span>
                            )}
                          </div>
                          <h3 className="font-extrabold text-base text-forest-950 leading-tight">{topic.topic}</h3>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className="text-xl font-black text-forest-700">{topic.timesAsked}x</div>
                          <div className="text-[10px] text-forest-700/50">in 10 yrs</div>
                        </div>
                      </div>

                      {/* Probability bar */}
                      <div className="w-full bg-cream-200 rounded-full h-1.5">
                        <div className={`h-1.5 rounded-full ${ps.bar} ${ps.width}`} />
                      </div>

                      {/* Why important */}
                      <p className="text-xs text-forest-700/70 leading-relaxed">{topic.whyImportant}</p>

                      {/* Meta row */}
                      <div className="space-y-1.5">
                        <div className="flex items-start gap-2 text-xs">
                          <BookOpen className="w-3.5 h-3.5 text-forest-600 mt-0.5 flex-shrink-0" />
                          <span className="text-forest-800 font-medium">{topic.ncertReference}</span>
                        </div>
                        <div className="flex items-start gap-2 text-xs">
                          <TrendingUp className="w-3.5 h-3.5 text-orange-500 mt-0.5 flex-shrink-0" />
                          <span className="text-forest-700/70">Asked in: {topic.previousYears}</span>
                        </div>
                        <div className="flex items-start gap-2 text-xs">
                          <Clock className="w-3.5 h-3.5 text-blue-500 mt-0.5 flex-shrink-0" />
                          <span className="text-forest-700/70">Last asked: <strong>{topic.lastAsked}</strong></span>
                        </div>
                        <div className="flex items-start gap-2 text-xs">
                          <Target className="w-3.5 h-3.5 text-purple-500 mt-0.5 flex-shrink-0" />
                          <span className="text-forest-700/70">Expected format: <strong>{topic.expectedQuestionType}</strong></span>
                        </div>
                      </div>

                      {/* Forecast method badge */}
                      <div className="text-[10px] font-bold text-forest-600/60 bg-forest-50 rounded px-2 py-1">
                        Forecast by: {topic.forecastMethod}
                      </div>

                      {/* Focus concepts */}
                      <div className="bg-cream-50 rounded-lg p-3 border border-cream-200">
                        <p className="text-[10px] font-extrabold text-forest-700 mb-1.5 tracking-wider">FOCUS CONCEPTS</p>
                        <div className="flex flex-wrap gap-1">
                          {topic.focusConcepts?.map((c, j) => (
                            <span key={j} className="text-[10px] bg-white border border-cream-300 rounded px-2 py-0.5 text-forest-700 font-medium">{c}</span>
                          ))}
                        </div>
                      </div>

                      {/* Study tip toggle */}
                      <button
                        onClick={() => setOpenTopic(openTopic === gi ? null : gi)}
                        className="w-full text-xs font-bold text-forest-700 hover:text-forest-900 flex items-center justify-center gap-1 py-1.5 border border-cream-300 rounded-lg bg-white/60 hover:bg-white transition"
                      >
                        {openTopic === gi
                          ? <><ChevronUp className="w-3.5 h-3.5" /> Hide study tip</>
                          : <><ChevronDown className="w-3.5 h-3.5" /> Show study tip</>}
                      </button>
                      {openTopic === gi && (
                        <div className="bg-forest-50 border border-forest-200 rounded-lg p-3 text-xs text-forest-800 leading-relaxed">
                          {topic.studyTip}
                        </div>
                      )}

                      {/* Sample question toggle */}
                      <button
                        onClick={() => setOpenSample(openSample === gi ? null : gi)}
                        className="w-full text-xs font-bold text-gold-700 hover:text-gold-900 flex items-center justify-center gap-1 py-1.5 border border-gold-300 rounded-lg bg-gold-50/60 hover:bg-gold-50 transition"
                      >
                        {openSample === gi
                          ? <><ChevronUp className="w-3.5 h-3.5" /> Hide sample question</>
                          : <><HelpCircle className="w-3.5 h-3.5" /> Show sample question</>}
                      </button>
                      {openSample === gi && (
                        <div className="bg-gold-50 border border-gold-200 rounded-lg p-3 text-xs text-forest-900 leading-relaxed font-medium">
                          {topic.sampleQuestion}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  )
}