'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { getUser, clearUser } from '@/lib/userStore'
import { useLang } from '@/lib/i18n'
import { toast } from 'sonner'

export default function ProfilePage() {
  const router = useRouter()
  const { lang, setLang, t } = useLang()
  const [user, setUser] = useState(null)
  const [prompt, setPrompt] = useState(null)
  useEffect(() => {
    setUser(getUser())
    setPrompt(window.__installPrompt || null)
    const on = () => setPrompt(window.__installPrompt || null)
    window.addEventListener('edubridge-install', on)
    return () => window.removeEventListener('edubridge-install', on)
  }, [])
  return (
    <div className="max-w-xl mx-auto space-y-5">
      <h1 className="text-3xl font-black text-forest-950">{t('Profile')}</h1>
      <div className="eb-card p-5"><p className="text-xl font-bold text-forest-950">{user?.name || 'Student'}</p><p className="text-forest-700 uppercase text-sm font-bold">{user?.examType}</p></div>
      <div className="eb-card p-5">
        <p className="font-bold text-forest-950 mb-3">{t('Language')}</p>
        <div className="flex gap-3">{[['en', 'English'], ['hi', 'हिन्दी']].map(([k, l]) => (
          <button key={k} onClick={() => setLang(k)} aria-pressed={lang === k} className={`min-h-[48px] px-5 rounded-xl font-bold border-2 ${lang === k ? 'bg-forest-700 text-cream-50 border-forest-700' : 'bg-white border-cream-300 text-forest-900'}`}>{l}</button>))}
        </div>
      </div>
      <div className="eb-card p-5">
        <p className="font-bold text-forest-950 mb-2">{t('Install app')}</p>
        {prompt ? <button className="eb-btn-gold min-h-[48px] px-5" onClick={async () => { await prompt.prompt(); window.__installPrompt = null; setPrompt(null) }}>{t('Install app')}</button>
          : <p className="text-sm text-forest-700">{t('On iPhone: tap Share, then Add to Home Screen. On Android: open the Chrome menu and tap Install app.')}</p>}
      </div>
      <button onClick={() => { if (!confirm('Do you want to log out?')) return; clearUser(); toast.success('Logged out successfully'); router.push('/') }} className="w-full min-h-[48px] rounded-xl border-2 border-cream-300 font-bold text-forest-800">{t('Log out')}</button>
    </div>
  )
}
