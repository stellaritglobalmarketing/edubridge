'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Clock, Brain, ArrowRight, Award, Library, Compass, Users, BarChart3 } from 'lucide-react'
import { getUser, EXAM_LABELS } from '@/lib/userStore'

const EXAM_META = {
  upsc: { duration: 120, icon: Award },
  neet: { duration: 200, icon: Library },
  jee: { duration: 180, icon: Compass },
  jkpsc: { duration: 120, icon: Award },
  jkssb: { duration: 120, icon: Users },
  banking: { duration: 60, icon: BarChart3 },
  ssc: { duration: 60, icon: Brain },
}

export default function MockTestSelect() {
  const [user, setUser] = useState(null)
  useEffect(() => setUser(getUser()), [])
  const userExam = user?.examType
  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-forest-950">Mock Tests</h1>
        <p className="text-forest-700/70 mt-1">Choose an exam. Get instant rank prediction and weak-area heatmap.</p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5">
        {Object.entries(EXAM_LABELS).sort(([a], [b]) => ['neet', 'jee', 'ssc'].includes(b) - ['neet', 'jee', 'ssc'].includes(a) || (b === userExam) - (a === userExam)).map(([code, label]) => {
          const meta = EXAM_META[code]
          const Icon = meta.icon
          const recommended = code === userExam
          return (
            <div key={code} className={`eb-card relative p-3.5 sm:p-7 h-full hover:-translate-y-1 hover:shadow-card-hover transition-all ${recommended ? 'ring-2 ring-gold-400' : ''}`}>
              {recommended && <span className="absolute top-0 right-0 z-20 rounded-bl-xl rounded-tr-2xl bg-gradient-to-br from-gold-300 to-gold-500 text-forest-900 text-[9px] sm:text-[11px] font-extrabold tracking-wide px-2 sm:px-3 py-1">YOUR EXAM</span>}
              <div className="relative z-10 h-full flex flex-col items-start text-left">
                <div className="flex flex-col items-start gap-2 mb-3 sm:mb-4">
                  <div className="w-10 h-10 sm:w-14 sm:h-14 flex-shrink-0 rounded-xl sm:rounded-2xl bg-gradient-to-br from-forest-700 to-forest-950 flex items-center justify-center text-gold-300 shadow-card-soft"><Icon className="w-5 h-5 sm:w-6 sm:h-6" /></div>
                </div>
                <h3 className="font-black text-sm sm:text-xl leading-tight text-forest-950">{label}</h3>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-1 sm:gap-4 mt-2 sm:mt-3 text-[11px] sm:text-sm text-forest-700/70 font-semibold mb-3 sm:mb-5">
                  <span className="flex items-center gap-1"><Brain className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />{{ neet: 'Real questions', jee: '75 real questions', ssc: '100 real questions' }[code] || 'No real papers yet'}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />{meta.duration} min</span>
                </div>
                {!['neet', 'jee', 'ssc'].includes(code)
                  ? <div className="w-full mt-auto min-h-[34px] sm:min-h-[46px] px-2 flex items-center justify-center text-center text-[11px] sm:text-sm font-bold rounded-xl border-2 border-dashed border-cream-400 bg-cream-100/60 text-forest-700/60"><span className="sm:hidden">Coming soon</span><span className="hidden sm:inline">Closed until real papers are added</span></div>
                  : <Link href={`/dashboard/mock-test/${code}`} className="eb-btn-primary w-full justify-center mt-auto min-h-[34px] sm:min-h-[46px] py-0 text-xs sm:text-sm">Start Test <ArrowRight className="w-4 h-4" /></Link>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
