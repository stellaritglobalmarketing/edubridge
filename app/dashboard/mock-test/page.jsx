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
        <h1 className="text-4xl font-black tracking-tight text-forest-950">Mock Tests</h1>
        <p className="text-forest-700/70 mt-1">Choose an exam. Get instant rank prediction and weak-area heatmap.</p>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {Object.entries(EXAM_LABELS).map(([code, label]) => {
          const meta = EXAM_META[code]
          const Icon = meta.icon
          const recommended = code === userExam
          return (
            <div key={code} className={`eb-card p-7 hover:-translate-y-1 hover:shadow-card-hover transition-all ${recommended ? 'ring-2 ring-gold-400' : ''}`}>
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-forest-700 to-forest-950 flex items-center justify-center text-gold-300 shadow-card-soft"><Icon className="w-6 h-6" /></div>
                  {recommended && <span className="eb-pill eb-pill-gold">Your exam</span>}
                </div>
                <h3 className="font-black text-xl text-forest-950">{label}</h3>
                <div className="flex items-center gap-4 mt-3 text-sm text-forest-700/70 font-semibold">
                  <span className="flex items-center gap-1"><Brain className="w-4 h-4" />{{ neet: 'Real questions', jee: '75 real questions', ssc: '100 real questions' }[code] || 'No real papers yet'}</span>
                  <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{meta.duration} min</span>
                </div>
                {!['neet', 'jee', 'ssc'].includes(code)
                  ? <div className="w-full text-center mt-5 py-3 text-sm font-bold rounded-xl border-2 border-cream-300 text-forest-700/70">Closed until real papers are added</div>
                  : <Link href={`/dashboard/mock-test/${code}`} className="eb-btn-primary w-full justify-center mt-5 py-3 text-sm">Start Test <ArrowRight className="w-4 h-4" /></Link>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
