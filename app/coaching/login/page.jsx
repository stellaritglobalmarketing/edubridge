'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { Building2, ArrowLeft, Loader2, Shield } from 'lucide-react'

export default function CoachingLogin() {
  const router = useRouter()
  const [email, setEmail] = useState('partner@unacademy.com')
  const [secret, setSecret] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!email.trim()) return toast.error('Please enter your partner email')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return toast.error('Please enter a valid email address')
    if (!secret.trim()) return toast.error('Please enter your partner secret key')
    setLoading(true)
    try {
      const res = await fetch('/api/coaching/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, secret }) })
      const data = await res.json()
      if (!data.ok) throw new Error(data.error || 'Login failed')
      sessionStorage.setItem('coaching_partner', JSON.stringify({ name: data.partner?.name || 'Unacademy', email, examType: data.partner?.examType || 'upsc', token: data.token }))
      toast.success('Welcome, partner!')
      router.push('/coaching/dashboard')
    } catch (err) { toast.error(err.message || 'Login failed') }
    setLoading(false)
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="eb-blob bg-forest-200/50 w-[500px] h-[500px] -top-32 -left-32" />
      <div className="eb-blob bg-gold-300/40 w-[400px] h-[400px] -bottom-32 -right-32" />

      <header className="relative z-10 border-b border-cream-300 backdrop-blur-xl bg-cream-100/70">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-forest-700 to-forest-950 flex items-center justify-center shadow-card-soft"><Building2 className="w-4 h-4 text-gold-300" /></div>
            <span className="font-extrabold tracking-tight text-forest-900">EduBridge · Partners</span>
          </Link>
          <Link href="/" className="text-sm text-forest-700/70 flex items-center gap-1 hover:text-forest-900 font-semibold"><ArrowLeft className="w-4 h-4" /> Back</Link>
        </div>
      </header>

      <div className="relative z-10 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md eb-card p-5 sm:p-8">
          <div className="relative z-10">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gold-300 to-gold-500 flex items-center justify-center shadow-gold-glow"><Shield className="w-7 h-7 text-forest-900" /></div>
            </div>
            <div className="eb-pill eb-pill-gold mx-auto mb-3" style={{ width: 'fit-content' }}>Coaching Partner Portal</div>
            <h1 className="text-3xl font-black text-center text-forest-950">Lead intelligence for coaching institutes</h1>
            <p className="text-sm text-forest-700/70 text-center mt-2">High-intent student leads, scored and segmented in real time.</p>

            <form onSubmit={submit} className="mt-7 space-y-3">
              <label className="block">
                <span className="text-xs font-bold text-forest-700 uppercase tracking-widest">Partner email</span>
                <input value={email} onChange={e => setEmail(e.target.value)} className="mt-1 w-full h-12 px-4 rounded-xl border-2 border-cream-300 bg-white/80 text-sm font-semibold text-forest-900 focus:outline-none focus:border-forest-600" placeholder="partner@unacademy.com" />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-forest-700 uppercase tracking-widest">Partner key</span>
                <input value={secret} onChange={e => setSecret(e.target.value)} className="mt-1 w-full h-12 px-4 rounded-xl border-2 border-cream-300 bg-white/80 text-sm font-semibold text-forest-900 focus:outline-none focus:border-forest-600" placeholder="Leave blank for demo" />
              </label>
              <button type="submit" disabled={loading} className="eb-btn-primary w-full disabled:opacity-50 py-3.5">{loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Access dashboard'}</button>
            </form>
            <p className="mt-6 text-xs text-forest-700/50 text-center">Demo mode: any email + blank/any key works. Real keys swap in via env (PARTNER_SECRET).</p>
          </div>
        </div>
      </div>
    </div>
  )
}
