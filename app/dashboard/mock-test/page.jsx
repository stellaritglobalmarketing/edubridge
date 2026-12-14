'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { HiArrowRight, HiOutlineClock, HiOutlineDocumentText, HiOutlineCheckBadge, HiOutlineChartBar, HiOutlineLockClosed } from 'react-icons/hi2'
import { FaUserDoctor, FaAtom, FaLandmark, FaScaleBalanced, FaMountainSun, FaUsers, FaIndianRupeeSign } from 'react-icons/fa6'
import { getUser, EXAM_LABELS } from '@/lib/userStore'
import { LIVE_EXAMS } from '@/lib/features'

const LIVE = LIVE_EXAMS

const EXAM_META = {
  neet: { icon: FaUserDoctor, full: 'National Eligibility cum Entrance Test', questions: 180, duration: 180, marking: '+4 / −1', subjects: ['Physics', 'Chemistry', 'Biology'], papers: '2,500-question NEET 2025 syllabus bank' },
  jee: { icon: FaAtom, full: 'Joint Entrance Examination', questions: 75, duration: 180, marking: '+4 / −1', subjects: ['Physics', 'Chemistry', 'Maths'], papers: 'JEE Main 2025' },
  ssc: { icon: FaLandmark, full: 'Combined Graduate Level, Tier 1', questions: 100, duration: 60, marking: '+2 / −0.5', subjects: ['Reasoning', 'GK', 'Quant', 'English'], papers: 'SSC CGL 2024' },
  upsc: { icon: FaScaleBalanced },
  jkpsc: { icon: FaMountainSun },
  jkssb: { icon: FaUsers },
  banking: { icon: FaIndianRupeeSign },
}

export default function MockTestSelect() {
  const [user, setUser] = useState(null)
  useEffect(() => setUser(getUser()), [])
  const userExam = user?.examType

  const live = LIVE.filter(c => EXAM_LABELS[c]).sort((a, b) => (b === userExam) - (a === userExam))
  const soon = [] // other exams stay hidden until they launch

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-forest-950">Mock Tests</h1>
        <p className="text-forest-700/70 mt-1 text-sm sm:text-base">Real previous-year papers, exam-style timer, instant rank prediction.</p>
        <div className="flex flex-wrap gap-2 mt-3">
          {[[HiOutlineCheckBadge, 'Official questions only'], [HiOutlineClock, 'Real exam timing'], [HiOutlineChartBar, 'Rank + weak-area report']].map(([I, t]) => (
            <span key={t} className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-forest-800 bg-white border border-cream-300 rounded-full px-2.5 py-1"><I className="w-3.5 h-3.5 text-gold-600" />{t}</span>
          ))}
        </div>
      </div>

      {/* Live exams */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
        {live.map(code => {
          const m = EXAM_META[code]
          const Icon = m.icon
          const mine = code === userExam
          return (
            <div key={code} className={`eb-card relative overflow-hidden flex flex-col hover:-translate-y-1 hover:shadow-card-hover transition-all ${mine ? 'ring-2 ring-gold-400' : ''}`}>
              {/* Top band */}
              <div className="relative bg-gradient-to-br from-forest-700 via-forest-800 to-forest-950 px-4 sm:px-6 pt-4 sm:pt-5 pb-4 sm:pb-5 overflow-hidden">
                <div className="absolute -right-10 -top-10 w-36 h-36 rounded-full bg-gold-400/15 blur-2xl" aria-hidden />
                <div className="relative flex items-start justify-between gap-2">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-gold-200 via-gold-300 to-gold-500 ring-4 ring-white/10 flex items-center justify-center shadow-gold-glow">
                    <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-forest-900 drop-shadow-sm" />
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {mine && <span className="text-[10px] font-extrabold tracking-wide px-2 py-0.5 rounded-full bg-gold-400 text-forest-950">YOUR EXAM</span>}
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wide px-2 py-0.5 rounded-full bg-white/10 text-cream-100 border border-white/15">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> LIVE
                    </span>
                  </div>
                </div>
                <h3 className="relative mt-3 text-xl sm:text-2xl font-black text-white leading-tight">{EXAM_LABELS[code]}</h3>
                <p className="relative text-xs text-cream-200/70 mt-0.5 truncate">{m.full}</p>
              </div>

              {/* Body */}
              <div className="relative z-10 p-4 sm:p-6 flex-1 flex flex-col">
                <div className="grid grid-cols-3 gap-2">
                  <Fact label="Questions" value={m.questions} />
                  <Fact label="Minutes" value={m.duration} />
                  <Fact label="Marking" value={m.marking} />
                </div>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {m.subjects.map(s => <span key={s} className="text-[11px] font-semibold text-forest-800 bg-cream-100 border border-cream-300 rounded-md px-2 py-0.5">{s}</span>)}
                </div>
                <p className="flex items-center gap-1.5 text-xs text-forest-700/70 font-semibold mt-3">
                  <HiOutlineDocumentText className="w-4 h-4 text-gold-600 flex-shrink-0" /> Papers: {m.papers}
                </p>
                <Link href={`/dashboard/mock-test/${code}`} className={`${mine ? 'eb-btn-gold' : 'eb-btn-primary'} w-full justify-center mt-4 sm:mt-5 min-h-[44px] py-0 text-sm inline-flex items-center gap-2`}>
                  Start Test <HiArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )
        })}
      </div>

      {/* Coming soon */}
      {soon.length > 0 && (
        <div>
          <div className="flex items-center gap-3 mb-3">
            <h2 className="text-sm font-black uppercase tracking-wider text-forest-700/70">Coming soon</h2>
            <div className="flex-1 h-px bg-cream-300" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
            {soon.map(code => {
              const Icon = EXAM_META[code]?.icon || HiOutlineDocumentText
              return (
                <div key={code} className="rounded-2xl border-2 border-dashed border-cream-300 bg-cream-50/70 p-3 sm:p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-cream-200 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5 text-forest-700/50" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-extrabold text-sm text-forest-900/80 truncate">{EXAM_LABELS[code]}</p>
                    <p className="flex items-center gap-1 text-[11px] text-forest-700/50 font-semibold"><HiOutlineLockClosed className="w-3 h-3" /> Real papers coming</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function Fact({ label, value }) {
  return (
    <div className="rounded-xl bg-cream-100/80 border border-cream-300 px-2 py-2 text-center">
      <p className="text-base sm:text-lg font-black text-forest-950 leading-none">{value}</p>
      <p className="text-[10px] uppercase tracking-wider font-bold text-forest-700/60 mt-1">{label}</p>
    </div>
  )
}
