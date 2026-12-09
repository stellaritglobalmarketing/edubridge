'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { GraduationCap, ArrowLeft, Smartphone, Loader2, Sparkles, RotateCw } from 'lucide-react'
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
    <div className="min-h-screen relative overflow-hidden">
      <div className="eb-blob bg-forest-200/40 w-[500px] h-[500px] -top-32 -left-32" />
      <div className="eb-blob bg-gold-200/40 w-[400px] h-[400px] -bottom-32 -right-32" />

      <header className="relative z-10 border-b border-cream-300 backdrop-blur-xl bg-cream-100/70">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-forest-700 to-forest-950 flex items-center justify-center"><GraduationCap className="w-4 h-4 text-gold-300" /></div>
            <span className="font-extrabold tracking-tight text-forest-900">EduBridge India</span>
          </Link>
          <Link href="/" className="text-sm text-forest-700/70 flex items-center gap-1 hover:text-forest-900 font-semibold"><ArrowLeft className="w-4 h-4" /> Back</Link>
        </div>
      </header>

      <div className="relative z-10 flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-md eb-card p-5 sm:p-8">
          <div className="relative z-10">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gold-200 to-gold-400 flex items-center justify-center shadow-gold-glow">
                <Smartphone className="w-7 h-7 text-forest-900" />
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-center text-forest-950">{step === 'phone' ? 'Login with phone' : 'Enter OTP'}</h1>
            <p className="text-sm text-forest-700/70 text-center mt-2">{step === 'phone' ? 'We will send a one-time password via SMS.' : `Sent to +91 ${phone}`}</p>

            <div id="recaptcha-container" />

            {step === 'phone' ? (
              <div className="mt-8 space-y-4">
                <div className="flex gap-2">
                  <div className="flex items-center px-3 rounded-xl border-2 border-cream-300 bg-cream-50 text-sm font-bold text-forest-800">+91</div>
                  <input value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g,'').slice(0,10))} onKeyDown={e => e.key === 'Enter' && !loading && sendOtp()} placeholder="98765 43210" inputMode="numeric" className="flex-1 min-w-0 w-full h-12 px-4 rounded-xl border-2 border-cream-300 bg-white/80 text-base font-semibold text-forest-900 focus:outline-none focus:border-forest-600 transition" />
                </div>
                <button onClick={sendOtp} disabled={loading} className="eb-btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed py-3.5">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send OTP'}
                </button>
              </div>
            ) : (
              <div className="mt-8 space-y-4">
                <input value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g,'').slice(0,6))} onKeyDown={e => e.key === 'Enter' && !loading && verifyOtp()} autoFocus placeholder="• • • • • •" inputMode="numeric" className="w-full text-center text-3xl tracking-[0.5em] h-16 font-extrabold rounded-xl border-2 border-cream-300 bg-white/80 text-forest-900 focus:outline-none focus:border-gold-400 transition" />
                <button onClick={verifyOtp} disabled={loading} className="eb-btn-primary w-full disabled:opacity-50 py-3.5">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify & Continue'}
                </button>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <button onClick={() => { setStep('phone'); setOtp('') }} className="text-forest-700/70 hover:text-forest-900 font-semibold inline-flex items-center gap-1"><ArrowLeft className="w-3.5 h-3.5" />Change number</button>
                  <button onClick={sendOtp} disabled={resendIn > 0 || loading} className="text-gold-700 hover:text-gold-800 disabled:text-forest-700/40 font-semibold inline-flex items-center gap-1 disabled:cursor-not-allowed">
                    <RotateCw className="w-3.5 h-3.5" />{resendIn > 0 ? `Resend in ${resendIn}s` : 'Resend OTP'}
                  </button>
                </div>
                <p className="text-xs text-forest-700/60 text-center">Did not receive OTP? Check if number is correct or try resending.</p>
              </div>
            )}

            <p className="mt-7 text-xs text-forest-700/50 text-center"><Sparkles className="w-3 h-3 inline mr-1" />Demo mode: any 6-digit OTP works.</p>
          </div>
        </div>
      </div>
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