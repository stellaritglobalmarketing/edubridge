'use client'
import { toast } from 'sonner'

import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Loader2, Calendar, Clock, CheckCircle2, RefreshCw } from 'lucide-react'
import { getUser, EXAM_LABELS } from '@/lib/userStore'

export default function StudyPlanPage() {
  const [user, setUser] = useState(null)
  const [plan, setPlan] = useState(null)
  const [days, setDays] = useState(30)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => { setUser(getUser()) }, [])
  useEffect(() => { if (user) load() }, [user, days])

  async function load() {
    setLoading(true)
    try {
      const res = await fetch('/api/ai/study-plan', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examType: user.examType || 'upsc', weakAreas: user.weakArea ? [user.weakArea] : [], daysAvailable: days, hoursPerDay: user.studyHoursPerDay || 4 }),
      })
      const data = await res.json()
      if (!res.ok || !data?.days?.length) throw new Error(data?.error || 'empty')
      setPlan(data); setError(null)
    } catch (e) {
      setPlan(null)
      setError('Could not generate your study plan. Please check your connection and tap Retry.')
      toast.error('Study plan could not be generated')
    }
    setLoading(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Your AI Study Plan</h1>
          <p className="text-slate-600 mt-1">Personalised for {EXAM_LABELS[user?.examType] || 'your exam'} · {user?.studyHoursPerDay || 4} hrs/day</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          {[30, 60, 90].map(d => (
            <Button key={d} variant={days === d ? 'default' : 'outline'} onClick={() => setDays(d)} className={'flex-1 sm:flex-none ' + (days === d ? 'bg-forest-800 hover:bg-forest-900' : '')}>{d}-day</Button>
          ))}
          <Button variant="outline" onClick={load} disabled={loading}>{loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}</Button>
        </div>
      </div>

      {!loading && error ? (
        <div className="text-center py-16 eb-card"><p className="text-forest-800 font-semibold">{error}</p><Button onClick={load} className="mt-4 bg-forest-800 hover:bg-forest-900"><RefreshCw className="w-4 h-4 mr-1" />Retry</Button></div>
      ) : loading || !plan ? (
        <div className="text-center py-20"><Loader2 className="w-8 h-8 mx-auto animate-spin text-forest-700" /><p className="mt-3 text-slate-500">Gemini is crafting your plan…</p></div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {(plan.days || []).slice(0, 30).map(d => (
            <Card key={d.dayNumber} className="border-slate-200 hover:shadow-md transition">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">Day {d.dayNumber}</Badge>
                  <span className="text-xs text-slate-500 flex items-center gap-1"><Clock className="w-3 h-3" />{d.hours}h</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {(d.topics || []).slice(0, 3).map((t,i) => <span key={i} className="text-xs bg-forest-50 text-forest-800 px-2 py-0.5 rounded">{t}</span>)}
                </div>
                <ul className="mt-3 space-y-1">
                  {(d.tasks || []).slice(0,3).map((task,i) => <li key={i} className="text-xs text-slate-600 flex gap-1.5 items-start"><CheckCircle2 className="w-3 h-3 mt-0.5 text-emerald-500 flex-shrink-0" />{task}</li>)}
                </ul>
                {d.practiceTest && <Badge className="mt-3 bg-amber-100 text-amber-800 hover:bg-amber-100 text-xs"><Calendar className="w-3 h-3 mr-1" />Mock Test</Badge>}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
