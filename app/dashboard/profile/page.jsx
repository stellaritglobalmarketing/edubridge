'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { getUser, saveUser, clearUser, getTests, EXAM_LABELS } from '@/lib/userStore'
import { useLang } from '@/lib/i18n'
import { toast } from 'sonner'
import { Pencil, Check, X, Trophy, Target, Brain, Clock, Calendar, MapPin, GraduationCap, Flame, Download, LogOut, ChevronRight, BarChart3, FileText, MessageCircle, Sparkles, Languages } from 'lucide-react'

export default function ProfilePage() {
  const router = useRouter()
  const { lang, setLang, t } = useLang()
  const [user, setUser] = useState(null)
  const [tests, setTests] = useState([])
  const [prompt, setPrompt] = useState(null)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({})

  useEffect(() => {
    const u = getUser()
    setUser(u); setForm(u || {}); setTests(getTests())
    setPrompt(window.__installPrompt || null)
    const on = () => setPrompt(window.__installPrompt || null)
    window.addEventListener('edubridge-install', on)
    return () => window.removeEventListener('edubridge-install', on)
  }, [])

  if (!user) return null

  // Stats from tests taken on this device
  const pcts = tests.map(x => Math.round(((x.score || 0) / (x.maxScore || x.totalQuestions || 1)) * 100))
  const best = pcts.length ? Math.max(...pcts) : null
  const avg = pcts.length ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) : null
  const days = new Set(tests.map(x => new Date(x.completedAt).toDateString()))
  let streak = 0
  for (let d = new Date(); days.has(d.toDateString()); d.setDate(d.getDate() - 1)) streak++

  const examLabel = EXAM_LABELS[user.examType] || user.examType || '—'
  const initials = (user.name || 'S').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase()

  const saveEdit = () => {
    if (!String(form.name || '').trim()) return toast.error('Name cannot be empty')
    const hrs = Number(form.studyHoursPerDay)
    if (form.studyHoursPerDay !== '' && (isNaN(hrs) || hrs < 0 || hrs > 24)) return toast.error('Study hours must be between 0 and 24')
    const u = { ...user, name: form.name.trim(), studyHoursPerDay: form.studyHoursPerDay === '' ? '' : hrs, weakArea: form.weakArea || '', targetYear: form.targetYear || user.targetYear }
    saveUser(u); setUser(u); setEditing(false); toast.success('Profile updated')
  }

  const details = [
    { icon: Target, label: 'Exam', value: examLabel },
    { icon: Calendar, label: 'Target year', value: user.targetYear || '—', key: 'targetYear' },
    { icon: Clock, label: 'Study hours / day', value: user.studyHoursPerDay !== undefined && user.studyHoursPerDay !== '' ? `${user.studyHoursPerDay} hrs` : '—', key: 'studyHoursPerDay', type: 'number' },
    { icon: Flame, label: 'Preparing for', value: user.preparationMonths ? `${user.preparationMonths} months` : '—' },
    { icon: Brain, label: 'Weak area', value: user.weakArea || '—', key: 'weakArea' },
    { icon: GraduationCap, label: 'Class', value: user.class || '—' },
    { icon: MapPin, label: 'State', value: user.state || '—' },
    { icon: Sparkles, label: 'Preparation', value: user.coachingOrSelf || '—' },
  ]

  const links = [
    { href: '/dashboard/analysis', icon: BarChart3, label: 'My analysis' },
    { href: '/dashboard/study-plan', icon: Calendar, label: 'Study plan' },
    { href: '/dashboard/previous-papers', icon: FileText, label: 'Previous papers' },
    { href: '/dashboard/doubt-solver', icon: MessageCircle, label: 'Doubt solver' },
  ]

  return (
    <div className="max-w-2xl mx-auto space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="eb-card-dark p-5 sm:p-7 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-gold-400/20 blur-3xl" />
        <div className="relative z-10 flex items-center gap-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-gold-300 to-gold-500 text-forest-900 flex items-center justify-center text-2xl sm:text-3xl font-black shadow-gold-glow flex-shrink-0">{initials}</div>
          <div className="min-w-0 flex-1">
            {editing
              ? <input value={form.name || ''} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="w-full h-10 px-3 rounded-lg bg-white/10 border border-white/30 text-white text-lg font-bold focus:outline-none focus:border-gold-300" aria-label="Name" />
              : <h1 className="text-2xl sm:text-3xl font-black text-white truncate">{user.name || 'Student'}</h1>}
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              <span className="eb-pill" style={{ background: 'rgba(212,175,55,0.18)', color: '#E2BD3F', border: '1px solid rgba(212,175,55,0.4)' }}>{examLabel}</span>
              {user.targetYear && <span className="eb-pill" style={{ background: 'rgba(255,255,255,0.1)', color: '#F3EFE6', border: '1px solid rgba(255,255,255,0.2)' }}>Target {user.targetYear}</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        <Stat icon={FileText} label="Tests taken" value={tests.length} />
        <Stat icon={Trophy} label="Best score" value={best !== null ? `${best}%` : '—'} gold />
        <Stat icon={BarChart3} label="Average" value={avg !== null ? `${avg}%` : '—'} />
        <Stat icon={Flame} label="Day streak" value={streak} />
      </div>
      {!tests.length && (
        <Link href="/dashboard/mock-test" className="eb-btn-primary w-full justify-center py-3 text-sm">Take your first mock test <ChevronRight className="w-4 h-4" /></Link>
      )}

      {/* Details */}
      <div className="eb-card p-5 sm:p-6">
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-3">
            <p className="font-black text-lg text-forest-950">My details</p>
            {editing ? (
              <div className="flex gap-2">
                <button onClick={() => { setForm(user); setEditing(false) }} className="h-9 px-3 rounded-lg border-2 border-cream-300 text-sm font-bold text-forest-800 inline-flex items-center gap-1"><X className="w-4 h-4" />Cancel</button>
                <button onClick={saveEdit} className="h-9 px-3 rounded-lg bg-forest-700 text-cream-50 text-sm font-bold inline-flex items-center gap-1"><Check className="w-4 h-4" />Save</button>
              </div>
            ) : (
              <button onClick={() => setEditing(true)} className="h-9 px-3 rounded-lg border-2 border-cream-300 text-sm font-bold text-forest-800 inline-flex items-center gap-1.5 hover:border-forest-500"><Pencil className="w-3.5 h-3.5" />Edit</button>
            )}
          </div>
          <div className="divide-y divide-cream-200">
            {details.map(d => (
              <div key={d.label} className="flex items-center gap-3 py-3">
                <div className="w-9 h-9 rounded-lg bg-cream-200 flex items-center justify-center flex-shrink-0"><d.icon className="w-4 h-4 text-forest-700" /></div>
                <p className="text-sm text-forest-700/70 font-semibold flex-1 min-w-0">{d.label}</p>
                {editing && d.key
                  ? <input type={d.type || 'text'} value={form[d.key] ?? ''} onChange={e => setForm(f => ({ ...f, [d.key]: e.target.value }))} className="w-32 sm:w-44 h-9 px-2.5 rounded-lg border-2 border-cream-300 bg-white text-sm font-bold text-forest-950 text-right focus:outline-none focus:border-forest-600" aria-label={d.label} />
                  : <p className="text-sm font-bold text-forest-950 text-right max-w-[55%] truncate">{d.value}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Language */}
      <div className="eb-card p-5 sm:p-6">
        <div className="relative z-10">
          <p className="font-black text-lg text-forest-950 mb-3 flex items-center gap-2"><Languages className="w-5 h-5 text-forest-700" />{t('Language')}</p>
          <div className="grid grid-cols-2 gap-3">{[['en', 'English'], ['hi', 'हिन्दी']].map(([k, l]) => (
            <button key={k} onClick={() => setLang(k)} aria-pressed={lang === k} className={`min-h-[48px] rounded-xl font-bold border-2 transition ${lang === k ? 'bg-forest-700 text-cream-50 border-forest-700' : 'bg-white border-cream-300 text-forest-900'}`}>{l}</button>))}
          </div>
        </div>
      </div>

      {/* Quick links */}
      <div className="eb-card p-2 sm:p-3">
        <div className="relative z-10 divide-y divide-cream-200">
          {links.map(l => (
            <Link key={l.href} href={l.href} className="flex items-center gap-3 px-3 py-3.5 rounded-lg hover:bg-cream-100">
              <l.icon className="w-5 h-5 text-forest-700" />
              <span className="flex-1 font-bold text-forest-950 text-sm">{l.label}</span>
              <ChevronRight className="w-4 h-4 text-forest-700/50" />
            </Link>
          ))}
        </div>
      </div>

      {/* Install */}
      <div className="eb-card p-5 sm:p-6 bg-gradient-to-br from-gold-50 to-cream-100">
        <div className="relative z-10 flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-gold-400 flex items-center justify-center flex-shrink-0"><Download className="w-5 h-5 text-forest-900" /></div>
          <div className="flex-1 min-w-0">
            <p className="font-black text-forest-950">{t('Install app')}</p>
            {prompt
              ? <button className="eb-btn-gold mt-3 min-h-[44px] px-5 w-full sm:w-auto justify-center" onClick={async () => { await prompt.prompt(); window.__installPrompt = null; setPrompt(null) }}>{t('Install app')}</button>
              : <p className="text-sm text-forest-700 mt-1">{t('On iPhone: tap Share, then Add to Home Screen. On Android: open the Chrome menu and tap Install app.')}</p>}
          </div>
        </div>
      </div>

      <button onClick={() => { if (!confirm('Do you want to log out?')) return; clearUser(); toast.success('Logged out successfully'); router.push('/') }} className="w-full min-h-[48px] rounded-xl border-2 border-rose-200 bg-rose-50/50 font-bold text-rose-700 inline-flex items-center justify-center gap-2"><LogOut className="w-4 h-4" />{t('Log out')}</button>
    </div>
  )
}

function Stat({ icon: I, label, value, gold }) {
  return (
    <div className={`eb-card p-3.5 sm:p-4 ${gold ? 'ring-1 ring-gold-400' : ''}`}>
      <div className="relative z-10">
        <I className={`w-4 h-4 ${gold ? 'text-gold-600' : 'text-forest-700'}`} />
        <p className="text-xl sm:text-2xl font-black text-forest-950 mt-1.5 leading-none">{value}</p>
        <p className="text-[10px] tracking-widest uppercase text-forest-700/60 font-bold mt-1">{label}</p>
      </div>
    </div>
  )
}
