'use client'
// My results: every test this student has submitted. Loaded from the server (works on any
// device after login) and merged with tests saved in this browser.
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Loader2, Trophy, ClipboardList } from 'lucide-react'
import { getTests, getUser } from '@/lib/userStore'

export default function MyResultsPage() {
  const [tests, setTests] = useState(null)
  useEffect(() => {
    const local = getTests()
    const uid = getUser()?.uid
    const merge = server => {
      const byId = new Map()
      for (const t of [...server, ...local]) if (t?.id && !byId.has(t.id)) byId.set(t.id, t)
      setTests([...byId.values()].sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt)))
    }
    if (!uid) return merge([])
    fetch('/api/test/history?uid=' + encodeURIComponent(uid)).then(r => r.json()).then(d => merge(d.tests || [])).catch(() => merge([]))
  }, [])

  if (!tests) return <div className="py-20 flex justify-center"><Loader2 className="w-7 h-7 text-forest-700 animate-spin" /></div>
  const best = tests.reduce((m, t) => Math.max(m, t.score || 0), 0)
  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-forest-950">My results</h1>
          <p className="text-sm text-forest-700/70 mt-1">{tests.length ? `${tests.length} test${tests.length === 1 ? '' : 's'} taken · best score ${best}` : 'Your submitted tests will appear here.'}</p>
        </div>
        <Link href="/dashboard/mock-test/neet" className="eb-btn-primary px-5 py-2.5 text-sm">Start a new test <ArrowRight className="w-4 h-4" /></Link>
      </div>
      {!tests.length ? (
        <div className="eb-card p-8 text-center">
          <ClipboardList className="w-10 h-10 mx-auto text-forest-700/40" />
          <p className="mt-3 font-bold text-forest-900">No tests yet</p>
          <p className="text-sm text-forest-700/70">Take your first NEET mock test to see your score here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tests.map(t => {
            const pct = t.maxScore ? Math.max(0, Math.round((t.score / t.maxScore) * 100)) : 0
            const skipped = t.totalQuestions != null && t.rawAttempted != null ? t.totalQuestions - t.rawAttempted : null
            return (
              <Link key={t.id} href={`/dashboard/results/${t.id}`} className="eb-card p-4 sm:p-5 flex items-center gap-4 hover:border-gold-400 transition">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-forest-700 to-forest-950 flex items-center justify-center flex-shrink-0">
                  {t.score === best && best > 0 ? <Trophy className="w-5 h-5 text-gold-300" /> : <span className="text-sm font-black text-gold-300">{pct}%</span>}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-black text-forest-950">NEET mock test{t.mode === 'practice' ? <span className="ml-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-gold-100 text-gold-800 align-middle">Practice</span> : null}</p>
                  <p className="text-xs text-forest-700/70 mt-0.5">
                    {t.completedAt ? new Date(t.completedAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''}
                    {t.rawCorrect != null && <> · {t.rawCorrect} correct · {t.rawWrong} wrong{skipped != null ? ` · ${skipped} skipped` : ''}</>}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xl font-black text-forest-950 tabular-nums">{t.score}<span className="text-sm text-forest-700/50">/{t.maxScore}</span></p>
                  <p className="text-xs font-bold text-forest-700 inline-flex items-center gap-1">View result <ArrowRight className="w-3 h-3" /></p>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
