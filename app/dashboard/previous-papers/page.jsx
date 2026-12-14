'use client'

import Link from 'next/link'
import { useState } from 'react'
import { HiArrowDownTray, HiPlay, HiOutlineCheckBadge, HiOutlineExclamationTriangle, HiOutlineDocumentText } from 'react-icons/hi2'
import { FaUserDoctor, FaAtom, FaLandmark } from 'react-icons/fa6'
import { LIVE_EXAMS } from '@/lib/features'

// Real NEET papers. PDFs live in /public/papers. `inBank` = questions + answers
// are loaded in lib/pyq, so "Attempt" serves that exact paper.
// Question bank cleared: add papers here once their PDFs and JSON are back.
const PAPERS = []
const EXAMS = {
  neet: { label: 'NEET', icon: FaUserDoctor, key: 'Official NTA key' },
  jee: { label: 'JEE Main', icon: FaAtom, key: 'NTA final key' },
  ssc: { label: 'SSC CGL', icon: FaLandmark, key: 'Answer sheet ticks' },
}

export default function PreviousPapersPage() {
  const [examFilter, setExamFilter] = useState('all')
  const [yearFilter, setYearFilter] = useState('all')
  const years = Array.from(new Set(PAPERS.filter(p => examFilter === 'all' || p.exam === examFilter).map(p => p.year))).sort((a, b) => b - a)
  const filtered = PAPERS.filter(p => (examFilter === 'all' || p.exam === examFilter) && (yearFilter === 'all' || p.year === Number(yearFilter)))
  const totalQs = PAPERS.reduce((n, p) => n + p.qs, 0)

  const tabs = [['all', 'All', PAPERS.length], ...Object.entries(EXAMS).filter(([k]) => LIVE_EXAMS.includes(k)).map(([k, v]) => [k, v.label, PAPERS.filter(p => p.exam === k).length])]

  return (
    <div className="space-y-5 sm:space-y-7">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-forest-950">Previous Year Papers</h1>
          <p className="text-forest-700/70 mt-1 text-sm sm:text-base">Official papers. Download the PDF or attempt online with instant scoring.</p>
        </div>
        <div className="flex gap-2">
          <Stat value={PAPERS.length} label="Papers" />
          <Stat value={totalQs.toLocaleString('en-IN')} label="Questions" />
          <Stat value={Object.keys(EXAMS).length} label="Exams" />
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0 -mx-1 px-1">
          {tabs.map(([k, label, n]) => (
            <button key={k} onClick={() => { setExamFilter(k); setYearFilter('all') }}
              className={`h-10 px-4 rounded-full text-sm font-bold whitespace-nowrap border transition flex items-center gap-2 ${examFilter === k ? 'bg-forest-800 border-forest-800 text-gold-200 shadow-card-soft' : 'bg-white border-cream-300 text-forest-800 hover:border-gold-400'}`}>
              {label}<span className={`text-[11px] px-1.5 rounded-full ${examFilter === k ? 'bg-white/15' : 'bg-cream-100'}`}>{n}</span>
            </button>
          ))}
        </div>
        <select value={yearFilter} onChange={e => setYearFilter(e.target.value)}
          className="sm:ml-auto h-10 px-4 rounded-full border border-cream-300 bg-white text-sm font-bold text-forest-800 focus:outline-none focus:border-gold-400">
          <option value="all">All years</option>
          {years.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
        {filtered.map((p, i) => {
          const E = EXAMS[p.exam]
          const Icon = E.icon
          return (
            <div key={i} className="eb-card overflow-hidden flex flex-col hover:-translate-y-1 hover:shadow-card-hover transition-all">
              <div className="relative z-10 p-3 sm:p-5 flex-1 flex flex-col">
                <div className="flex items-start gap-2.5 sm:gap-4">
                  <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-gradient-to-br from-forest-700 to-forest-950 flex flex-col items-center justify-center flex-shrink-0 shadow-card-soft">
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-gold-300" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-gold-600">{E.label}</p>
                    <h3 className="font-black text-lg sm:text-2xl leading-none text-forest-950 mt-0.5">{p.year}</h3>
                    {p.label && <p className="text-[11px] sm:text-sm font-semibold text-forest-700/80 mt-1 leading-snug">{p.label}</p>}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 mt-3 sm:mt-4">
                  <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold text-forest-800 bg-cream-100 border border-cream-300 rounded-md px-1.5 sm:px-2 py-0.5">
                    <HiOutlineDocumentText className="w-3 h-3 sm:w-3.5 sm:h-3.5" />{p.qs} Qs
                  </span>
                  {p.unverified
                    ? <span title="Answers solved by AI, not yet checked against an official key" className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-1.5 sm:px-2 py-0.5"><HiOutlineExclamationTriangle className="w-3 h-3 sm:w-3.5 sm:h-3.5" />Key unverified</span>
                    : <span title={`Answers from: ${E.key}`} className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold text-forest-700 bg-forest-50 border border-forest-200 rounded-md px-1.5 sm:px-2 py-0.5"><HiOutlineCheckBadge className="w-3 h-3 sm:w-3.5 sm:h-3.5" /><span className="hidden sm:inline">{E.key}</span><span className="sm:hidden">Verified</span></span>}
                </div>

                <div className="mt-auto pt-3 sm:pt-5 grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2">
                  <a href={`/papers/${p.file || `${p.exam}-${p.year}`}.pdf`} target="_blank" rel="noopener noreferrer"
                    className="h-9 sm:h-10 rounded-xl border-2 border-cream-300 bg-white text-forest-800 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 hover:border-gold-400 transition">
                    <HiArrowDownTray className="w-4 h-4" /> PDF
                  </a>
                  {p.inBank
                    ? <Link href={`/dashboard/mock-test/${p.exam}?year=${p.attempt || p.year}`}
                        className="h-9 sm:h-10 rounded-xl bg-gradient-to-br from-forest-700 to-forest-950 text-gold-200 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 shadow-card-soft hover:brightness-110 transition">
                        <HiPlay className="w-4 h-4" /> Attempt
                      </Link>
                    : <span className="h-9 sm:h-10 rounded-xl border-2 border-dashed border-cream-300 text-forest-700/50 text-xs font-bold flex items-center justify-center">Online soon</span>}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <p className="text-[11px] sm:text-xs text-forest-700/60 leading-relaxed">
        Answer keys: NEET from the official NTA keys (NEET 2018 solved by AI, not yet checked). JEE Main from the NTA final key. SSC CGL from the ticks in the answer sheet PDF; the PDF has all shifts, the 9 AM shift is online.
      </p>
    </div>
  )
}

function Stat({ value, label }) {
  return (
    <div className="rounded-2xl bg-white border border-cream-300 px-3 sm:px-4 py-2 text-center min-w-[72px] shadow-card-soft">
      <p className="text-lg sm:text-xl font-black text-forest-950 leading-none">{value}</p>
      <p className="text-[10px] uppercase tracking-wider font-bold text-forest-700/60 mt-1">{label}</p>
    </div>
  )
}
