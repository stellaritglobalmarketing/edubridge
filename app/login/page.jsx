'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { GraduationCap, ArrowLeft, ArrowRight, Smartphone, Loader2, Sparkles, RotateCw, ShieldCheck, CheckCircle2 } from 'lucide-react'
import { saveUser, getUser } from '@/lib/userStore'

function LoginPageInner() {
  const router = useRouter()
  const sp = useSearchParams()
  const prefillPhone = sp.get('phone') || ''
  const prefillExam = sp.get('exam') || ''
  const source = sp.get('source') || ''
  const [step, setStep] = useState(prefillPhone ? 'otp' : 'phone')
  const [phone, setPhone] = useState(prefillPhone)
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [resendIn, setResendIn] = useState(0)

  // Resend countdown
  useEffect(() => {
    if (step !== 'otp' || resendIn <= 0) return
    const t = setTimeout(() => setResendIn(s => s - 1), 1000)
    return () => clearTimeout(t)
  }, [step, resendIn])

  const sendOtp = async () => {
    if (!phone) return toast.error('Please enter your mobile number')
    if (!/^\d{10}$/.test(phone)) return toast.error(`Mobile number must be 10 digits (you entered ${phone.length})`)
    if (!/^[6-9]/.test(phone)) return toast.error('Enter a valid Indian mobile number (starts with 6, 7, 8 or 9)')
    setLoading(true)
    try {
      const r = await fetch('/api/auth/send-otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone, source }) })
      if (!r.ok) throw new Error()
      toast.success('OTP sent! Use any 6 digits (demo mode)')
      setStep('otp')
      setResendIn(30)
    } catch { toast.error('Could not send OTP. Please check your connection and try again.') }
    setLoading(false)
  }

  const verifyOtp = async () => {
    if (!otp) return toast.error('Please enter the OTP sent to your phone')
    if (!/^\d{6}$/.test(otp)) return toast.error(`OTP must be 6 digits (you entered ${otp.length})`)
    setLoading(true)
    try {
      const res = await fetch('/api/auth/verify-otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone, otp }) })
      const data = await res.json()
      if (!res.ok) { toast.error(data?.error === 'invalid OTP' ? 'Incorrect OTP. Please check and try again.' : (data?.error || 'Verification failed')); setLoading(false); return }
      const local = getUser()
      const localMatch = local && local.phone === phone ? local : null
      // Restore saved profile from server (localStorage is cleared on logout)
      const existing = { ...(data.profile || {}), ...(localMatch || {}) }
      const isExisting = !!existing.examType
      saveUser({ ...(existing || {}), uid: data.uid || `mock-${phone}`, phone, role: 'student', lastActive: Date.now(), ...(prefillExam && !isExisting ? { examType: prefillExam } : {}), ...(source ? { source } : {}) })
      toast.success('Verified!')
      router.push(isExisting ? '/dashboard' : '/onboarding')
    } catch { toast.error('Verification failed. Please try again or request a fresh OTP.') }
    setLoading(false)
  }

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
          <p className="mt-4 text-cream-200/80 text-lg max-w-md">Full mock tests from actual NEET, JEE Main and SSC CGL papers.</p>
          <ul className="mt-8 space-y-3.5">
            {['2,230 official previous-year questions', 'Exam-style timer, sections and marking', 'Score, rank estimate and weak-area report'].map(t => (
              <li key={t} className="flex items-center gap-3 text-cream-50 font-semibold">
                <span className="w-7 h-7 rounded-full bg-gold-400/20 border border-gold-400/40 flex items-center justify-center flex-shrink-0"><CheckCircle2 className="w-4 h-4 text-gold-300" /></span>{t}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-cream-200/50">Not affiliated with NTA, SSC or any government body.</p>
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
              {step === 'phone' ? <Smartphone className="w-6 h-6 text-forest-900" /> : <ShieldCheck className="w-6 h-6 text-forest-900" />}
            </div>
            <h1 className="mt-5 text-2xl sm:text-3xl font-black text-forest-950">{step === 'phone' ? 'Welcome! Log in' : 'Enter the OTP'}</h1>
            <p className="text-sm text-forest-700/70 mt-1.5">{step === 'phone' ? 'Use your mobile number. We will send a one-time password by SMS.' : <>We sent a 6-digit code to <b className="text-forest-900">+91 {phone}</b></>}</p>

            {/* step dots */}
            <div className="flex items-center gap-1.5 mt-5" aria-hidden>
              <span className="h-1.5 w-8 rounded-full bg-forest-700" />
              <span className={`h-1.5 w-8 rounded-full ${step === 'otp' ? 'bg-forest-700' : 'bg-cream-300'}`} />
            </div>

            <div id="recaptcha-container" />

            {step === 'phone' ? (
              <div className="mt-6 space-y-4">
                <label className="block text-xs font-bold uppercase tracking-wider text-forest-700/70">Mobile number</label>
                <div className="flex h-12 rounded-xl border-2 border-cream-300 bg-white focus-within:border-forest-600 transition overflow-hidden -mt-2">
                  <span className="flex items-center px-3.5 bg-cream-50 border-r border-cream-300 text-sm font-bold text-forest-800">🇮🇳 +91</span>
                  <input value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g,'').slice(0,10))} onKeyDown={e => e.key === 'Enter' && !loading && sendOtp()} placeholder="98765 43210" inputMode="numeric" autoFocus className="flex-1 min-w-0 px-4 text-base font-semibold text-forest-900 bg-transparent focus:outline-none" />
                </div>
                <button onClick={sendOtp} disabled={loading} className="eb-btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed py-3.5 justify-center">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Send OTP <ArrowRight className="w-4 h-4" /></>}
                </button>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                <input value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g,'').slice(0,6))} onKeyDown={e => e.key === 'Enter' && !loading && verifyOtp()} autoFocus placeholder="• • • • • •" inputMode="numeric" className="w-full text-center text-2xl sm:text-3xl tracking-[0.5em] h-14 sm:h-16 font-extrabold rounded-xl border-2 border-cream-300 bg-white text-forest-900 focus:outline-none focus:border-gold-400 transition" />
                <button onClick={verifyOtp} disabled={loading} className="eb-btn-primary w-full disabled:opacity-50 py-3.5 justify-center">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify & Continue'}
                </button>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <button onClick={() => { setStep('phone'); setOtp('') }} className="text-forest-700/70 hover:text-forest-900 font-semibold inline-flex items-center gap-1"><ArrowLeft className="w-3.5 h-3.5" />Change number</button>
                  <button onClick={sendOtp} disabled={resendIn > 0 || loading} className="text-gold-700 hover:text-gold-800 disabled:text-forest-700/40 font-semibold inline-flex items-center gap-1 disabled:cursor-not-allowed">
                    <RotateCw className="w-3.5 h-3.5" />{resendIn > 0 ? `Resend in ${resendIn}s` : 'Resend OTP'}
                  </button>
                </div>
              </div>
            )}

            <p className="mt-6 text-xs text-forest-700/50 flex items-center gap-1.5"><Sparkles className="w-3 h-3" />Demo mode: any 6-digit OTP works.</p>
            <p className="mt-2 text-xs text-forest-700/50">By continuing you agree to receive an SMS for login.</p>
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