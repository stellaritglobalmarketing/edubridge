'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { getTests, getTest, EXAM_LABELS } from '@/lib/userStore'
import { buildReview, classifyReview } from '@/lib/failureReason'
import ReasonSummary from '@/components/ReasonSummary'
import { useLang } from '@/lib/i18n'

export default function AnalysisPage() {
  const { t } = useLang()
  const [tests, setTests] = useState(null)
  useEffect(() => { setTests(getTests()) }, [])
  if (!tests) return null
  const all = tests.map(x => getTest(x.id) || x).flatMap(x => classifyReview(buildReview(x), x))
  return (
    <div className="space-y-6">
      <h1 className="text-2xl sm:text-3xl font-black text-forest-950">{t('Analysis')}</h1>
      {!tests.length ? (
        <div className="eb-card p-5 sm:p-7 text-center"><p className="text-forest-800">{t('No tests yet. Take a test to see your analysis.')}</p><Link href="/dashboard/mock-test" className="eb-btn-primary inline-block mt-4 px-6 py-3">{t('Start a test')}</Link></div>
      ) : (<>
        <ReasonSummary review={all} />
        <h2 className="text-xl font-black text-forest-950">{t('Your tests')}</h2>
        <div className="space-y-3">{tests.map(x => (
          <Link key={x.id} href={`/dashboard/results/${x.id}`} className="eb-card p-4 flex items-center justify-between gap-3 font-bold text-forest-900">
            <span className="min-w-0 truncate">{EXAM_LABELS[x.examType] || x.examType} · {new Date(x.completedAt).toLocaleDateString('en-IN')}</span><span className="flex-shrink-0 text-forest-700">{x.score}/{x.maxScore}</span>
          </Link>))}
        </div>
      </>)}
    </div>
  )
}
