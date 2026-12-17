'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { GraduationCap, ArrowLeft, ArrowRight, Loader2, CheckCircle2, Mail, UserPlus, Eye, EyeOff } from 'lucide-react'
import { saveUser, getUser } from '@/lib/userStore'
import { getFirebase } from '@/lib/firebase'

function LoginPageInner() {
  const router = useRouter()
  const sp = useSearchParams()
  const source = sp.get('source') || ''
  // For now: email + password, no OTP and no onboarding questions (NEET only).
  const [mode, setMode] = useState(sp.get('mode') === 'login' ? 'login' : 'signup')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [loading, setLoading] = useState(false)
  const signup = mode === 'signup'

  const submit = async () => {
    const em = email.trim().toLowerCase()
    if (signup && name.trim().length < 2) return toast.error('Please enter your name')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return toast.error('Please enter a valid email address')
    if (password.length < 6) return toast.error('Password must be at least 6 characters')
    setLoading(true)
    try {
      const fb = await getFirebase()
      if (!fb.enabled) throw new Error('Login is not available right now.')
      const A = await import('firebase/auth')
      let cred
      if (signup) {
        cred = await A.createUserWithEmailAndPassword(fb.auth, em, password)
        await A.updateProfile(cred.user, { displayName: name.trim() }).catch(() => {})
      } else {
        cred = await A.signInWithEmailAndPassword(fb.auth, em, password)
      }
      const fu = cred.user
      const local = getUser()
      const user = {
        ...(local && local.uid === fu.uid ? local : {}),
        uid: fu.uid, email: em, name: (signup ? name.trim() : fu.displayName) || em.split('@')[0],
        examType: 'neet', role: 'student', lastActive: Date.now(), ...(source ? { source } : {}),
      }
      user.createdAt ||= Date.now()
      saveUser(user)
      fetch('/api/user/profile', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(user) }).catch(() => {})
      toast.success(signup ? 'Account created! Welcome to EduBridge.' : 'Welcome back!')
      router.push('/dashboard')
    } catch (e) {
      const code = e?.code || ''
      const msg = {
        'auth/email-already-in-use': 'An account with this email already exists. Please log in.',
        'auth/invalid-credential': 'Wrong email or password.',
        'auth/wrong-password': 'Wrong email or password.',
        'auth/user-not-found': 'No account with this email. Please create one.',
        'auth/invalid-email': 'Please enter a valid email address.',
        'auth/weak-password': 'Password must be at least 6 characters.',
        'auth/too-many-requests': 'Too many attempts. Please wait a minute and try again.',
        'auth/network-request-failed': 'No internet connection. Please try again.',
      }[code]
      toast.error(msg || e?.message || 'Something went wrong. Please try again.')
      if (code === 'auth/email-already-in-use') setMode('login')
    }
    setLoading(false)
  }
  const onEnter = e => e.key === 'Enter' && !loading && submit()
  const field = 'w-full h-12 rounded-xl border-2 border-cream-300 bg-white px-4 text-base font-semibold text-forest-900 focus:outline-none focus:border-forest-600 transition'
  const label = 'block text-xs font-bold uppercase tracking-wider text-forest-700/70 mb-1.5'

  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-[1fr_1.1fr]">
      {/* Left: brand panel (desktop) */}
      <aside className="hidden lg:flex relative overflow-hidden flex-col justify-between p-10 xl:p-14 bg-gradient-to-br from-forest-700 via-forest-800 to-forest-950">
        <div className="absolute -top-32 -right-24 w-96 h-96 rounded-full bg-gold-400/15 blur-3xl" aria-hidden />
        <div className="absolute -bottom-40 -left-24 w-96 h-96 rounded-full bg-forest-500/25 blur-3xl" aria-hidden />
        <Link href="/" className="relative flex items-center gap-2.5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-gold-300 to-gold-500 flex items-center justify-center shadow-gold-glow"><GraduationCap className="w-5 h-5 text-forest-950" /></div>
          <div>
            <p className="font-black text-lg text-white leading-none">EduBridge</p>
            <p className="text-[10px] tracking-[0.25em] text-gold-400 font-bold leading-none mt-1">INDIA</p>
          </div>
        </Link>
        <div className="relative">
          <h2 className="text-4xl xl:text-5xl font-black text-white leading-[1.08] tracking-tight">Practise on the <span className="text-gold-400">real paper</span>.</h2>
          <p className="mt-4 text-cream-200/80 text-lg max-w-md">Full NEET mock tests on the NEET 2025 syllabus.</p>
          <ul className="mt-8 space-y-3.5">
            {['2,500 NEET questions with diagrams', 'Exam-style timer, sections and marking', 'Score, rank estimate and weak-area report'].map(t => (
              <li key={t} className="flex items-center gap-3 text-cream-50 font-semibold">
                <span className="w-7 h-7 rounded-full bg-gold-400/20 border border-gold-400/40 flex items-center justify-center flex-shrink-0"><CheckCircle2 className="w-4 h-4 text-gold-300" /></span>{t}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-cream-200/50">Not affiliated with NTA or any government body.</p>
      </aside>

      {/* Right: form */}
      <main className="min-h-screen flex flex-col">
        <header className="h-16 px-5 sm:px-8 flex items-center justify-between border-b lg:border-b-0 border-cream-200">
          <Link href="/" className="flex lg:hidden items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-forest-700 to-forest-950 flex items-center justify-center"><GraduationCap className="w-4 h-4 text-gold-300" /></div>
            <span className="font-extrabold tracking-tight text-forest-900">EduBridge India</span>
          </Link>
          <Link href="/" className="ml-auto text-sm text-forest-700/70 flex items-center gap-1 hover:text-forest-900 font-semibold"><ArrowLeft className="w-4 h-4" /> Back to home</Link>
        </header>

        <div className="flex-1 flex items-center justify-center px-5 py-8 sm:py-12">
          <div className="w-full max-w-sm">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-gold-200 to-gold-400 flex items-center justify-center shadow-gold-glow">
              {signup ? <UserPlus className="w-6 h-6 text-forest-900" /> : <Mail className="w-6 h-6 text-forest-900" />}
            </div>
            <h1 className="mt-5 text-2xl sm:text-3xl font-black text-forest-950">{signup ? 'Create your account' : 'Welcome back! Log in'}</h1>
            <p className="text-sm text-forest-700/70 mt-1.5">{signup ? 'Free NEET mock tests. Takes 20 seconds.' : 'Log in with your email and password.'}</p>

            <div className="mt-6 grid grid-cols-2 rounded-xl bg-cream-100 p-1 text-sm font-bold">
              {[['signup', 'Create account'], ['login', 'Log in']].map(([m, l]) => (
                <button key={m} onClick={() => setMode(m)} className={`rounded-lg py-2 transition ${mode === m ? 'bg-white text-forest-950 shadow-sm' : 'text-forest-700/70 hover:text-forest-900'}`}>{l}</button>
              ))}
            </div>

            <div className="mt-5 space-y-4">
              {signup && (
                <div>
                  <label className={label}>Your name</label>
                  <input value={name} onChange={e => setName(e.target.value)} onKeyDown={onEnter} autoFocus placeholder="Full name" autoComplete="name" className={field} />
                </div>
              )}
              <div>
                <label className={label}>Email</label>
                <input value={email} onChange={e => setEmail(e.target.value)} onKeyDown={onEnter} autoFocus={!signup} type="email" inputMode="email" placeholder="you@example.com" autoComplete="email" className={field} />
              </div>
              <div>
                <label className={label}>Password</label>
                <div className="relative">
                  <input value={password} onChange={e => setPassword(e.target.value)} onKeyDown={onEnter} type={show ? 'text' : 'password'} placeholder={signup ? 'At least 6 characters' : 'Your password'} autoComplete={signup ? 'new-password' : 'current-password'} className={field + ' pr-12'} />
                  <button type="button" onClick={() => setShow(v => !v)} className="absolute inset-y-0 right-0 px-3.5 text-forest-700/60 hover:text-forest-900" aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
                </div>
              </div>
              <button onClick={submit} disabled={loading} className="eb-btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed py-3.5 justify-center">
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>{signup ? 'Create account' : 'Log in'} <ArrowRight className="w-4 h-4" /></>}
              </button>
            </div>

            <p className="mt-5 text-sm text-forest-700/70">
              {signup ? 'Already have an account? ' : 'New to EduBridge? '}
              <button onClick={() => setMode(signup ? 'login' : 'signup')} className="font-bold text-gold-700 hover:text-gold-800">{signup ? 'Log in' : 'Create an account'}</button>
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-forest-700 animate-spin" />
      </div>
    }>
      <LoginPageInner />
    </Suspense>
  )
}