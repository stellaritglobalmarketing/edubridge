'use client'
import { REASONS, countReasons } from '@/lib/failureReason'
import { useLang } from '@/lib/i18n'

export default function ReasonSummary({ review }) {
  const { lang, t } = useLang()
  const rows = countReasons(review)
  const total = rows.reduce((n, r) => n + r[1], 0)
  return (
    <div className="eb-card p-5 sm:p-7">
      <div className="relative z-10">
        <h2 className="font-black text-xl sm:text-2xl text-forest-950">{t('Why you lost marks')}</h2>
        <p className="text-sm text-forest-700/70 mb-4">{t('These reasons are estimates based on your time and answers.')}</p>
        {!total && <p className="font-semibold text-forest-800">{t('No mistakes in this test.')}</p>}
        <div className="space-y-4">
          {rows.map(([k, n]) => (
            <div key={k}>
              <div className="flex justify-between gap-3 font-bold text-forest-950"><span>{REASONS[k][lang]}</span><span>{n}</span></div>
              <div className="h-2 rounded bg-cream-200 mt-1"><div className="h-2 rounded bg-gold-500" style={{ width: `${(n / total) * 100}%` }} /></div>
              <p className="text-sm text-forest-700 mt-1"><b>{t('Fix')}:</b> {lang === 'hi' ? REASONS[k].fixHi : REASONS[k].fixEn}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
