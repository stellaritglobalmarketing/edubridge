'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { FileText, Download, Play } from 'lucide-react'

// Real NEET papers. PDFs live in /public/papers. `inBank` = questions + answers
// are loaded in lib/pyq, so "Attempt" serves that exact paper.
const PAPERS = [
  { exam: 'neet', year: 2025, qs: 180, inBank: true },
  { exam: 'neet', year: 2024, qs: 200, inBank: true },
  { exam: 'neet', year: 2023, qs: 200, inBank: true },
  { exam: 'neet', year: 2022, qs: 200, inBank: true },
  { exam: 'neet', year: 2021, qs: 200, inBank: true },
  { exam: 'neet', year: 2020, qs: 180, inBank: true },
  { exam: 'neet', year: 2019, qs: 180, inBank: true, verified: true },
  { exam: 'neet', year: 2018, qs: 180, inBank: true },
  { exam: 'neet', year: 2016, qs: 180, inBank: true, label: 'Phase 1', file: 'neet-2016-p1' },
  { exam: 'neet', year: 2016, qs: 180, inBank: true, label: 'Phase 2', file: 'neet-2016-p2', attempt: '2016p2' },
  { exam: 'jee', year: 2025, qs: 75, inBank: true, label: '2 Apr Shift 1', file: 'jee-2025-02apr-s1', attempt: 'jee-2025-02apr-s1' },
  { exam: 'jee', year: 2025, qs: 75, inBank: true, label: '2 Apr Shift 2', file: 'jee-2025-02apr-s2', attempt: 'jee-2025-02apr-s2' },
  { exam: 'ssc', year: 2024, qs: 100, inBank: true, label: 'Tier 1 · 9 Sep (9 AM shift)', file: 'ssc-2024-09sep-t1', attempt: 'ssc-2024-09sep-t1' },
  { exam: 'ssc', year: 2024, qs: 100, inBank: true, label: 'Tier 1 · 10 Sep (9 AM shift)', file: 'ssc-2024-10sep-t1', attempt: 'ssc-2024-10sep-t1' },
]
const EXAM_LABELS = { neet: 'NEET', jee: 'JEE Main', ssc: 'SSC CGL' }

export default function PreviousPapersPage() {
  const [examFilter, setExamFilter] = useState('all')
  const [yearFilter, setYearFilter] = useState('all')
  const years = Array.from(new Set(PAPERS.map(p => p.year))).sort((a,b)=>b-a)
  const filtered = PAPERS.filter(p => (examFilter === 'all' || p.exam === examFilter) && (yearFilter === 'all' || p.year === Number(yearFilter)))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Previous Year Papers</h1>
        <p className="text-slate-600 mt-1">Official NEET papers · Download the PDF or attempt online with instant scoring.</p>
        <p className="text-xs text-amber-700 mt-1">NEET 2016 (Phase 1 & 2) and 2019–2025: available online, all answers verified against official answer keys. NEET 2018: available online (AI-solved answers, not yet checked against an official key). SSC CGL 2024: the 9 AM shift is online, with answers from the ticks in the PDF (the PDF has all shifts). JEE Main 2025: online, with answers from the NTA final answer key.</p>
      </div>
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
        <select value={examFilter} onChange={e => setExamFilter(e.target.value)} className="h-10 px-3 border border-slate-300 rounded-md bg-white text-sm">
          <option value="all">All Exams</option>
          {Object.entries(EXAM_LABELS).map(([k,v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={yearFilter} onChange={e => setYearFilter(e.target.value)} className="h-10 px-3 border border-slate-300 rounded-md bg-white text-sm">
          <option value="all">All Years</option>
          {years.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
        {filtered.map((p, i) => (
          <Card key={i} className="border-slate-200 h-full">
            <CardContent className="p-3 sm:p-5 h-full flex flex-col">
              <div className="flex items-center justify-between">
                <Badge variant="secondary">{EXAM_LABELS[p.exam]}</Badge>
                <span className="text-xs sm:text-sm font-bold text-slate-700">{p.year}</span>
              </div>
              <h3 className="font-bold text-sm sm:text-base leading-snug mt-2 sm:mt-3 flex items-start gap-1.5 sm:gap-2"><FileText className="w-4 h-4 flex-shrink-0 mt-0.5" /> Paper {p.year}{p.label ? ` · ${p.label}` : ""}</h3>
              <div className="mt-1.5 sm:mt-2 text-[11px] sm:text-xs text-slate-500">{p.qs} questions · {p.inBank ? 'Available online' : 'PDF only (online soon)'}</div>
              <div className="mt-auto pt-3 sm:pt-4 flex flex-col sm:flex-row gap-1.5 sm:gap-2">
                <a href={`/papers/${p.file || `${p.exam}-${p.year}`}.pdf`} target="_blank" rel="noopener noreferrer" className="sm:flex-1"><Button variant="outline" size="sm" className="w-full h-8 sm:h-9"><Download className="w-3.5 h-3.5 mr-1" />PDF</Button></a>
                {p.inBank
                  ? <Link href={`/dashboard/mock-test/${p.exam}?year=${p.attempt || p.year}`} className="sm:flex-1"><Button size="sm" className="w-full h-8 sm:h-9 bg-indigo-600 hover:bg-indigo-700"><Play className="w-3.5 h-3.5 mr-1" />Attempt</Button></Link>
                  : <Button size="sm" variant="outline" disabled className="flex-1 text-slate-500">Online test soon</Button>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
