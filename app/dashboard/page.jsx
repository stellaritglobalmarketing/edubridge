'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { TbBrain as Brain, TbTargetArrow as Target } from 'react-icons/tb'
import { HiOutlineTrophy as Trophy, HiOutlineCalendarDays as Calendar, HiOutlineBookOpen as BookOpen, HiOutlineSparkles as Sparkles, HiOutlineDocumentText as FileText, HiOutlineArrowTrendingUp as TrendingUp, HiArrowRight as ArrowRight, HiOutlineCheckBadge as Award } from 'react-icons/hi2'
import { FaFire as Flame } from 'react-icons/fa6'
import { getUser, getTests, EXAM_LABELS } from '@/lib/userStore'
import { DashboardConversion } from '@/components/conversion/ConversionEngine'
import { ReviseMistakes } from '@/components/DailyWidgets'
import { SHOW_COACHING } from '@/lib/features'

export default function StudentDashboard() {
  const [user, setUser] = useState(null)
  const [tests, setTests] = useState([])
  useEffect(() => { setUser(getUser()); setTests(getTests()) }, [])
  if (!user) return null

  const lastTest = tests[0]
  const daysPreparing = user.preparationMonths ? Math.round(user.preparationMonths * 30) : 0
  const examLabel = EXAM_LABELS[user.examType] || 'Not selected'

  const heatmap = lastTest?.sectionScores ?
    Object.entries(lastTest.sectionScores).map(([topic, s]) => ({ topic, score: s.total ? Math.round((s.correct / s.total) * 100) : 0 })) :
    (user.examType === 'upsc'
      ? [{ topic: 'Polity', score: 78 },{ topic: 'History', score: 62 },{ topic: 'Geography', score: 45 },{ topic: 'Economy', score: 71 },{ topic: 'Environment', score: 38 },{ topic: 'Current Affairs', score: 55 }]
      : [{ topic: 'Section A', score: 65 },{ topic: 'Section B', score: 50 },{ topic: 'Section C', score: 72 },{ topic: 'Section D', score: 41 }])

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Welcome hero with stats */}
      <section className="eb-card-dark relative overflow-hidden p-5 sm:p-8">
        <div className="absolute -top-28 -right-24 w-80 h-80 rounded-full bg-gold-400/15 blur-3xl" aria-hidden />
        <div className="absolute -bottom-32 -left-20 w-72 h-72 rounded-full bg-forest-500/20 blur-3xl" aria-hidden />
        <div className="relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-gold-300 to-gold-500 text-forest-950 flex items-center justify-center text-2xl sm:text-3xl font-black shadow-gold-glow flex-shrink-0">
                {(user.name || 'S').trim().charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-sm text-cream-200/80 font-medium">{greeting()} 👋</p>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white truncate">Hi {user.name?.split(' ')[0] || 'Student'}</h1>
                <p className="text-cream-200/90 text-sm sm:text-base mt-0.5">Your <span className="font-bold text-gold-300">{examLabel}</span> prep snapshot</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center">
              <Link href={`/dashboard/mock-test/${user.examType || 'upsc'}`} className="eb-btn-gold inline-flex justify-center">Start Mock Test <ArrowRight className="w-4 h-4" /></Link>
              <Link href="/dashboard/analysis" className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl border border-gold-400/40 text-gold-200 font-bold text-sm hover:bg-white/5 transition">View analysis</Link>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
            <HeroStat icon={Target} label="Exam" value={examLabel.split(' ')[0]} sub={examLabel !== examLabel.split(' ')[0] ? examLabel : (user.targetYear ? `Target ${user.targetYear}` : '')} />
            <HeroStat icon={Flame} label="Days preparing" value={daysPreparing || '—'} sub={`${user.studyHoursPerDay || 0} hrs/day`} />
            <HeroStat icon={TrendingUp} label="Last score" value={lastTest ? `${lastTest.score}/${lastTest.totalQuestions}` : '—'} sub={lastTest ? new Date(lastTest.completedAt).toLocaleDateString() : 'Take a mock test'} />
            <HeroStat icon={Trophy} gold label="Expected rank" value={lastTest?.expectedRank ? `${(lastTest.expectedRank.min/1000).toFixed(0)}k–${(lastTest.expectedRank.max/1000).toFixed(0)}k` : '—'} sub={lastTest?.expectedRank ? `of ${(lastTest.expectedRank.total/100000).toFixed(1)}L` : 'Predict yours'} />
          </div>
        </div>
      </section>

      <ReviseMistakes />

      {/* Quick actions + Unacademy */}
      <div className={`grid sm:grid-cols-2 ${SHOW_COACHING ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-3 sm:gap-4`}>
        <QuickAction href="/dashboard/previous-papers" icon={FileText} title="Previous Papers" body="Last 10 years’ PYQs." />
        <QuickAction href="/dashboard/expected-questions" icon={Sparkles} title="Expected Questions" body="AI-generated likely questions." />
        <QuickAction href="/dashboard/study-plan" icon={Calendar} title="Study Plan" body="30/60/90 day plan." />
        {SHOW_COACHING && <Link href="/dashboard/unacademy" className="eb-card p-4 sm:p-5 ring-1 ring-gold-400/70 hover:-translate-y-0.5 hover:shadow-card-hover transition-all group">
          <div className="relative z-10 flex items-center gap-4">
            <div className="w-11 h-11 sm:w-12 sm:h-12 flex-shrink-0 rounded-xl bg-gradient-to-br from-gold-300 to-gold-500 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-forest-950" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-extrabold text-forest-950">Unacademy <span className="ml-1 align-middle text-[10px] font-bold px-1.5 py-0.5 rounded bg-gold-200 text-forest-900">FREE</span></p>
              <p className="text-xs text-forest-700/60 mt-0.5">First week free for {examLabel}.</p>
            </div>
            <ArrowRight className="w-4 h-4 text-forest-700/50 group-hover:text-gold-600 group-hover:translate-x-1 transition" />
          </div>
        </Link>}
      </div>

      {/* Weak area heatmap + recent tests */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="eb-card p-5 sm:p-7">
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-black text-xl text-forest-950">Weak area heatmap</h3>
              <span className="eb-pill eb-pill-cream text-[10px]">{lastTest ? 'From last test' : 'Sample'}</span>
            </div>
            <div className="space-y-3">
              {heatmap.map(h => (
                <div key={h.topic} className="flex items-center gap-3">
                  <span className="w-24 sm:w-32 text-sm font-semibold text-forest-800 truncate">{h.topic}</span>
                  <div className="flex-1 eb-progress">
                    <div className={`h-full rounded-full transition-all relative ${h.score >= 70 ? 'bg-gradient-to-r from-forest-500 to-forest-700' : h.score >= 50 ? 'bg-gradient-to-r from-gold-400 to-gold-500' : 'bg-gradient-to-r from-rose-400 to-rose-600'}`} style={{ width: `${h.score}%` }}>
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-extrabold text-white">{h.score}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="eb-card p-5 sm:p-7">
          <div className="relative z-10">
            <h3 className="font-black text-xl text-forest-950 mb-5">Recent tests</h3>
            {tests.length === 0 ? (
              <div className="text-center py-12 text-forest-700/50">
                <Brain className="w-12 h-12 mx-auto opacity-40" />
                <p className="mt-3 text-sm">No tests yet. Take your first mock!</p>
              </div>
            ) : (
              <div className="space-y-2">
                {tests.slice(0, 5).map(t => (
                  <Link key={t.id} href={`/dashboard/results/${t.id}`} className="flex items-center justify-between p-3.5 rounded-xl border border-cream-300 bg-white/70 hover:border-gold-400 hover:shadow-card-soft transition">
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-forest-950">{EXAM_LABELS[t.examType] || t.examType}</p>
                      <p className="text-xs text-forest-700/60">{new Date(t.completedAt).toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-extrabold text-forest-700 text-lg">{t.score}/{t.totalQuestions}</p>
                      <p className="text-xs text-gold-600 font-semibold">{Math.round((t.score/t.totalQuestions)*100)}%</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Conversion engine: Countdown, What-If Calculator, Social Proof, Late-night intervention */}
      {SHOW_COACHING && <DashboardConversion />}
    </div>
  )
}

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

function HeroStat({ icon: I, label, value, sub, gold }) {
  return (
    <div className={`rounded-xl p-3 sm:p-4 backdrop-blur-sm border ${gold ? 'bg-gold-400/15 border-gold-400/50' : 'bg-white/[0.06] border-white/10'}`}>
      <div className="flex items-center gap-2">
        <I className={`w-4 h-4 flex-shrink-0 ${gold ? 'text-gold-300' : 'text-gold-300/80'}`} />
        <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-cream-200/70 font-semibold truncate">{label}</p>
      </div>
      <p className="text-lg sm:text-2xl font-black mt-1.5 text-white truncate">{value}</p>
      {sub && <p className="text-[11px] sm:text-xs text-cream-200/60 mt-0.5 truncate">{sub}</p>}
    </div>
  )
}
function QuickAction({ href, icon: I, title, body }) {
  return (
    <Link href={href} className="eb-card p-4 sm:p-5 hover:-translate-y-0.5 hover:shadow-card-hover transition-all flex items-center gap-4 group">
      <div className="relative z-10 flex items-center gap-4 w-full">
        <div className="w-11 h-11 sm:w-12 sm:h-12 flex-shrink-0 rounded-xl bg-gradient-to-br from-cream-200 to-cream-300 border border-cream-400 group-hover:from-gold-200 group-hover:to-gold-300 transition flex items-center justify-center">
          <I className="w-5 h-5 text-forest-800" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-extrabold text-forest-950">{title}</p>
          <p className="text-xs text-forest-700/60 mt-0.5">{body}</p>
        </div>
        <ArrowRight className="w-4 h-4 text-forest-700/50 group-hover:text-gold-600 group-hover:translate-x-1 transition" />
      </div>
    </Link>
  )
}
