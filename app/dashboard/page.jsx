'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Brain, Trophy, Target, Calendar, BookOpen, Sparkles, FileText, TrendingUp, ArrowRight, Flame, Award } from 'lucide-react'
import { getUser, getTests, EXAM_LABELS } from '@/lib/userStore'
import { DashboardConversion } from '@/components/conversion/ConversionEngine'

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
    <div className="space-y-5 sm:space-y-7">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
                    <p className="text-sm text-forest-700/70 font-medium">Welcome back</p>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-forest-950">Hi {user.name?.split(' ')[0] || 'Student'}</h1>
          <p className="text-forest-700/70 mt-1">Your <span className="font-semibold text-forest-900">{examLabel}</span> prep snapshot.</p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        <StatCard icon={Target} label="Exam" value={examLabel.split(' ')[0]} sub={examLabel !== examLabel.split(' ')[0] ? examLabel : (user.targetYear ? `Target ${user.targetYear}` : '')} />
        <StatCard icon={Flame} label="Days preparing" value={daysPreparing || '—'} sub={`${user.studyHoursPerDay || 0} hrs/day`} />
        <StatCard icon={TrendingUp} label="Last score" value={lastTest ? `${lastTest.score}/${lastTest.totalQuestions}` : '—'} sub={lastTest ? new Date(lastTest.completedAt).toLocaleDateString() : 'Take a mock test'} />
        <StatCard icon={Trophy} highlight label="Expected rank" value={lastTest?.expectedRank ? `${(lastTest.expectedRank.min/1000).toFixed(0)}k–${(lastTest.expectedRank.max/1000).toFixed(0)}k` : '—'} sub={lastTest?.expectedRank ? `of ${(lastTest.expectedRank.total/100000).toFixed(1)}L` : 'Predict yours'} />
      </div>

      {/* Hero CTA + Unacademy */}
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 eb-card-dark p-5 sm:p-8 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-gold-400/15 blur-3xl" />
          <div className="relative z-10">
            <div className="eb-pill mb-3" style={{ background: 'rgba(212,175,55,0.18)', color: '#E2BD3F', border: '1px solid rgba(212,175,55,0.4)' }}><Award className="w-3 h-3" /> Recommended</div>
            <h2 className="text-2xl sm:text-3xl font-black text-balance">Take a full-length {examLabel} mock test</h2>
            <p className="mt-2 text-cream-200">Adaptive difficulty · Section-wise feedback · Instant rank prediction.</p>
            <Link href={`/dashboard/mock-test/${user.examType || 'upsc'}`} className="eb-btn-gold mt-5 sm:mt-6 inline-flex w-full sm:w-auto justify-center">Start Mock Test <ArrowRight className="w-4 h-4" /></Link>
          </div>
        </div>
        <div className="eb-card p-5 sm:p-6">
          <div className="relative z-10">
            <div className="eb-pill eb-pill-gold mb-3"><BookOpen className="w-3 h-3" /> Unacademy</div>
            <h3 className="text-xl font-black text-forest-950">First-week free access</h3>
            <p className="text-sm text-forest-700/70 mt-2">Personalised {examLabel} batch based on your weak areas.</p>
            <Link href="/dashboard/unacademy" className="eb-btn-outline mt-4 w-full text-sm py-2.5">See recommendations</Link>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-3 sm:gap-4">
        <QuickAction href="/dashboard/previous-papers" icon={FileText} title="Previous Papers" body="Last 10 years’ PYQs." />
        <QuickAction href="/dashboard/expected-questions" icon={Sparkles} title="Expected Questions" body="AI-generated likely questions." />
        <QuickAction href="/dashboard/study-plan" icon={Calendar} title="Study Plan" body="30/60/90 day Gemini plan." />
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
      <DashboardConversion />
    </div>
  )
}

function StatCard({ icon: I, label, value, sub, highlight }) {
  return (
    <div className={`eb-card p-4 lg:p-5 ${highlight ? 'ring-1 ring-gold-400' : ''}`}>
      <div className="relative z-10 flex items-start gap-3">
        <div className={`w-9 h-9 rounded-lg flex-shrink-0 flex items-center justify-center ${highlight ? 'bg-gold-400' : 'bg-forest-800'}`}>
          <I className={`w-4 h-4 ${highlight ? 'text-forest-900' : 'text-gold-300'}`} />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-wider text-forest-700/60 font-semibold">{label}</p>
          <p className="text-xl lg:text-2xl font-bold mt-0.5 text-forest-950 truncate">{value}</p>
          {sub && <p className="text-xs text-forest-700/60 mt-0.5 truncate">{sub}</p>}
        </div>
      </div>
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
