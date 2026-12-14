'use client'

import Link from 'next/link'
import { useState } from 'react'
import { toast } from 'sonner'
import { GraduationCap, ArrowLeft, Users, Flame, TrendingUp, Target, MousePointer2, Trophy, Sparkles, CheckCircle2, Building2, Phone, Mail, ArrowRight, Crown } from 'lucide-react'

const STATS = [
  { label: 'Official questions',  value: '2,230', icon: Target },
  { label: 'Full past papers',    value: '14',    icon: Flame },
  { label: 'Exams live',          value: '3',     sub: 'NEET · JEE · SSC', icon: Trophy },
  { label: 'Years of NEET',       value: '10',    icon: TrendingUp },
  { label: 'Lead profile fields', value: '7',     sub: 'score, weak areas…', icon: MousePointer2, highlight: true },
  { label: 'Upfront cost',        value: '₹0',    sub: 'on pay-per-enrollment', icon: Users, highlight: true },
]

const VALUE_CARDS = [
  { title: 'Pre-Qualified Leads',    body: 'Every lead has taken minimum 3 mock tests. You know their score, weak areas, and intent before you call them.' },
  { title: 'Real Performance Data',  body: 'Name, phone, exam, current score, target score, weak areas, number of tests taken. Full profile per lead.' },
  { title: 'Perfect Timing',         body: 'We show your course recommendation at the exact moment a student sees they are below cutoff. Highest intent moment.' },
  { title: 'Full Transparency',      body: 'Live dashboard showing your conversion funnel. See exactly which students clicked your link and when.' },
]

const LEADS = [
  { name: 'Student A', state: 'Delhi',    exam: 'NEET', score: 512, target: 620, tests: 7, weak: ['Genetics', 'Thermodynamics'],   intent: 92, clicks: 3 },
  { name: 'Student B', state: 'Srinagar', exam: 'NEET', score: 468, target: 600, tests: 5, weak: ['Organic Chemistry', 'Optics'],   intent: 88, clicks: 2 },
  { name: 'Student C', state: 'Mumbai',   exam: 'JEE',  score: 142, target: 200, tests: 9, weak: ['Calculus', 'Electrostatics'],    intent: 84, clicks: 4 },
  { name: 'Student D', state: 'Chennai',  exam: 'SSC',  score: 118, target: 160, tests: 4, weak: ['Reasoning', 'English'],          intent: 81, clicks: 1 },
  { name: 'Student E', state: 'Jammu',    exam: 'JEE',  score: 128, target: 190, tests: 6, weak: ['Mechanics'],                     intent: 77, clicks: 2 },
]

const FUNNEL = [
  { label: 'Registered',          value: 3247 },
  { label: 'Took 1+ Test',        value: 1893 },
  { label: 'Saw Recommendation',  value: 743 },
  { label: 'Clicked Course Link', value: 312 },
  { label: 'Enrolled',            value: 43 },
]

const TIERS = [
  { name: 'Pay Per Lead',       price: '₹200',  unit: 'per qualified lead',              note: 'Minimum 3 mock tests required',                features: ['Verified phone', 'Full weak-area profile', 'Real-time delivery'] },
  { name: 'Pay Per Click',      price: '₹50',   unit: 'per course-link click',           note: 'Pure intent attribution',                      features: ['Server-side click verification', 'Conversion funnel access', 'Real-time webhook'], best: false },
  { name: 'Pay Per Enrollment', price: '₹2,500',unit: 'per confirmed enrollment',        note: 'Risk-free CAC',                                features: ['Zero upfront', 'Postback API', 'Dedicated CSM', 'Co-branded landing page'], best: true },
]

const EXAMS = ['UPSC','NEET','JEE','JKPSC','JKSSB','SSC','Banking']

export default function DemoPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/85 border-b border-cream-300">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-forest-700 to-forest-950 flex items-center justify-center"><GraduationCap className="w-4 h-4 text-gold-300" /></div>
            <div>
              <p className="font-extrabold leading-none" style={{ color: '#1a1a1a' }}>EduBridge</p>
              <p className="text-[10px] tracking-widest text-gold-500 font-bold leading-none mt-0.5">PARTNERS DEMO</p>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/" className="text-sm font-semibold text-forest-700/80 hover:text-forest-900 flex items-center gap-1"><ArrowLeft className="w-4 h-4" /> Home</Link>
            <Link href="/coaching/login" className="eb-btn-primary py-2 px-4 text-sm">Login as Partner</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-8 pb-7 lg:pt-12 lg:pb-9">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <div className="eb-pill eb-pill-gold mx-auto mb-3"><Sparkles className="w-3.5 h-3.5" /> For coaching partners</div>
          <h1 className="font-black tracking-tight leading-tight" style={{ color: '#1a1a1a', fontSize: 'clamp(1.9rem, 3.8vw, 3rem)' }}>Exam-prep leads who are ready to enrol.</h1>
          <p className="mt-3 text-base lg:text-lg font-medium max-w-2xl mx-auto" style={{ color: '#1B4D35' }}>EduBridge runs real previous-year mock tests for exam aspirants. We hand you their <b>full profile</b> at the exact moment they realise they need coaching.</p>
        </div>
      </section>

      {/* Stats strip */}
      <section>
        <div className="container mx-auto px-4">
          <div className="rounded-3xl p-5 lg:p-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 lg:gap-6 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #1B4D35, #143A28 60%, #0E2A1D)' }}>
            <div className="absolute inset-0 opacity-25 pointer-events-none" style={{ backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.08 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")" }} />
            {STATS.map((s, i) => (
              <div key={i} className="relative">
                <div className={`w-9 h-9 rounded-xl mb-3 flex items-center justify-center ${s.highlight ? 'bg-gradient-to-br from-gold-300 to-gold-500 text-forest-900' : 'bg-white/10 text-gold-300'}`}><s.icon className="w-4 h-4" /></div>
                <p className="text-3xl lg:text-4xl font-black text-gold-400 leading-none">{s.value}</p>
                {s.sub && <p className="text-xs text-gold-300/70 font-semibold mt-0.5">{s.sub}</p>}
                <p className="text-xs text-cream-200 font-semibold mt-2 tracking-wide">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Value cards */}
      <section className="py-10 lg:py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-center font-black tracking-tight mb-6" style={{ color: '#1a1a1a', fontSize: 'clamp(1.5rem, 3vw, 2.25rem)' }}>Why coaching institutes choose EduBridge</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {VALUE_CARDS.map((v, i) => (
              <div key={i} className="eb-card p-6">
                <div className="relative z-10">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-300 to-gold-500 flex items-center justify-center mb-4"><CheckCircle2 className="w-5 h-5 text-forest-900" /></div>
                  <p className="font-extrabold text-lg" style={{ color: '#1a1a1a' }}>{v.title}</p>
                  <p className="text-sm leading-relaxed mt-2" style={{ color: '#1B4D35', opacity: 0.78 }}>{v.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dashboard preview */}
      <section className="pb-10 lg:pb-12">
        <div className="container mx-auto px-4">
          <div className="text-center mb-5">
            <div className="eb-pill eb-pill-forest mx-auto mb-3"><Building2 className="w-3.5 h-3.5" /> Dashboard preview · sample data</div>
            <h2 className="font-black tracking-tight" style={{ color: '#1a1a1a', fontSize: 'clamp(1.5rem, 3vw, 2.25rem)' }}>This is what you see, in real time.</h2>
          </div>
          <div className="rounded-2xl overflow-hidden border border-cream-300 bg-white shadow-card-soft">
            {/* window bar */}
            <div className="flex items-center gap-3 px-4 h-11 bg-gradient-to-r from-forest-800 to-forest-950">
              <span className="flex gap-1.5"><i className="w-3 h-3 rounded-full bg-rose-400" /><i className="w-3 h-3 rounded-full bg-amber-300" /><i className="w-3 h-3 rounded-full bg-emerald-400" /></span>
              <span className="text-xs font-bold text-cream-200/80 truncate">Partner dashboard · Your Institute</span>
              <span className="ml-auto text-[10px] font-black tracking-wider px-2 py-0.5 rounded-full bg-gold-400 text-forest-950">SAMPLE DATA</span>
            </div>

            <div className="p-4 sm:p-6 lg:p-7">
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3">
                {[{ l: 'Students', v: '3,247', d: '+12% this week' }, { l: 'High intent', v: '127', d: 'ready to call', h: true }, { l: 'Avg score', v: '94', d: 'target 108' }, { l: 'Course clicks', v: '312', d: 'last 30 days' }, { l: 'Conv. rate', v: '4.2%', d: 'click → enrol' }].map((k, i) => (
                  <div key={i} className={`rounded-xl px-4 py-3 border ${k.h ? 'border-gold-300 bg-gradient-to-br from-gold-50 to-gold-100' : 'border-cream-300 bg-cream-50/50'} ${i === 4 ? 'col-span-2 lg:col-span-1' : ''}`}>
                    <p className="text-[10px] tracking-widest font-bold text-forest-700/60 uppercase">{k.l}</p>
                    <p className="text-2xl font-black text-forest-950 mt-0.5 leading-tight">{k.v}</p>
                    <p className={`text-[11px] font-semibold ${k.h ? 'text-gold-700' : 'text-forest-700/50'}`}>{k.d}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-between gap-3">
                <p className="text-sm font-black text-forest-950">Qualified leads</p>
                <span className="text-[10px] font-bold tracking-wider text-forest-700/50 uppercase">Sample · not real students</span>
              </div>

              {/* desktop table */}
              <div className="hidden md:block mt-3 rounded-xl border border-cream-200 overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-cream-50">
                    <tr className="text-left text-[10px] tracking-widest text-forest-700/60 font-bold uppercase">
                      <th className="py-2.5 px-4">Student</th><th className="px-2">Exam</th><th className="px-2">Score / target</th><th className="px-2">Weak areas</th><th className="px-2 text-center">Tests</th><th className="px-4 w-44">Intent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-200">
                    {LEADS.map(l => (
                      <tr key={l.name} className="hover:bg-cream-50/60 transition">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <span className="w-9 h-9 rounded-full bg-gradient-to-br from-forest-600 to-forest-800 text-gold-200 text-xs font-black flex items-center justify-center">{l.name.split(' ').pop()}</span>
                            <span><b className="block text-forest-950">{l.name}</b><span className="text-xs text-forest-700/50">{l.state}</span></span>
                          </div>
                        </td>
                        <td className="px-2"><span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-forest-50 text-forest-800 border border-forest-200">{l.exam}</span></td>
                        <td className="px-2 font-bold text-forest-950">{l.score} <span className="text-forest-700/50 font-semibold">/ {l.target}</span></td>
                        <td className="px-2"><div className="flex flex-wrap gap-1">{l.weak.map(w => <span key={w} className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-100">{w}</span>)}</div></td>
                        <td className="px-2 text-center font-bold text-forest-800">{l.tests}</td>
                        <td className="px-4">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 rounded-full bg-cream-200 overflow-hidden"><div className={`h-full rounded-full ${l.intent >= 85 ? 'bg-gradient-to-r from-gold-400 to-rose-500' : 'bg-gradient-to-r from-gold-300 to-gold-500'}`} style={{ width: `${l.intent}%` }} /></div>
                            <span className="w-7 text-right text-xs font-black text-forest-950">{l.intent}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* mobile cards */}
              <div className="md:hidden mt-3 space-y-2">
                {LEADS.map(l => (
                  <div key={l.name} className="rounded-xl border border-cream-200 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-forest-950 text-sm">{l.name} <span className="text-xs font-semibold text-forest-700/50">· {l.state}</span></span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-forest-50 text-forest-800 border border-forest-200">{l.exam}</span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-3 text-xs text-forest-800">
                      <span><b>{l.score}</b>/{l.target}</span><span>{l.tests} tests</span>
                      <span className="ml-auto font-black">Intent {l.intent}</span>
                    </div>
                    <p className="mt-1 text-[11px] text-rose-700">{l.weak.join(', ')}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Conversion funnel */}
      <section className="pb-10 lg:pb-12">
        <div className="container mx-auto px-4">
          <div className="text-center mb-5">
            <div className="eb-pill eb-pill-gold mx-auto mb-3"><TrendingUp className="w-3.5 h-3.5" /> Example conversion funnel · illustrative</div>
            <h2 className="font-black tracking-tight" style={{ color: '#1a1a1a', fontSize: 'clamp(1.5rem, 3vw, 2.25rem)' }}>From registration to enrollment.</h2>
          </div>
          <div className="eb-card p-5 lg:p-7">
            <div className="relative z-10 space-y-3">
              {FUNNEL.map((f, i) => {
                const w = (f.value / FUNNEL[0].value) * 100
                const colors = ['#1B4D35','#235F42','#2F7A55','#D4AF37','#B8941F']
                return (
                  <div key={f.label}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="font-extrabold" style={{ color: '#1a1a1a' }}>{f.label}</span>
                      <span className="text-forest-700/70 font-bold">{f.value.toLocaleString('en-IN')} <span className="text-forest-700/50 font-semibold">({Math.round(w*10)/10}%)</span></span>
                    </div>
                    <div className="h-9 rounded-lg overflow-hidden" style={{ background: '#F1ECE2' }}>
                      <div className="h-full rounded-lg flex items-center pl-4 text-xs font-extrabold text-white transition-all" style={{ width: `${w}%`, background: `linear-gradient(90deg, ${colors[i]} 0%, ${colors[Math.min(colors.length-1, i+1)]} 100%)` }}>{i === FUNNEL.length - 1 ? '💰 ₹' + (f.value * 2500).toLocaleString('en-IN') + ' Revenue' : ''}</div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Partnership tiers */}
      <section className="pb-10 lg:pb-12">
        <div className="container mx-auto px-4">
          <div className="text-center mb-6">
            <h2 className="font-black tracking-tight" style={{ color: '#1a1a1a', fontSize: 'clamp(1.5rem, 3vw, 2.25rem)' }}>Three ways to partner.</h2>
            <p className="mt-3 text-forest-800/75 max-w-xl mx-auto">Pick the one that fits your CAC math. Switch any time.</p>
          </div>
          <div className="grid lg:grid-cols-3 gap-5 lg:gap-6">
            {TIERS.map((t) => (
              <div key={t.name} className={`relative eb-card p-5 sm:p-7 ${t.best ? 'border-2 border-gold-400 ring-2 ring-gold-200' : 'border-2 border-cream-300'}`}>
                {t.best && <span className="absolute -top-3 left-6 eb-pill" style={{ background: 'linear-gradient(135deg, #E2BD3F, #D4AF37)', color: '#143A28', border: 0 }}><Crown className="w-3 h-3" /> Most Popular</span>}
                <div className="relative z-10">
                  <p className="text-[10px] tracking-widest font-extrabold text-forest-700/60">{t.name.toUpperCase()}</p>
                  <p className="mt-2 text-4xl sm:text-5xl font-black tracking-tight" style={{ color: '#1a1a1a' }}>{t.price}</p>
                  <p className="text-xs font-bold text-forest-700/70 mt-1">{t.unit}</p>
                  <p className="mt-2 text-xs italic text-gold-700">{t.note}</p>
                  <ul className="mt-5 space-y-2">
                    {t.features.map(f => <li key={f} className="flex gap-2 items-start text-sm text-forest-800"><CheckCircle2 className="w-4 h-4 text-forest-600 flex-shrink-0 mt-0.5" />{f}</li>)}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Partnership form */}
      <PartnershipForm />

      <footer className="py-6 text-center text-xs text-forest-700/60 font-semibold">
        EduBridge India · Partner sales: <a className="text-gold-600 underline" href="mailto:partners@edubridge.in">partners@edubridge.in</a>
      </footer>
    </div>
  )
}

function PartnershipForm() {
  const [form, setForm] = useState({ instituteName: '', contactName: '', phone: '', email: '', exams: [], leadVolume: '' })
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  const toggleExam = (e) => setForm(f => ({ ...f, exams: f.exams.includes(e) ? f.exams.filter(x => x !== e) : [...f.exams, e] }))

  const submit = async () => {
    if (!form.instituteName || !form.contactName) return toast.error('Please enter institute and contact name')
    if (!/^\d{10}$/.test(form.phone)) return toast.error('Enter a valid 10-digit phone')
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return toast.error('Enter a valid email')
    if (!form.exams.length) return toast.error('Select at least one exam')
    setSubmitting(true)
    try {
      const res = await fetch('/api/partnerships/request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const data = await res.json()
      if (!data.ok) throw new Error(data.error || 'failed')
      setSent(true)
      toast.success('Request received')
    } catch { toast.error('Could not submit. Please try again.') }
    setSubmitting(false)
  }

  return (
    <section id="partner-form" className="pb-10 lg:pb-12">
      <div className="container mx-auto px-4 max-w-6xl grid lg:grid-cols-[0.8fr_1.2fr] gap-6 lg:gap-10 items-start">
        <div className="lg:sticky lg:top-24">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-gold-600">Get started</p>
          <h2 className="mt-2 font-black tracking-tight text-forest-950" style={{ fontSize: 'clamp(1.75rem, 3vw, 2.5rem)' }}>Partner with EduBridge</h2>
          <p className="mt-2 text-forest-800/75">Fill the form. It takes under a minute.</p>
          <ol className="mt-6 space-y-4">
            {[['Share your details', 'Institute, contact and the exams you teach.'], ['We call you', 'Our team reaches out within 24 hours to understand your needs.'], ['Go live', 'Pick a plan and start receiving qualified student leads.']].map(([t, b], i) => (
              <li key={t} className="flex gap-3.5">
                <span className="w-8 h-8 rounded-full bg-gradient-to-br from-forest-700 to-forest-950 text-gold-300 text-sm font-black flex items-center justify-center flex-shrink-0">{i + 1}</span>
                <span><b className="block text-forest-950">{t}</b><span className="text-sm text-forest-800/70">{b}</span></span>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm text-forest-800/70">Prefer email? <a className="font-bold text-gold-700 underline" href="mailto:partners@edubridge.in">partners@edubridge.in</a></p>
        </div>
        <div className="eb-card-dark p-5 sm:p-7 lg:p-9 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-gold-400/15 blur-3xl pointer-events-none" />
          <div className="relative z-10">
            <div className="eb-pill mb-3" style={{ background: 'rgba(212,175,55,0.18)', color: '#E2BD3F', border: '1px solid rgba(212,175,55,0.4)' }}><Building2 className="w-3.5 h-3.5" /> Partnership request</div>
            <h3 className="font-black tracking-tight text-white text-2xl sm:text-3xl">Tell us about your institute.</h3>
            <p className="text-cream-200 mt-2">Our partnership team will reach out within 24 hours.</p>

            {sent ? (
              <div className="mt-7 p-6 rounded-xl border border-gold-400/30 bg-gold-400/10 text-center">
                <CheckCircle2 className="w-10 h-10 text-gold-300 mx-auto" />
                <p className="text-xl font-extrabold text-white mt-3">Thank you.</p>
                <p className="text-cream-200 mt-1">Our team will contact you within 24 hours. A confirmation has been sent to your WhatsApp.</p>
              </div>
            ) : (
              <div className="mt-7 grid sm:grid-cols-2 gap-4">
                <Field label="Institute name" value={form.instituteName} onChange={v => setForm(f => ({ ...f, instituteName: v }))} placeholder="e.g. Bright Future Academy" />
                <Field label="Contact person" value={form.contactName} onChange={v => setForm(f => ({ ...f, contactName: v }))} placeholder="Your full name" />
                <Field label="Phone (10 digits)" value={form.phone} onChange={v => setForm(f => ({ ...f, phone: v.replace(/\D/g,'').slice(0,10) }))} placeholder="9876543210" icon={Phone} inputMode="numeric" />
                <Field label="Email" value={form.email} onChange={v => setForm(f => ({ ...f, email: v }))} placeholder="you@institute.com" icon={Mail} type="email" />
                <div className="sm:col-span-2">
                  <p className="text-[10px] tracking-widest font-bold text-gold-300 mb-2">EXAMS YOU COVER</p>
                  <div className="flex flex-wrap gap-2">
                    {EXAMS.map(e => {
                      const active = form.exams.includes(e)
                      return <button key={e} onClick={() => toggleExam(e)} className={`px-4 py-2 rounded-xl text-sm font-bold border-2 transition ${active ? 'bg-gradient-to-br from-gold-300 to-gold-500 border-gold-500 text-forest-900' : 'border-white/20 bg-white/5 text-cream-100 hover:border-gold-400'}`}>{e}{active && ' ✓'}</button>
                    })}
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-[10px] tracking-widest font-bold text-gold-300 mb-2">MONTHLY LEAD VOLUME NEEDED</p>
                  <div className="flex flex-wrap gap-2">
                    {['< 100','100 – 500','500 – 2,000','2,000+'].map(v => {
                      const active = form.leadVolume === v
                      return <button key={v} onClick={() => setForm(f => ({ ...f, leadVolume: v }))} className={`px-4 py-2 rounded-xl text-sm font-bold border-2 transition ${active ? 'bg-gradient-to-br from-gold-300 to-gold-500 border-gold-500 text-forest-900' : 'border-white/20 bg-white/5 text-cream-100 hover:border-gold-400'}`}>{v}</button>
                    })}
                  </div>
                </div>
                <button onClick={submit} disabled={submitting} className="eb-btn-gold sm:col-span-2 py-4 justify-center disabled:opacity-50">{submitting ? 'Submitting…' : 'Request partnership'}<ArrowRight className="w-4 h-4" /></button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

function Field({ label, value, onChange, placeholder, icon: Icon, inputMode, type = 'text' }) {
  return (
    <label className="block">
      <span className="text-[10px] tracking-widest font-bold text-gold-300">{label.toUpperCase()}</span>
      <div className="mt-1 flex items-center gap-2 h-12 rounded-xl border-2 border-white/15 bg-white/5 focus-within:border-gold-400 px-3 transition">
        {Icon && <Icon className="w-4 h-4 text-cream-200/60" />}
        <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} inputMode={inputMode} type={type} className="bg-transparent outline-none flex-1 text-sm font-semibold text-cream-50 placeholder:text-cream-200/40" />
      </div>
    </label>
  )
}
