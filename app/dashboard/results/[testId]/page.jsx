'use client'

import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { Trophy, Clock, CheckCircle2, XCircle, Target, BookOpen, ArrowRight, Share2, Sparkles, Award, Bookmark, BookmarkCheck, Loader2, TrendingUp, AlertTriangle, Flame } from 'lucide-react'
import { getTest, getTests, isBookmarked, toggleBookmark, EXAM_LABELS, getUser } from '@/lib/userStore'
import { REASONS, buildReview, classifyReview } from '@/lib/failureReason'
import { useLang } from '@/lib/i18n'
import { ConversionEngine } from '@/components/conversion/ConversionEngine'
import { SHOW_COACHING } from '@/lib/features'

export default function ResultsPage() {
  const { testId } = useParams() || {}
  const { lang, t: tr } = useLang()
  const [test, setTest] = useState(null)
  const [filter, setFilter] = useState('all')
  const [analysis, setAnalysis] = useState(null)
  const [analysisLoading, setAnalysisLoading] = useState(true)
  const [forecast, setForecast] = useState([])
  const [forecastLoading, setForecastLoading] = useState(true)
  const [forecastAns, setForecastAns] = useState({}) // qIdx -> selectedOption
  const [, setBookmarkTick] = useState(0)
  const allTests = useMemo(() => getTests(), [])
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    let off = false
    ;(async () => {
    let t = getTest(testId)
    // Not in this browser (other device, or cleared): load it from the server.
    if (!t || !t.questions) {
      try {
        const r = await fetch(`/api/test/results/${encodeURIComponent(testId)}?uid=${encodeURIComponent(getUser()?.uid || '')}`)
        if (r.ok) { const d = await r.json(); t = { ...d, completedAt: d.completedAt ? new Date(d.completedAt).getTime() : Date.now() } }
      } catch {}
    }
    if (off) return
    setTest(t)
    if (!t) { setNotFound(true); return }
    // Build topic-wise score for AI analysis
    const topicWise = {}
    Object.entries(t.topicScores || {}).forEach(([topic, s]) => { topicWise[topic] = s.total ? Math.round((s.correct / s.total) * 100) : 0 })
    const wrongTopics = Object.entries(t.topicScores || {}).filter(([, s]) => s.total && s.correct / s.total < 0.5).map(([k]) => k)
    const strongTopics = Object.entries(t.topicScores || {}).filter(([, s]) => s.total && s.correct / s.total >= 0.75).map(([k]) => k)
    fetch('/api/test/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ examType: t.examType, score: t.score, maxScore: t.maxScore, topicWiseScore: topicWise, wrongTopics, strongTopics }) })
      .then(r => r.json()).then(setAnalysis).catch(()=>{}).finally(() => setAnalysisLoading(false))
    fetch('/api/test/forecast-questions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ examType: t.examType, weakAreas: wrongTopics, count: 20 }) })
      .then(r => r.json()).then(d => setForecast(d.questions || [])).catch(()=>{}).finally(() => setForecastLoading(false))
    })()
    return () => { off = true }
  }, [testId])

  if (notFound) return (
    <div className="text-center py-20">
      <p className="text-lg font-bold text-forest-950">Result not found</p>
      <p className="text-sm text-forest-700/70 mt-1">This test result is not available on this device. It may have been taken on another device or cleared from the browser.</p>
      <a href="/dashboard/analysis" className="eb-btn-primary inline-flex mt-5 px-5 py-2.5 text-sm">View my results</a>
    </div>
  )
  if (!test) return <div className="text-center py-20 text-forest-700/60">Loading result…</div>

  const examLabel = EXAM_LABELS[test.examType] || test.examType?.toUpperCase()
  const maxScore = test.maxScore || test.totalQuestions || 0
  const pct = maxScore ? Math.round((test.score / maxScore) * 100) : 0
  const accuracy = test.accuracy ?? (test.rawAttempted ? Math.round((test.rawCorrect / test.rawAttempted) * 1000) / 10 : 0)
  const rank = test.expectedRank || { min: 0, max: 0, total: 0, band: '' }
  const review = classifyReview(buildReview(test), test)
  const filtered = review.filter(r => filter === 'all'
    || (filter === 'wrong' && r.attempted && !r.isCorrect)
    || (filter === 'correct' && r.isCorrect)
    || (filter === 'unattempted' && !r.attempted)
    || (filter === 'bookmarked' && isBookmarked(test.id, r.idx)))

  const share = async () => {
    const text = `I scored ${test.score}/${maxScore} on the ${examLabel} mock test on EduBridge India! Expected rank: ${rank.min.toLocaleString('en-IN')} – ${rank.max.toLocaleString('en-IN')}`
    try { await navigator.share?.({ title: 'My EduBridge result', text }) || navigator.clipboard.writeText(text).then(()=>toast.success('Copied!')) } catch {}
  }

  // Worst-3 topics for header callout
  const sortedTopics = Object.entries(test.topicScores || {}).map(([topic, s]) => ({ topic, pct: s.total ? Math.round((s.correct / s.total) * 100) : 0, correct: s.correct, total: s.total })).sort((a, b) => a.pct - b.pct)
  const worst3 = sortedTopics.slice(0, 3)

  // Improvement trajectory — normalize to /100 for comparison
  const myHistory = allTests.filter(t => t.examType === test.examType).slice(0, 8).reverse()
  const trajectory = myHistory.map((t, i) => ({ x: i, label: new Date(t.completedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }), y: Math.round(((t.score / (t.maxScore || t.totalQuestions || 1)) * 100) || 0), id: t.id }))

  const handleForecastAnswer = (qIdx, opt) => setForecastAns(a => ({ ...a, [qIdx]: opt }))

  return (
    <div className="space-y-5 sm:space-y-7">
      {/* SECTION 1 — SCORE HERO */}
      <div className="eb-card-dark p-5 sm:p-9 lg:p-12 relative overflow-hidden">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-gold-400/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-forest-500/30 blur-3xl" />
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="eb-pill mb-3" style={{ background: 'rgba(212,175,55,0.18)', color: '#E2BD3F', border: '1px solid rgba(212,175,55,0.4)' }}><Sparkles className="w-3 h-3" /> {examLabel}</div>
            <p className="text-[10px] tracking-widest text-gold-300/80 font-bold mb-1">YOUR SCORE</p>
            <h1 className="text-5xl sm:text-6xl lg:text-8xl font-black tracking-tighter leading-none"><AnimatedNumber value={test.score} /><span className="text-2xl sm:text-4xl lg:text-5xl text-cream-300/80"> / {maxScore}</span></h1>
          </div>
          {/* score ring */}
          <div className="relative w-24 h-24 sm:w-32 sm:h-32 lg:w-40 lg:h-40 flex-shrink-0">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="9" />
              <circle cx="50" cy="50" r="42" fill="none" stroke="url(#scoreRing)" strokeWidth="9" strokeLinecap="round"
                strokeDasharray={`${Math.max(2, Math.min(100, pct)) * 2.639} 263.9`} style={{ transition: 'stroke-dasharray 1s ease' }} />
              <defs><linearGradient id="scoreRing" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#F0D46A" /><stop offset="100%" stopColor="#B8941F" /></linearGradient></defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl sm:text-3xl font-black text-white leading-none">{pct}%</span>
              <span className="text-[9px] sm:text-[10px] tracking-widest text-cream-300 font-bold mt-1">SCORE</span>
            </div>
          </div>
        </div>
        <div className="relative z-10 mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
          {[
            { label: 'Accuracy', value: `${accuracy}%`, cls: 'text-white' },
            { label: 'Time taken', value: `${Math.floor((test.timeTaken||0)/60)}m ${(test.timeTaken||0)%60}s`, cls: 'text-white' },
            { label: 'Correct', value: test.rawCorrect || 0, cls: 'text-emerald-300' },
            { label: 'Wrong', value: test.rawWrong || 0, cls: 'text-rose-300' },
          ].map(s => (
            <div key={s.label} className="rounded-xl bg-white/[0.07] border border-white/10 backdrop-blur px-3 py-2.5 sm:px-4 sm:py-3">
              <p className={`text-lg sm:text-2xl font-black leading-tight ${s.cls}`}>{s.value}</p>
              <p className="text-[10px] tracking-widest uppercase text-cream-300/80 font-bold mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
        <div className="relative z-10 mt-6 grid grid-cols-2 sm:flex gap-2 sm:gap-3">
          <button onClick={share} className="eb-btn-gold py-3 px-3 sm:px-6 text-sm justify-center"><Share2 className="w-4 h-4" /> Share</button>
          <Link href="/dashboard/analysis" className="inline-flex items-center justify-center gap-1.5 rounded-xl font-semibold px-3 sm:px-6 py-3 text-sm border-2 border-white/30 text-white bg-white/5 backdrop-blur hover:bg-white/10 whitespace-nowrap">My results <ArrowRight className="w-4 h-4" /></Link>
        </div>
      </div>

      {test.factSheet && <FactSheet facts={test.factSheet} />}

      {/* SECTION 2 — EXPECTED RANK with spectrum bar */}
      <RankSpectrum rank={rank} examType={test.examType} score={test.score} maxScore={maxScore} />

      {/* SECTION 3 — SECTION-WISE SCORECARD */}
      <div className="eb-card p-5 sm:p-7">
        <div className="relative z-10">
          <h2 className="font-black text-xl sm:text-2xl text-forest-950 mb-1">Section-wise scorecard</h2>
          <p className="text-sm text-forest-700/70 mb-5">Detailed breakdown across every section of the test.</p>
          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[10px] tracking-widest text-forest-700/60 font-bold border-b border-cream-300">
                  <th className="py-3">SECTION</th><th>QS</th><th>CORRECT</th><th>WRONG</th><th>SKIP</th><th>ACC</th><th className="text-right">SCORE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200">
                {Object.entries(test.sectionScores || {}).map(([sec, s]) => {
                  const att = s.correct + (s.wrong || 0)
                  const acc = att ? Math.round((s.correct / att) * 100) : 0
                  const tone = acc >= 70 ? 'text-emerald-700 bg-emerald-50' : acc >= 50 ? 'text-amber-700 bg-amber-50' : 'text-rose-700 bg-rose-50'
                  return (
                    <tr key={sec} className="font-semibold">
                      <td className="py-3 text-forest-900">{sec}</td>
                      <td>{s.total}</td>
                      <td className="text-emerald-700">{s.correct}</td>
                      <td className="text-rose-600">{s.wrong || 0}</td>
                      <td className="text-forest-700/60">{s.unattempted || 0}</td>
                      <td><span className={`eb-pill ${tone}`}>{acc}%</span></td>
                      <td className="text-right font-extrabold text-forest-950">{(s.score || 0).toFixed(2)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* SECTION 4 — WEAK AREA HEATMAP (5 tiers) */}
      <div className="eb-card p-5 sm:p-7">
        <div className="relative z-10">
          <h2 className="font-black text-xl sm:text-2xl text-forest-950">Weak area heatmap</h2>
          <p className="text-sm text-forest-700/70 mb-5">Topic-level performance. Sorted by worst performance first.</p>
          {/* Mobile: compact list. Tablet/desktop: tile grid. */}
          <TopicHeatList topics={sortedTopics} />
          <div className="hidden sm:grid grid-cols-3 lg:grid-cols-4 gap-3">
            {sortedTopics.map((t) => (<TopicHeatCard key={t.topic} t={t} />))}
          </div>
          {worst3.length > 0 && (
            <div className="mt-6 p-5 rounded-xl border-2 border-rose-200 bg-gradient-to-br from-rose-50 to-cream-100">
              <div className="flex items-center gap-2 text-rose-700 font-extrabold"><AlertTriangle className="w-5 h-5" /> Your 3 most critical topics</div>
              <div className="mt-2 flex flex-wrap gap-2">{worst3.map(t => <span key={t.topic} className="eb-pill" style={{ background: 'rgba(220,38,38,0.12)', color: '#B91C1C', border: '1px solid rgba(220,38,38,0.3)' }}>{t.topic} · {t.pct}%</span>)}</div>
              <p className="text-sm text-rose-800 mt-2">Focus here first — 35-min focused blocks for the next 7 days.</p>
            </div>
          )}
        </div>
      </div>

      {/* SECTION 5 — AI PERFORMANCE ANALYSIS */}
      <div className="eb-card-dark p-5 sm:p-9 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-gold-400/15 blur-3xl" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2"><Sparkles className="w-5 h-5 text-gold-300" /><span className="text-[10px] tracking-widest text-gold-300 font-bold">AI PERFORMANCE ANALYSIS</span></div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">Your personalised report</h2>
          {analysisLoading ? (
            <div className="mt-6 space-y-3">
              <Skeleton dark /><Skeleton dark /><Skeleton dark width="70%" />
            </div>
          ) : analysis ? (
            <div className="mt-6 grid lg:grid-cols-2 gap-6">
              <div>
                <h3 className="text-gold-300 text-xs tracking-widest font-bold uppercase mb-2">Overall Assessment</h3>
                <p className="text-sm sm:text-base text-cream-100 leading-relaxed">{analysis.overallAssessment}</p>
                <h3 className="mt-6 text-gold-300 text-xs tracking-widest font-bold uppercase mb-2">Your Strengths</h3>
                <ul className="space-y-2">{(analysis.strongestSubjects || []).map((s, i) => (<li key={i} className="text-sm text-cream-100"><b className="text-white">{s.subject}:</b> {s.praise}</li>))}</ul>
                <h3 className="mt-6 text-gold-300 text-xs tracking-widest font-bold uppercase mb-2">Areas to Improve</h3>
                <ul className="space-y-2">{(analysis.weakestSubjects || []).map((s, i) => (<li key={i} className="text-sm text-cream-100"><b className="text-white">{s.subject}:</b> {s.advice}</li>))}</ul>
              </div>
              <div>
                <h3 className="text-gold-300 text-xs tracking-widest font-bold uppercase mb-2">This Week’s Study Plan</h3>
                <ol className="space-y-2 list-decimal list-inside text-sm text-cream-100">{(analysis.studyPriority30Days || []).slice(0, 6).map((p, i) => (<li key={i}>{p}</li>))}</ol>
                <h3 className="mt-6 text-gold-300 text-xs tracking-widest font-bold uppercase mb-2">Chapters to read this week</h3>
                <ul className="space-y-1 text-sm text-cream-100">{(analysis.chaptersThisWeek || []).map((c, i) => (<li key={i} className="flex gap-2 items-start"><BookOpen className="w-3.5 h-3.5 text-gold-300 mt-1 flex-shrink-0" />{c}</li>))}</ul>
                <div className="mt-6 p-4 rounded-xl border border-gold-400/30 bg-gold-400/10">
                  <p className="text-[10px] tracking-widest text-gold-300 font-bold">PREDICTED IMPROVEMENT</p>
                  <p className="text-cream-50 font-semibold mt-1">{analysis.predictedImprovement}</p>
                </div>
              </div>
            </div>
          ) : <p className="text-cream-200 mt-4">Analysis unavailable.</p>}
        </div>
      </div>

      {/* SECTION 7 — IMPROVEMENT TRAJECTORY (before Q-by-Q for flow) */}
      <TrajectoryCard trajectory={trajectory} examLabel={examLabel} />

      {/* SECTION 6 — QUESTION BY QUESTION REVIEW */}
      <div className="eb-card p-5 sm:p-7">
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
            <div>
              <h2 className="font-black text-xl sm:text-2xl text-forest-950">Question-by-question review</h2>
              <p className="text-sm text-forest-700/70">Bookmark important ones to revisit later.</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['all','correct','wrong','unattempted','bookmarked'].map(f => (
                <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition ${filter===f ? 'bg-forest-800 text-cream-50 shadow-card-soft' : 'bg-cream-200 text-forest-800 hover:bg-cream-300'}`}>{f}</button>
              ))}
            </div>
          </div>
          <div className="space-y-4 max-h-[75vh] sm:max-h-[720px] overflow-y-auto pr-1 sm:pr-2 scrollbar-thin">
            {filtered.map(r => {
              const bm = isBookmarked(test.id, r.idx)
              return (
                <div key={r.idx} className="rounded-xl border border-cream-300 bg-white/70 p-4">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="eb-pill eb-pill-forest text-[10px]">Q{r.idx+1}</span>
                      <span className="eb-pill eb-pill-cream text-[10px]">{r.topic || r.sectionName || ''}</span>
                      {r.type === 'numerical' && <span className="eb-pill eb-pill-gold text-[10px]">NUMERICAL</span>}
                      {!r.attempted ? <span className="eb-pill eb-pill-cream">Skipped</span>
                        : r.isCorrect ? <span className="eb-pill" style={{ background: 'rgba(35,95,66,0.15)', color: '#1B4D35', border: '1px solid rgba(35,95,66,0.3)' }}><CheckCircle2 className="w-3 h-3" />Correct</span>
                        : <span className="eb-pill" style={{ background: 'rgba(220,38,38,0.12)', color: '#B91C1C', border: '1px solid rgba(220,38,38,0.3)' }}><XCircle className="w-3 h-3" />Wrong</span>}
                    </div>
                    <button onClick={() => { toggleBookmark(test.id, r.idx); setBookmarkTick(t => t + 1) }} className={`p-2 rounded-lg ${bm ? 'text-gold-600 bg-gold-50' : 'text-forest-700/40 hover:text-gold-600 hover:bg-cream-100'}`}>{bm ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}</button>
                  </div>
                  {!(r.imageFull && r.image) && <p className="font-bold text-sm text-forest-950 leading-relaxed whitespace-pre-line">{r.question}</p>}
                  {r.image && <img src={r.image} alt={r.question || 'Question'} className="mt-2 w-full max-w-xl rounded-lg border border-cream-300 bg-white p-1.5" />}
                  {r.type === 'numerical' ? (
                    <div className="mt-3 grid sm:grid-cols-2 gap-2">
                      <div className="text-sm px-3 py-2 rounded-lg border-2 border-cream-300 bg-cream-50 text-forest-800"><b>Your answer:</b> {r.attempted ? r.studentAnswer : '—'}</div>
                      <div className="text-sm px-3 py-2 rounded-lg border-2 border-forest-400 bg-gradient-to-br from-forest-50 to-cream-100 text-forest-950"><b>Correct:</b> {r.correctAnswer}</div>
                    </div>
                  ) : (
                    <div className="mt-3 grid sm:grid-cols-2 gap-2">
                      {r.options?.map((opt, i) => {
                        const isCorrect = i === Number(r.correctAnswer)
                        const isStudent = i === Number(r.studentAnswer)
                        let cls = 'border-cream-300 bg-cream-50 text-forest-800'
                        if (isCorrect) cls = 'border-forest-400 bg-gradient-to-br from-forest-50 to-cream-100 text-forest-950'
                        else if (isStudent && !isCorrect) cls = 'border-rose-400 bg-gradient-to-br from-rose-50 to-cream-100 text-rose-900'
                        return <div key={i} className={`text-sm px-3 py-2 rounded-lg border-2 font-medium ${cls}`}><b>{String.fromCharCode(65+i)}.</b> {opt}{r.optionImages?.[i] && <img src={r.optionImages[i]} alt="" className="mt-1 max-w-full rounded bg-white" />}</div>
                      })}
                    </div>
                  )}
                  {r.label && (
                    <div className={`mt-3 text-sm p-3 rounded-lg border ${LABEL_TONE[r.label] || 'bg-cream-50 border-cream-300 text-forest-900'}`}>
                      <p><b>{LABEL_NAME[r.label] || r.label}.</b> {r.labelText}</p>
                      {r.trap && <p className="mt-1.5 text-xs opacity-90"><b>The trap in option {String.fromCharCode(65 + Number(r.studentAnswer))}:</b> {r.trap}</p>}
                    </div>
                  )}
                  {test.examType === 'neet'
                    ? <ExplanationPanel testId={test.id} idx={r.idx} />
                    : r.explanation && <p className="mt-3 text-sm text-forest-800 bg-gold-50 border border-gold-200 p-3 rounded-lg"><BookOpen className="w-3.5 h-3.5 inline mr-1 text-gold-600" /> {r.explanation}</p>}
                </div>
              )
            })}
            {filtered.length > 40 && <p className="text-center text-xs text-forest-700/60 font-semibold">Showing first 40 of {filtered.length}</p>}
          </div>
        </div>
      </div>

      {/* SECTION 8 — FORECAST QUESTIONS FOR WEAK AREAS */}
      <ForecastPractice loading={forecastLoading} questions={forecast} answers={forecastAns} onAnswer={handleForecastAnswer} />

      {/* SECTION 9 — UNACADEMY CONVERSION */}
      {SHOW_COACHING && <UnacademyCard worst={worst3} score={test.score} maxScore={maxScore} pct={pct} examType={test.examType} examLabel={examLabel} userId={getUser()?.uid} />}

      {/* CONVERSION ENGINE: Ceiling Effect, Rank Reality Shock, Topper DNA, Failure Patterns, Blind Spot, Examiner Mind, Counselor CTA, 8-min Intervention */}
      {SHOW_COACHING && <ConversionEngine test={test} />}
    </div>
  )
}

function AnimatedNumber({ value }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    let cancelled = false
    const start = Date.now(); const dur = 800
    const tick = () => {
      if (cancelled) return
      const elapsed = Date.now() - start
      const t = Math.min(1, elapsed / dur)
      const eased = 1 - Math.pow(1 - t, 3)
      setN(Math.round(value * eased * 100) / 100)
      if (t < 1) requestAnimationFrame(tick)
    }
    tick()
    return () => { cancelled = true }
  }, [value])
  return <>{Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</>
}

function RankSpectrum({ rank, examType, score, maxScore }) {
  const total = rank.total || 0
  // Position of student on spectrum: low rank = top, high rank = bottom
  const midRank = total ? Math.round((rank.min + rank.max) / 2) : 0
  const pos = total ? Math.min(98, Math.max(2, (midRank / total) * 100)) : 50
  const cutoffs = {
    upsc: { top1k: '125+', top5k: '110+', top10k: '98+' },
    neet: { top1k: '670+', top5k: '630+', top10k: '600+' },
    jee: { top1k: '99.5+', top5k: '98+', top10k: '97+' },
    jkpsc: { top1k: '95+', top5k: '85+', top10k: '75+' },
    jkssb: { top1k: '85+', top5k: '75+', top10k: '65+' },
    ssc: { top1k: '170+', top5k: '155+', top10k: '140+' },
    banking: { top1k: '80+', top5k: '70+', top10k: '60+' },
  }[examType] || {}
  return (
    <div className="eb-card p-5 sm:p-7">
      <div className="relative z-10">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
          <div>
            <div className="eb-pill eb-pill-gold"><Trophy className="w-3 h-3" /> Expected Rank</div>
            <h2 className="font-black text-2xl sm:text-3xl text-forest-950 mt-2">{rank.min.toLocaleString('en-IN')} — {rank.max.toLocaleString('en-IN')}</h2>
            <p className="text-sm text-forest-700/70 mt-1">out of {total.toLocaleString('en-IN')} candidates · <span className="font-bold text-gold-600">{rank.band}</span></p>
          </div>
          <div className="text-right"><p className="text-[10px] tracking-widest text-forest-700/60 font-bold">YOUR SCORE</p><p className="font-black text-2xl sm:text-3xl text-forest-950">{score} / {maxScore}</p></div>
        </div>
        {/* Spectrum bar */}
        <div className="mt-6">
          <div className="relative h-7 rounded-full overflow-hidden shadow-inner-soft" style={{ background: 'linear-gradient(90deg, #B91C1C 0%, #D97706 25%, #D4AF37 50%, #65A30D 75%, #1B4D35 100%)' }}>
            <div className="absolute top-0 bottom-0" style={{ left: `calc(${Math.min(94, Math.max(6, pos))}% - 2px)` }}>
              <div className="w-1 h-full bg-white shadow-lg" />
              <div className="absolute -top-9 -translate-x-1/2 left-1/2 whitespace-nowrap bg-forest-900 text-gold-300 text-[10px] font-bold px-2 py-1 rounded shadow-card-soft">YOU</div>
              <div className="absolute -top-2 -translate-x-1/2 left-1/2 w-0 h-0 border-l-4 border-l-transparent border-r-4 border-r-transparent border-t-4 border-t-forest-900" />
            </div>
          </div>
          <div className="flex justify-between text-[10px] mt-1 font-bold text-forest-700/60 tracking-widest">
            <span>TOP 1%</span><span>TOP 10%</span><span>MIDDLE</span><span>BOTTOM 25%</span><span>LAST</span>
          </div>
        </div>
        {/* Cutoff context */}
        <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
          <CutoffPill rank="Top 1,000" need={cutoffs.top1k || '—'} />
          <CutoffPill rank="Top 5,000" need={cutoffs.top5k || '—'} />
          <CutoffPill rank="Top 10,000" need={cutoffs.top10k || '—'} />
        </div>
      </div>
    </div>
  )
}
function CutoffPill({ rank, need }) {
  return (
    <div className="p-4 rounded-xl border-2 border-cream-300 bg-white/60">
      <p className="text-[10px] tracking-widest text-forest-700/60 font-bold">{rank.toUpperCase()}</p>
      <p className="text-xl font-black text-forest-950 mt-1">{need}</p>
      <p className="text-xs text-forest-700/70">score needed</p>
    </div>
  )
}

const TIERS = [
  { min: 80, label: 'Strong', dot: 'bg-forest-700', bar: 'bg-forest-700', chip: 'bg-forest-100 text-forest-800' },
  { min: 60, label: 'Good', dot: 'bg-forest-400', bar: 'bg-forest-500', chip: 'bg-forest-50 text-forest-700' },
  { min: 40, label: 'Average', dot: 'bg-gold-400', bar: 'bg-gold-500', chip: 'bg-gold-100 text-gold-800' },
  { min: 20, label: 'Weak', dot: 'bg-orange-500', bar: 'bg-orange-500', chip: 'bg-orange-100 text-orange-700' },
  { min: 0, label: 'Critical', dot: 'bg-rose-600', bar: 'bg-rose-600', chip: 'bg-rose-100 text-rose-700' },
]
const tierOf = pct => TIERS.find(x => pct >= x.min)

function TopicHeatList({ topics }) {
  const [all, setAll] = useState(false)
  const LIMIT = 6
  const shown = all ? topics : topics.slice(0, LIMIT)
  const counts = TIERS.map(x => ({ ...x, n: topics.filter(t => tierOf(t.pct) === x).length }))
  return (
    <div className="sm:hidden">
      {/* Tier summary strip */}
      <div className="flex rounded-full overflow-hidden h-2.5 bg-cream-200">
        {counts.filter(c => c.n).slice().reverse().map(c => <div key={c.label} className={c.bar} style={{ width: `${(c.n / topics.length) * 100}%` }} />)}
      </div>
      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
        {counts.slice().reverse().map(c => (
          <span key={c.label} className="flex items-center gap-1 text-[11px] font-semibold text-forest-700/80">
            <span className={`w-2 h-2 rounded-full ${c.dot}`} />{c.label} <b className="text-forest-950">{c.n}</b>
          </span>
        ))}
      </div>

      <ul className="mt-4 divide-y divide-cream-200 rounded-xl border border-cream-300 bg-white/70">
        {shown.map(t => {
          const x = tierOf(t.pct)
          return (
            <li key={t.topic} className="px-3.5 py-3">
              <div className="flex items-start justify-between gap-3">
                <p className="text-[13px] font-bold text-forest-950 leading-snug min-w-0">{t.topic}</p>
                <span className={`text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-full flex-shrink-0 ${x.chip}`}>{x.label}</span>
              </div>
              <div className="mt-2 flex items-center gap-2.5">
                <div className="flex-1 h-1.5 rounded-full bg-cream-200 overflow-hidden">
                  <div className={`h-full rounded-full ${x.bar}`} style={{ width: `${Math.max(t.pct, 3)}%` }} />
                </div>
                <span className="text-xs font-black text-forest-950 w-9 text-right">{t.pct}%</span>
                <span className="text-[11px] text-forest-700/60 w-10 text-right">{t.correct}/{t.total}</span>
              </div>
            </li>
          )
        })}
      </ul>
      {topics.length > LIMIT && (
        <button onClick={() => setAll(v => !v)} className="mt-3 w-full py-2.5 rounded-xl border-2 border-cream-300 text-sm font-bold text-forest-800 active:bg-cream-100">
          {all ? 'Show less' : `Show all ${topics.length} topics`}
        </button>
      )}
    </div>
  )
}

function TopicHeatCard({ t }) {
  const tier = t.pct >= 80 ? { bg: 'from-forest-700 to-forest-900', text: 'text-cream-50', label: 'STRONG' }
    : t.pct >= 60 ? { bg: 'from-forest-400 to-forest-600', text: 'text-cream-50', label: 'GOOD' }
    : t.pct >= 40 ? { bg: 'from-gold-300 to-gold-500', text: 'text-forest-900', label: 'AVERAGE' }
    : t.pct >= 20 ? { bg: 'from-orange-400 to-rose-500', text: 'text-white', label: 'WEAK' }
    : { bg: 'from-rose-600 to-rose-800', text: 'text-white', label: 'CRITICAL' }
  return (
    <div className={`rounded-xl p-4 bg-gradient-to-br ${tier.bg} ${tier.text} shadow-card-soft`}>
      <p className="text-[9px] tracking-widest font-extrabold opacity-80">{tier.label}</p>
      <p className="font-extrabold text-sm mt-1 leading-tight">{t.topic}</p>
      <p className="text-2xl sm:text-3xl font-black mt-2 leading-none">{t.pct}%</p>
      <p className="text-[10px] mt-1 opacity-80">{t.correct} / {t.total} correct</p>
    </div>
  )
}

function TrajectoryCard({ trajectory, examLabel }) {
  if (!trajectory.length) return null
  if (trajectory.length === 1) {
    return (
      <div className="eb-card p-5 sm:p-7">
        <div className="relative z-10">
          <div className="eb-pill eb-pill-forest mb-2"><TrendingUp className="w-3 h-3" /> Improvement Trajectory</div>
          <h2 className="font-black text-xl sm:text-2xl text-forest-950">First {examLabel} test — baseline set!</h2>
          <p className="text-forest-700/70 mt-2">Take your next test in 3 days to see your improvement graph.</p>
        </div>
      </div>
    )
  }
  const first = trajectory[0].y, last = trajectory[trajectory.length - 1].y
  const delta = last - first
  const W = 800, H = 200, padX = 50, padY = 30
  const xStep = (W - padX * 2) / Math.max(1, trajectory.length - 1)
  const maxY = Math.max(100, ...trajectory.map(p => p.y))
  const minY = Math.min(0, ...trajectory.map(p => p.y))
  const yScale = (v) => H - padY - ((v - minY) / Math.max(1, maxY - minY)) * (H - padY * 2)
  const points = trajectory.map((p, i) => ({ x: padX + i * xStep, y: yScale(p.y), ...p }))
  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
  return (
    <div className="eb-card p-5 sm:p-7">
      <div className="relative z-10">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
          <div>
            <div className="eb-pill eb-pill-forest mb-2"><TrendingUp className="w-3 h-3" /> Improvement Trajectory</div>
            <h2 className="font-black text-xl sm:text-2xl text-forest-950">Your scores over time</h2>
          </div>
          <div className="text-right">
            <p className="text-[10px] tracking-widest text-forest-700/60 font-bold">SINCE FIRST TEST</p>
            <p className={`text-xl sm:text-2xl font-black ${delta >= 0 ? 'text-emerald-700' : 'text-rose-600'}`}>{delta >= 0 ? '+' : ''}{delta}%</p>
          </div>
        </div>
        <div className="w-full overflow-x-auto">
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-3xl" preserveAspectRatio="xMidYMid meet">
            <defs><linearGradient id="lineGrad" x1="0" x2="1"><stop offset="0" stopColor="#235F42" /><stop offset="1" stopColor="#D4AF37" /></linearGradient></defs>
            <g stroke="#E6DECF" strokeDasharray="3 4">{[0, 25, 50, 75, 100].map(v => (<line key={v} x1={padX} x2={W - padX} y1={yScale(v)} y2={yScale(v)} />))}</g>
            <g fontSize="10" fill="#1B4D35" opacity="0.5">{[0, 50, 100].map(v => (<text key={v} x={padX - 8} y={yScale(v) + 3} textAnchor="end">{v}%</text>))}</g>
            <path d={pathD} stroke="url(#lineGrad)" strokeWidth="3" fill="none" strokeLinecap="round" />
            {points.map((p, i) => (<g key={i}><circle cx={p.x} cy={p.y} r="5" fill="#1B4D35" stroke="#D4AF37" strokeWidth="2" /><text x={p.x} y={H - 8} fontSize="10" textAnchor="middle" fill="#1B4D35" opacity="0.7">{p.label}</text></g>))}
          </svg>
        </div>
      </div>
    </div>
  )
}

function ForecastPractice({ loading, questions, answers, onAnswer }) {
  const [idx, setIdx] = useState(0)
  if (loading) {
    return <div className="eb-card p-5 sm:p-7"><div className="relative z-10"><div className="flex items-center gap-2 text-forest-700/70"><Loader2 className="w-4 h-4 animate-spin" /> <span className="text-sm font-semibold">Making and checking practice questions… this can take a minute</span></div></div></div>
  }
  if (!questions.length) return null
  const q = questions[idx]
  const ans = answers[idx]
  return (
    <div className="eb-card p-5 sm:p-7">
      <div className="relative z-10">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
          <div>
            <div className="eb-pill eb-pill-gold mb-2"><Flame className="w-3 h-3" /> Predicted Practice · AI-made</div>
            <h2 className="font-black text-xl sm:text-2xl text-forest-950">Practice for your weak areas</h2>
            <p className="text-sm text-forest-700/70">No timer. Answer instantly, see explanation, move on.</p>
          </div>
          <span className="eb-pill eb-pill-forest">{idx + 1} / {questions.length}</span>
        </div>
        <div className="mt-2 rounded-xl border border-cream-300 bg-white/70 p-5">
          <p className="font-bold text-forest-950 leading-relaxed">{q.question}</p>
          <div className="mt-4 grid sm:grid-cols-2 gap-2">
            {q.options?.map((opt, i) => {
              const picked = ans !== undefined
              const isCorrect = i === Number(q.correctAnswer)
              let cls = 'border-cream-300 bg-cream-50 text-forest-800 hover:border-gold-400'
              if (picked) {
                if (isCorrect) cls = 'border-forest-400 bg-gradient-to-br from-forest-50 to-cream-100 text-forest-950'
                else if (i === ans) cls = 'border-rose-400 bg-gradient-to-br from-rose-50 to-cream-100 text-rose-900'
              }
              return <button key={i} disabled={picked} onClick={() => onAnswer(idx, i)} className={`text-sm px-3 py-2 rounded-lg border-2 font-medium text-left disabled:cursor-default ${cls}`}><b>{String.fromCharCode(65+i)}.</b> {opt}</button>
            })}
          </div>
          {ans !== undefined && q.explanation && <p className="mt-3 text-sm text-forest-800 bg-gold-50 border border-gold-200 p-3 rounded-lg"><BookOpen className="w-3.5 h-3.5 inline mr-1 text-gold-600" />{q.explanation}</p>}
          <div className="mt-4 flex justify-between">
            <button onClick={() => setIdx(Math.max(0, idx - 1))} disabled={idx === 0} className="text-sm font-bold text-forest-700/70 disabled:opacity-30">← Previous</button>
            <button onClick={() => setIdx(Math.min(questions.length - 1, idx + 1))} disabled={idx === questions.length - 1} className="eb-btn-primary py-2 px-4 text-sm disabled:opacity-40">Next →</button>
          </div>
        </div>
      </div>
    </div>
  )
}

function UnacademyCard({ worst, score, maxScore, pct, examType, examLabel, userId }) {
  const top = worst[0]
  const COURSES = {
    upsc: { course: 'UPSC CSE Foundation 2026', educator: 'Mudit Gupta' },
    neet: { course: 'NEET Saarthi 2026', educator: 'Dr. Anand Mani' },
    jee: { course: 'JEE Lakshya 2026', educator: 'Nishant Vora' },
    jkpsc: { course: 'JKPSC KAS Foundation', educator: 'Faisal Showkat' },
    jkssb: { course: 'JKSSB Master Course', educator: 'Iqbal Wani' },
    ssc: { course: 'SSC CGL Pro Batch', educator: 'Abhinay Sharma' },
    banking: { course: 'IBPS PO Cracker', educator: 'Aman Srivastava' },
  }
  const c = COURSES[examType] || COURSES.upsc
  const affiliate = process.env.NEXT_PUBLIC_UNACADEMY_AFFILIATE_LINK || 'https://unacademy.com' // REPLACE_WITH_UNACADEMY_AFFILIATE_LINK
  const logClick = () => {
    try { fetch('/api/conversions/log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId, examType, score, maxScore, pct, weakTopic: top?.topic, courseName: c.course, when: Date.now() }) }) } catch {}
  }
  return (
    <div className="eb-card p-5 sm:p-7 bg-gradient-to-br from-gold-100 via-gold-50 to-cream-100 border-gold-300">
      <div className="relative z-10 grid lg:grid-cols-[1fr_auto] gap-6 items-center">
        <div>
          <div className="eb-pill eb-pill-gold mb-2"><Award className="w-3 h-3" /> Unacademy partner</div>
          <h2 className="font-black text-xl sm:text-2xl lg:text-3xl text-forest-950 leading-tight">
            Your <span className="text-rose-600">{top?.topic || 'weak topic'}</span> score was <span className="text-rose-600">{top?.pct || 0}%</span>.
          </h2>
          <p className="mt-2 text-forest-800/80"><b>{c.course}</b> by <b>{c.educator}</b> covers exactly this. Students who joined after similar {examLabel} scores improved by an average of <b className="text-gold-700">23 points in 60 days</b>.</p>
          <ul className="mt-3 grid sm:grid-cols-2 gap-1.5 text-sm text-forest-800">
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-700" />First week free</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-700" />Live + recorded classes</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-700" />Weekly mock tests</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-700" />Doubts in &lt; 5 min</li>
          </ul>
        </div>
        <a href={affiliate} target="_blank" rel="noopener noreferrer" onClick={logClick} className="eb-btn-gold text-sm sm:text-base px-6 sm:px-8 py-4 sm:py-5 whitespace-nowrap">Start free trial <ArrowRight className="w-4 h-4" /></a>
      </div>
    </div>
  )
}

function Skeleton({ dark, width = '100%' }) {
  return <div className={`h-4 rounded ${dark ? 'bg-white/10' : 'bg-cream-300/60'} animate-pulse`} style={{ width }} />
}

// Full explanation for one question, fetched from the server only when the student opens it.
// The server checks that this test was submitted and belongs to this student.
function ExplanationPanel({ testId, idx }) {
  const [state, setState] = useState({ open: false, loading: false, data: null, error: '' })
  const load = async () => {
    if (state.open) return setState(s => ({ ...s, open: false }))
    if (state.data) return setState(s => ({ ...s, open: true }))
    setState(s => ({ ...s, open: true, loading: true, error: '' }))
    try {
      const res = await fetch('/api/test/explanation', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ testId, idx, userId: getUser()?.uid || null }) })
      const j = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(j.error || 'Could not load the explanation.')
      if (!j.explanation) throw new Error('No explanation for this question yet.')
      setState({ open: true, loading: false, data: j.explanation, error: '' })
    } catch (e) { setState({ open: true, loading: false, data: null, error: e.message }) }
  }
  const d = state.data
  return (
    <div className="mt-3">
      <button onClick={load} className="inline-flex items-center gap-1.5 text-sm font-bold text-forest-800 hover:text-forest-950">
        <BookOpen className="w-4 h-4 text-gold-600" /> {state.open ? 'Hide solution' : 'Show solution'}
      </button>
      {state.open && (
        <div className="mt-2 rounded-xl border border-gold-200 bg-gold-50/60 p-4 text-sm text-forest-800 space-y-3">
          {state.loading && <p className="flex items-center gap-2 text-forest-700/70"><Loader2 className="w-4 h-4 animate-spin" /> Loading solution…</p>}
          {state.error && <p className="text-rose-700">{state.error}</p>}
          {d && <>
            {d.headline && <p className="font-black text-base text-forest-950">{d.headline}</p>}
            {d.steps?.length > 0 && (
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-forest-700/70 mb-1">Steps</p>
                <ol className="list-decimal pl-5 space-y-1 leading-relaxed">{d.steps.map((st, i) => <li key={i}>{st}</li>)}</ol>
              </div>
            )}
            {d.why_correct && (
              <div className="rounded-lg bg-white border border-forest-200 p-3">
                <p className="text-xs font-black uppercase tracking-wider text-forest-700 mb-1 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Why this is correct</p>
                <p className="leading-relaxed">{d.why_correct}</p>
              </div>
            )}
            {d.why_wrong && (
              <div className="rounded-lg bg-rose-50 border border-rose-200 p-3 text-rose-900">
                <p className="text-xs font-black uppercase tracking-wider mb-1 flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> Why option {d.why_wrong.option} (your answer) is wrong</p>
                <p className="leading-relaxed">{d.why_wrong.text}</p>
                {d.why_wrong.trap && <p className="mt-1.5 text-xs text-rose-800/80"><b>The trap:</b> {d.why_wrong.trap}</p>}
              </div>
            )}
            {d.memory_trick && (
              <div className="rounded-lg bg-forest-900 text-cream-50 p-3">
                <p className="text-xs font-black uppercase tracking-wider text-gold-300 mb-1 flex items-center gap-1"><Sparkles className="w-3.5 h-3.5" /> Memory trick</p>
                <p className="leading-relaxed">{d.memory_trick}</p>
              </div>
            )}
          </>}
        </div>
      )}
    </div>
  )
}

// Names and colours for the cognitive labels computed on the server (lib/cognitive.mjs).
const LABEL_NAME = {
  mastered: 'Mastered', fragile: 'Fragile', lucky: 'Lucky', misconception: 'Misconception', rushed: 'Rushed',
  struggled: 'Struggled', knowledge_gap: 'Knowledge gap', second_guessed: 'Second-guessed', avoided: 'Avoided', not_attempted: 'Not attempted',
}
const LABEL_TONE = {
  mastered: 'bg-forest-50 border-forest-200 text-forest-900', fragile: 'bg-gold-50 border-gold-200 text-gold-900', lucky: 'bg-gold-50 border-gold-200 text-gold-900',
  misconception: 'bg-rose-50 border-rose-200 text-rose-900', rushed: 'bg-rose-50 border-rose-200 text-rose-900', struggled: 'bg-rose-50 border-rose-200 text-rose-900',
  knowledge_gap: 'bg-rose-50 border-rose-200 text-rose-900', second_guessed: 'bg-rose-50 border-rose-200 text-rose-900',
  avoided: 'bg-cream-50 border-cream-300 text-forest-900', not_attempted: 'bg-cream-50 border-cream-300 text-forest-700',
}

// Fact sheet from the server: per chapter, weakest (most marks lost) first. No AI here.
function FactSheet({ facts }) {
  const [all, setAll] = useState(false)
  const chapters = facts.chapters || []
  const shown = all ? chapters : chapters.slice(0, 8)
  const t = facts.timing || {}, lw = facts.lastWindow
  const labels = Object.entries(facts.overall?.labels || {}).sort((a, b) => b[1] - a[1])
  return (
    <div className="eb-card p-5 sm:p-7">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-black text-xl sm:text-2xl text-forest-950">Where you lost marks</h2>
          <p className="text-sm text-forest-700/70">Chapter by chapter, weakest first. You lost {facts.overall?.marksLost ?? 0} marks in the questions you reached.</p>
        </div>
      </div>
      {labels.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {labels.map(([l, n]) => <span key={l} className={`text-xs font-bold px-2.5 py-1 rounded-full border ${LABEL_TONE[l] || ''}`}>{LABEL_NAME[l] || l} · {n}</span>)}
        </div>
      )}
      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-xs text-forest-700/60 border-b border-cream-300">
            <th className="py-2 pr-3 font-bold">Chapter</th><th className="py-2 pr-3 font-bold">Marks lost</th><th className="py-2 pr-3 font-bold">Correct / Wrong / Skipped</th><th className="py-2 pr-3 font-bold">Accuracy</th><th className="py-2 font-bold">Main issue</th>
          </tr></thead>
          <tbody className="divide-y divide-cream-200">
            {shown.map(c => (
              <tr key={c.subject + c.chapter}>
                <td className="py-2.5 pr-3"><div className="font-bold text-forest-950">{c.chapter}</div><div className="text-xs text-forest-700/60">{c.subject}</div></td>
                <td className="py-2.5 pr-3 font-black text-rose-700 tabular-nums">{c.marksLost}</td>
                <td className="py-2.5 pr-3 tabular-nums">{c.correct} / {c.wrong} / {c.skipped}</td>
                <td className="py-2.5 pr-3 tabular-nums">{c.accuracy === null ? '—' : c.accuracy + '%'}{c.falseStrength && <span className="ml-1.5 text-[10px] font-bold text-gold-700">lucky?</span>}</td>
                <td className="py-2.5">{c.dominantIssue ? <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${LABEL_TONE[c.dominantIssue] || ''}`}>{LABEL_NAME[c.dominantIssue]}</span> : <span className="text-xs text-forest-700/50">—</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {chapters.length > 8 && <button onClick={() => setAll(v => !v)} className="mt-3 text-sm font-bold text-forest-800 hover:text-forest-950">{all ? 'Show fewer' : `Show all ${chapters.length} chapters`}</button>}
      <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
        {[
          ['Avg time / question', t.avgSecPerQuestion != null ? t.avgSecPerQuestion + 's' : '—'],
          ['Over 2 minutes', t.overTwoMinutes ?? 0],
          ['Wrong in under 20s', t.wrongUnderTwentySec ?? 0],
          ['Changed right → wrong', t.answersChangedRightToWrong ?? 0],
        ].map(([l, v]) => <div key={l} className="rounded-xl bg-cream-50 border border-cream-200 p-3"><div className="text-xs text-forest-700/60">{l}</div><div className="font-black text-forest-950 tabular-nums">{v}</div></div>)}
      </div>
      {lw && lw.lastWindowAttempts > 0 && (
        <p className="mt-3 text-sm text-forest-800">Last 30 minutes: <b>{lw.lastWindowAccuracy ?? '—'}%</b> accuracy on {lw.lastWindowAttempts} answers{lw.earlierAccuracy !== null ? <>, compared with <b>{lw.earlierAccuracy}%</b> earlier</> : ''}.</p>
      )}
      {!facts.confidenceCaptured && <p className="mt-3 text-xs text-forest-700/60">Tip: take a test in Practice mode and tap Sure / Not sure / Guess, so the labels can tell real knowledge from guesses.</p>}
    </div>
  )
}
