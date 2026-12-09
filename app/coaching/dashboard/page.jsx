'use client'

import Link from 'next/link'
import { useEffect, useState, useMemo } from 'react'
import { Building2, Users, Flame, MousePointer2, Download, TrendingUp, ChevronDown, Trophy, Target, Sparkles, ArrowRight, LogOut } from 'lucide-react'
import { useRouter } from 'next/navigation'

const EXAMS = ['upsc', 'neet', 'jee', 'jkpsc', 'jkssb', 'ssc', 'banking']

export default function CoachingDashboard() {
  const router = useRouter()
  const [partner, setPartner] = useState(null)
  const [examType, setExamType] = useState('upsc')
  const [stats, setStats] = useState(null)
  const [leads, setLeads] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const raw = typeof window !== 'undefined' && sessionStorage.getItem('coaching_partner')
    if (!raw) { router.push('/coaching/login'); return }
    const p = JSON.parse(raw); setPartner(p); setExamType(p.examType || 'upsc')
  }, [router])

  useEffect(() => {
    if (!partner) return
    setLoading(true)
    fetch(`/api/coaching/stats?examType=${examType}`, { headers: { 'x-partner-token': partner.token || 'demo' } })
      .then(r => r.json()).then(d => { setStats(d.stats); setLeads(d.leads || []) }).finally(() => setLoading(false))
  }, [partner, examType])

  const downloadCsv = async () => {
    const res = await fetch(`/api/leads/export?examType=${examType}&secret=${partner?.token || 'demo'}`)
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = `edubridge-leads-${examType}-${new Date().toISOString().slice(0,10)}.csv`; a.click()
    URL.revokeObjectURL(url)
  }

  const logout = () => { sessionStorage.removeItem('coaching_partner'); router.push('/coaching/login') }

  if (!partner) return null

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-cream-100/70 border-b border-cream-300">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/coaching/dashboard" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-forest-700 to-forest-950 flex items-center justify-center shadow-card-soft"><Building2 className="w-4 h-4 text-gold-300" /></div>
            <div>
              <p className="font-extrabold tracking-tight leading-none text-forest-900">EduBridge Partners</p>
              <p className="text-[10px] text-forest-700/60 leading-none mt-0.5 font-semibold">{partner.name}</p>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <div className="relative">
              <select value={examType} onChange={e => setExamType(e.target.value)} className="h-10 pl-3 pr-9 rounded-xl border-2 border-cream-300 bg-white/80 text-sm font-bold text-forest-900 appearance-none focus:outline-none focus:border-forest-600">
                {EXAMS.map(e => <option key={e} value={e}>{e.toUpperCase()}</option>)}
              </select>
              <ChevronDown className="w-4 h-4 absolute right-2.5 top-3 pointer-events-none text-forest-700" />
            </div>
            <button onClick={downloadCsv} className="eb-btn-gold py-2.5 px-4 text-sm"><Download className="w-4 h-4" /> Export CSV</button>
            <button onClick={logout} className="p-2 rounded-lg hover:bg-cream-200 text-forest-700"><LogOut className="w-4 h-4" /></button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-7">
        <div>
          <div className="eb-pill eb-pill-gold mb-3"><Sparkles className="w-3 h-3" /> Live lead intelligence</div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-forest-950">{examType.toUpperCase()} pipeline</h1>
          <p className="text-forest-700/70 mt-1">Students preparing for {examType.toUpperCase()} on EduBridge, scored by coaching-readiness.</p>
        </div>

        {loading ? <div className="text-center py-12 text-forest-700/50">Loading partner data…</div> : (
          <>
            {/* KPI strip */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <Kpi icon={Users} label="Total students" value={stats?.totalStudents?.toLocaleString('en-IN')} sub={`+${stats?.newToday || 0} today`} />
              <Kpi icon={Flame} label="High intent" value={stats?.highIntent} sub={`${Math.round((stats?.highIntent / Math.max(1, stats?.totalStudents)) * 100)}% of pool`} highlight />
              <Kpi icon={Target} label="Avg score" value={`${stats?.avgScore}%`} sub={`vs cutoff ${stats?.cutoffPct}%`} />
              <Kpi icon={MousePointer2} label="Course clicks" value={stats?.courseClicks?.toLocaleString('en-IN')} sub={`${stats?.clicksToday} today`} />
              <Kpi icon={TrendingUp} label="Conv. rate" value={`${stats?.conversionRate}%`} sub="Click → enrol" />
            </div>

            {/* Funnel + Intent distribution */}
            <div className="grid lg:grid-cols-3 gap-5">
              <div className="eb-card p-5 sm:p-7 lg:col-span-2">
                <div className="relative z-10">
                  <h3 className="font-black text-xl text-forest-950">Conversion funnel</h3>
                  <p className="text-sm text-forest-700/70">7-day rolling. Click each stage for student list.</p>
                  <div className="mt-5 space-y-2">
                    {(stats?.funnel || []).map((f, i) => {
                      const w = (f.count / (stats.funnel[0].count || 1)) * 100
                      return (
                        <div key={f.label}>
                          <div className="flex justify-between text-sm mb-1"><span className="font-bold text-forest-900">{f.label}</span><span className="text-forest-700/70 font-semibold">{f.count.toLocaleString('en-IN')} <span className="text-forest-700/40">({Math.round(w)}%)</span></span></div>
                          <div className="h-7 rounded-lg overflow-hidden" style={{ background: '#F1ECE2' }}><div className="h-full rounded-lg shadow-card-soft flex items-center pl-3 text-xs font-extrabold text-white" style={{ width: `${w}%`, background: `linear-gradient(90deg, ${['#1B4D35','#235F42','#2F7A55','#D4AF37','#B8941F'][i] || '#1B4D35'} 0%, ${['#143A28','#1B4D35','#235F42','#B8941F','#735907'][i] || '#143A28'} 100%)` }}>{i === stats.funnel.length - 1 ? '💰' : ''}</div></div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
              <div className="eb-card p-5 sm:p-7">
                <div className="relative z-10">
                  <h3 className="font-black text-xl text-forest-950">Intent distribution</h3>
                  <div className="mt-5 space-y-3">
                    {(stats?.intentBands || []).map((b) => (
                      <div key={b.label} className="flex items-center gap-3">
                        <span className={`w-3 h-3 rounded ${b.label === 'High Intent' ? 'bg-rose-500' : b.label === 'Medium Intent' ? 'bg-amber-500' : b.label === 'Warming' ? 'bg-gold-400' : 'bg-forest-500'}`} />
                        <span className="text-sm font-semibold text-forest-900 flex-1">{b.label}</span>
                        <span className="text-sm font-extrabold text-forest-950">{b.count}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 p-4 rounded-xl bg-gradient-to-br from-gold-50 to-gold-100 border border-gold-300">
                    <p className="text-[10px] tracking-widest text-gold-700 font-bold">HOT THIS WEEK</p>
                    <p className="text-2xl font-black text-forest-950 mt-1">{stats?.highIntent || 0} qualified leads</p>
                    <button onClick={downloadCsv} className="eb-btn-primary mt-3 w-full text-sm py-2.5">Download leads <ArrowRight className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              </div>
            </div>

            {/* Aggregated weak areas + daily registrations */}
            <div className="grid lg:grid-cols-2 gap-5">
              <div className="eb-card p-5 sm:p-7">
                <div className="relative z-10">
                  <h3 className="font-black text-xl text-forest-950">Most struggled topics across {examType.toUpperCase()}</h3>
                  <p className="text-sm text-forest-700/70">These are your highest-conversion course angles.</p>
                  <div className="mt-5 space-y-3">
                    {(stats?.weakAreas || []).map(w => {
                      const tone = w.avg < 35 ? 'from-rose-600 to-rose-800 text-white' : w.avg < 55 ? 'from-orange-400 to-rose-500 text-white' : 'from-gold-300 to-gold-500 text-forest-900'
                      return (
                        <div key={w.topic} className="flex items-center gap-3">
                          <span className="flex-1 text-sm font-bold text-forest-900">{w.topic}</span>
                          <span className="text-sm text-forest-700/70">{w.students.toLocaleString('en-IN')} students</span>
                          <span className={`eb-pill bg-gradient-to-br ${tone}`} style={{ border: 0 }}>{w.avg}% avg</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
              <div className="eb-card p-5 sm:p-7">
                <div className="relative z-10">
                  <h3 className="font-black text-xl text-forest-950">Daily new registrations</h3>
                  <p className="text-sm text-forest-700/70">Last 14 days.</p>
                  <div className="mt-6 flex items-end gap-1.5 h-32">
                    {(stats?.signupsDaily || []).map((d, i) => {
                      const max = Math.max(...stats.signupsDaily.map(x => x.count))
                      const h = Math.max(6, (d.count / max) * 100)
                      return <div key={i} className="flex-1 flex flex-col items-center gap-1"><div className="w-full rounded-t shadow-card-soft" style={{ height: `${h}%`, background: 'linear-gradient(to top, #1B4D35, #D4AF37)' }} title={`${d.label}: ${d.count}`} /></div>
                    })}
                  </div>
                  <div className="mt-2 flex justify-between text-[9px] text-forest-700/50 font-bold tracking-widest"><span>14d ago</span><span>TODAY</span></div>
                </div>
              </div>
            </div>

            {/* Lead table */}
            <div className="eb-card p-5 sm:p-7">
              <div className="relative z-10">
                <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
                  <div>
                    <h3 className="font-black text-xl text-forest-950">Qualified leads</h3>
                    <p className="text-sm text-forest-700/70">Sorted by intent score. Ready for outreach.</p>
                  </div>
                  <button onClick={downloadCsv} className="eb-btn-gold py-2.5 px-4 text-sm"><Download className="w-4 h-4" /> Export CSV</button>
                </div>
                <div className="hidden md:block overflow-x-auto -mx-2 px-2">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-[10px] tracking-widest text-forest-700/60 font-bold border-b border-cream-300">
                        <th className="py-3">STUDENT</th><th>PHONE</th><th>EXAM</th><th>SCORE</th><th>TESTS</th><th>CLICKS</th><th>WEAK AREA</th><th className="text-right">INTENT</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-cream-200">
                      {leads.map(l => (
                        <tr key={l.id} className="font-semibold hover:bg-cream-50">
                          <td className="py-3 text-forest-900">{l.name}<p className="text-xs text-forest-700/50">{l.state}</p></td>
                          <td className="font-mono text-xs text-forest-700/70">{l.phone}</td>
                          <td><span className="eb-pill eb-pill-cream text-[10px]">{l.examType?.toUpperCase()}</span></td>
                          <td className="text-forest-950">{l.avgScore}</td>
                          <td className="text-forest-800">{l.testsTaken}</td>
                          <td className="text-forest-800">{l.unacademyClicks}</td>
                          <td className="text-rose-600 text-xs">{l.weakAreas?.slice(0,2).join(', ')}</td>
                          <td className="text-right"><IntentPill score={l.intent} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!leads.length && <p className="text-center py-10 text-forest-700/50">No leads in this segment yet.</p>}
                </div>
                {/* Mobile card view */}
                <div className="md:hidden space-y-3">
                  {leads.map(l => (
                    <div key={l.id} className="rounded-xl border border-cream-300 bg-white/70 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-extrabold text-forest-950 text-sm">{l.name}</p>
                          <p className="text-xs text-forest-700/50">{l.state} · {l.phone}</p>
                        </div>
                        <IntentPill score={l.intent} />
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                        <Mini label="EXAM" value={l.examType?.toUpperCase()} />
                        <Mini label="SCORE" value={l.avgScore} />
                        <Mini label="TESTS" value={l.testsTaken} />
                      </div>
                      <p className="mt-2 text-xs text-rose-600 font-semibold">Weak: {l.weakAreas?.slice(0,2).join(', ')}</p>
                    </div>
                  ))}
                  {!leads.length && <p className="text-center py-10 text-forest-700/50">No leads in this segment yet.</p>}
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}

function Kpi({ icon: I, label, value, sub, highlight }) {
  return (
    <div className={`eb-card p-5 ${highlight ? 'ring-2 ring-gold-400' : ''}`}>
      <div className="relative z-10">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center shadow-card-soft ${highlight ? 'bg-gradient-to-br from-gold-300 to-gold-500 text-forest-900' : 'bg-gradient-to-br from-forest-700 to-forest-900 text-gold-300'}`}><I className="w-4 h-4" /></div>
        <p className="text-[10px] tracking-widest text-forest-700/60 font-bold mt-3">{label}</p>
        <p className="text-3xl font-black mt-1 text-forest-950">{value}</p>
        <p className="text-xs text-forest-700/60 mt-0.5">{sub}</p>
      </div>
    </div>
  )
}
function IntentPill({ score }) {
  const t = score >= 75 ? 'bg-rose-600 text-white' : score >= 50 ? 'bg-amber-500 text-forest-900' : score >= 25 ? 'bg-gold-300 text-forest-900' : 'bg-forest-700 text-gold-300'
  return <span className={`eb-pill ${t}`} style={{ border: 0 }}>{score}</span>
}
function Mini({ label, value }) {
  return (
    <div className="rounded-lg border border-cream-300 bg-cream-50 px-2 py-1.5">
      <p className="text-[9px] tracking-widest font-bold text-forest-700/60">{label}</p>
      <p className="font-extrabold text-forest-950">{value}</p>
    </div>
  )
}
