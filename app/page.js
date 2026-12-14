'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { GraduationCap, MessageCircle, ArrowRight, CheckCircle2, ChevronRight, Clock, FileText, BarChart3, RotateCcw, PenLine, Smartphone, ShieldCheck, Lock } from 'lucide-react'
import { FaUserDoctor, FaAtom, FaLandmark, FaScaleBalanced, FaMountainSun, FaUsers, FaIndianRupeeSign } from 'react-icons/fa6'

// ----------------- Exams (only real, loaded papers are live) -----------------
const LIVE_EXAMS = [
  { code: 'NEET', name: 'Medical entrance', icon: FaUserDoctor, papers: 'NEET 2016–2025', qs: '1,880', meta: '180 Qs · 180 min · +4/−1', href: '/login?exam=neet' },
  { code: 'JEE Main', name: 'Engineering entrance', icon: FaAtom, papers: 'JEE Main 2025 · 2 shifts', qs: '150', meta: '75 Qs · 180 min · +4/−1', href: '/login?exam=jee' },
  { code: 'SSC CGL', name: 'Tier 1', icon: FaLandmark, papers: 'SSC CGL 2024 · 2 shifts', qs: '200', meta: '100 Qs · 60 min · +2/−0.5', href: '/login?exam=ssc' },
]
const SOON_EXAMS = [
  { code: 'UPSC', icon: FaScaleBalanced }, { code: 'JKPSC', icon: FaMountainSun },
  { code: 'JKSSB', icon: FaUsers }, { code: 'Banking', icon: FaIndianRupeeSign },
]

const WHATSAPP_LINK = 'https://wa.me/14155238886?text=Hi%20EduBridge'

export default function LandingPage() {
  return (
    <div className="min-h-screen relative overflow-x-clip bg-white">
      <Nav />
      <Hero />
      <StatsBar />
      <ExamCards />
      <HowItWorks />
      <Features />
      <FinalCTA />
      <Footer />
    </div>
  )
}

// ============================ NAV ============================
function Nav() {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/85 border-b border-cream-300">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link href="/" className="flex items-center gap-2.5 group">
          <Logo />
          <div>
            <p className="font-extrabold text-lg tracking-tight leading-none text-forest-950">EduBridge</p>
            <p className="text-[10px] tracking-widest text-gold-500 font-semibold leading-none mt-0.5">INDIA</p>
          </div>
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-forest-700/80">
          <a href="#exams" className="hover:text-forest-900">Exams</a>
          <a href="#how" className="hover:text-forest-900">How it works</a>
          <a href="#features" className="hover:text-forest-900">Features</a>
          <Link href="/demo" className="hover:text-forest-900">For Partners</Link>
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <Link href="/login" className="text-sm font-semibold text-forest-800 hover:text-forest-950 px-3 py-2">Login</Link>
          <Link href="/login" className="eb-btn-primary text-sm py-2 px-4">Start Free</Link>
        </div>
      </div>
    </header>
  )
}

// ============================ HERO ============================
function Hero() {
  return (
    <section className="relative pt-8 pb-10 sm:pt-10 lg:pt-12 lg:pb-14">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[480px] h-[480px] rounded-full bg-forest-100/60 blur-3xl" />
        <div className="absolute top-1/3 -right-32 w-[420px] h-[420px] rounded-full bg-gold-100/70 blur-3xl" />
      </div>
      <div className="container mx-auto px-4 grid lg:grid-cols-2 gap-12 lg:gap-10 items-center relative">
        <div>
          <span className="inline-flex items-center gap-2 text-xs font-bold text-forest-800 bg-forest-50 border border-forest-200 rounded-full px-3 py-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-forest-600" /> Official previous-year questions only
          </span>
          <h1 className="mt-4 font-black tracking-tight leading-[1.05] text-forest-950" style={{ fontSize: 'clamp(2rem, 3.7vw, 3.25rem)' }}>
            Practise on the <span className="whitespace-nowrap bg-gradient-to-r from-gold-500 to-gold-700 bg-clip-text text-transparent">real paper</span>,<br /> not a guess.
          </h1>
          <p className="mt-4 text-base sm:text-lg leading-relaxed max-w-lg font-medium text-forest-800/80">
            Full-length mock tests built from actual NEET, JEE Main and SSC CGL papers. Exam-style timer, instant score, rank estimate and a weak-area report.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <Link href="/login" className="eb-btn-primary text-base px-6 py-3.5 justify-center">Start Free Mock Test <ArrowRight className="w-4 h-4" /></Link>
            <a href="#how" className="eb-btn-outline text-base px-6 py-3.5 justify-center">See How It Works <ChevronRight className="w-4 h-4" /></a>
          </div>
          <div className="mt-7 pt-6 border-t border-cream-200 grid grid-cols-3 gap-3 max-w-md">
            {[['2,230', 'Official questions'], ['14', 'Full papers'], ['Free', 'To start']].map(([v, l]) => (
              <div key={l}>
                <p className="text-2xl sm:text-3xl font-black text-forest-950 leading-none">{v}</p>
                <p className="mt-1 text-xs sm:text-sm font-semibold text-forest-700/70">{l}</p>
              </div>
            ))}
          </div>
        </div>
        <HeroMockup />
      </div>
    </section>
  )
}

function HeroMockup() {
  const [sec, setSec] = useState(8873) // 2:27:53
  useEffect(() => { const t = setInterval(() => setSec(s => (s > 0 ? s - 1 : 8873)), 1000); return () => clearInterval(t) }, [])
  const hh = Math.floor(sec / 3600), mm = Math.floor((sec % 3600) / 60), ss = sec % 60
  const opts = ['CH₂=CH–CH=CH₂', 'CH₂=CH–C≡CH', 'HC≡C–C≡CH', 'CH₃–CH=CH–CH₃']
  return (
    <div className="relative flex justify-center">
      <div className="absolute inset-x-6 inset-y-8 rounded-full bg-gradient-to-br from-forest-200/60 to-gold-200/70 blur-3xl" aria-hidden />
      <div className="absolute w-full max-w-[440px] h-[92%] top-[4%] rounded-2xl bg-gold-100 border border-gold-200 rotate-[6deg] translate-x-5" aria-hidden />
      <div className="absolute w-full max-w-[440px] h-[96%] top-[2%] rounded-2xl bg-forest-50 border border-forest-200 rotate-[3deg] translate-x-2.5" aria-hidden />
      <div className="relative w-full max-w-[440px] rounded-2xl overflow-hidden bg-white border border-cream-300" style={{ boxShadow: '0 24px 48px -12px rgba(20,58,40,0.25)' }}>
        <div className="px-4 py-3 flex items-center justify-between bg-gradient-to-r from-forest-700 via-forest-800 to-forest-950">
          <div>
            <p className="text-[10px] tracking-widest text-gold-300 font-bold">MOCK TEST · NEET</p>
            <p className="text-[11px] text-cream-200 font-semibold">Chemistry · Q 63 of 180</p>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gold-300/15 border border-gold-300/30 text-gold-300 font-extrabold text-sm tabular-nums">
            <Clock className="w-3.5 h-3.5" />{String(hh).padStart(2, '0')}:{String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}
          </div>
        </div>
        <div className="p-4 sm:p-5">
          <span className="inline-block text-[10px] font-bold text-gold-700 bg-gold-50 border border-gold-200 rounded-full px-2 py-0.5">Official · NEET 2018</span>
          <p className="mt-2.5 font-serif text-[15px] leading-snug text-forest-950">Which of the following molecules represents the order of hybridisation sp², sp², sp, sp from left to right atoms?</p>
          <div className="mt-3 space-y-2">
            {opts.map((o, i) => {
              const active = i === 1
              return (
                <div key={i} className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border-2 ${active ? 'border-forest-700 bg-forest-50' : 'border-cream-300 bg-white'}`}>
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-extrabold ${active ? 'bg-gradient-to-br from-forest-700 to-forest-950 text-gold-300' : 'bg-cream-100 text-forest-800 border border-cream-300'}`}>{String.fromCharCode(65 + i)}</span>
                  <span className="font-serif text-[13px] text-forest-950">{o}</span>
                  {active && <CheckCircle2 className="w-4 h-4 text-forest-700 ml-auto" />}
                </div>
              )
            })}
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span className="text-[11px] font-semibold text-forest-700/60">62 / 180 answered</span>
            <span className="h-8 px-4 rounded-lg bg-gradient-to-br from-gold-300 to-gold-500 text-forest-950 text-xs font-extrabold flex items-center">Next</span>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================ STATS BAR (real numbers) ============================
function StatsBar() {
  const stats = [
    { value: 2230, label: 'Official questions' },
    { value: 14, label: 'Full papers' },
    { value: 10, label: 'Years of NEET' },
    { value: 3, label: 'Exams live' },
  ]
  return (
    <section className="relative bg-gradient-to-br from-forest-700 via-forest-800 to-forest-950">
      <div className="container mx-auto px-4 py-7 lg:py-9 relative">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 lg:gap-12 text-center lg:text-left">
          {stats.map((s, i) => <StatItem key={i} {...s} />)}
        </div>
      </div>
    </section>
  )
}

function StatItem({ value, label }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(0)
  useEffect(() => {
    const node = ref.current; if (!node) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        const start = Date.now(); const dur = 1400
        const tick = () => {
          const t = Math.min(1, (Date.now() - start) / dur)
          setShown(Math.round(value * (1 - Math.pow(1 - t, 3))))
          if (t < 1) requestAnimationFrame(tick)
        }
        tick(); obs.disconnect()
      }
    }, { threshold: 0.3 })
    obs.observe(node)
    return () => obs.disconnect()
  }, [value])
  return (
    <div ref={ref}>
      <p className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-gold-400 tabular-nums">{shown.toLocaleString('en-IN')}</p>
      <p className="mt-1.5 text-cream-200 text-sm font-semibold">{label}</p>
    </div>
  )
}

// ============================ EXAMS ============================
function ExamCards() {
  return (
    <section id="exams" className="py-8 lg:py-10 relative">
      <div className="container mx-auto px-4">
        <SectionTitle eyebrow="Exams" title="Which exam are you preparing for?" sub="Each mock test is a real past paper, with the official answer key." />
        <div className="grid md:grid-cols-3 gap-4 md:gap-5">
          {LIVE_EXAMS.map(e => (
            <Link key={e.code} href={e.href} className="group eb-card overflow-hidden flex flex-col hover:-translate-y-1 hover:shadow-card-hover transition-all">
              <div className="relative bg-gradient-to-br from-forest-700 via-forest-800 to-forest-950 px-5 py-5 overflow-hidden">
                <div className="absolute -right-10 -top-10 w-36 h-36 rounded-full bg-gold-400/15 blur-2xl" aria-hidden />
                <div className="relative flex items-start justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-gold-200 via-gold-300 to-gold-500 flex items-center justify-center shadow-gold-glow">
                    <e.icon className="w-6 h-6 text-forest-900" />
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wide px-2 py-0.5 rounded-full bg-white/10 text-cream-100 border border-white/15">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> LIVE
                  </span>
                </div>
                <h3 className="relative mt-3 text-2xl font-black text-white">{e.code}</h3>
                <p className="relative text-xs text-cream-200/70">{e.name}</p>
              </div>
              <div className="relative z-10 p-5 flex-1 flex flex-col">
                <p className="text-sm text-forest-800"><b className="text-forest-950">{e.qs}</b> official questions</p>
                <p className="text-xs text-forest-700/70 font-semibold mt-1">{e.papers}</p>
                <p className="text-xs text-forest-700/70 font-semibold mt-0.5">{e.meta}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-forest-700 group-hover:text-gold-700 transition">
                  Take free mock test <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                </span>
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-4">
          {SOON_EXAMS.map(e => (
            <div key={e.code} className="rounded-2xl border-2 border-dashed border-cream-300 bg-cream-50/60 p-3 md:p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cream-200 flex items-center justify-center flex-shrink-0"><e.icon className="w-5 h-5 text-forest-700/50" /></div>
              <div>
                <p className="font-extrabold text-sm text-forest-900/80">{e.code}</p>
                <p className="flex items-center gap-1 text-[11px] text-forest-700/50 font-semibold"><Lock className="w-3 h-3" /> Coming soon</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================ HOW IT WORKS ============================
function HowItWorks() {
  const steps = [
    { n: '1', icon: GraduationCap, title: 'Pick your exam', body: 'Sign up free and choose NEET, JEE Main or SSC CGL.' },
    { n: '2', icon: FileText, title: 'Take a real paper', body: 'A full previous-year paper with the real timer, sections and marking.' },
    { n: '3', icon: BarChart3, title: 'See where you stand', body: 'Score, rank estimate, topic-wise report and every answer explained.' },
  ]
  return (
    <section id="how" className="py-8 lg:py-10 bg-cream-50/70 border-y border-cream-200">
      <div className="container mx-auto px-4">
        <SectionTitle eyebrow="How it works" title="Three steps to your real level" />
        <div className="relative grid md:grid-cols-3 gap-3 md:gap-4">
          <div className="hidden md:block absolute top-7 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-gold-300 via-forest-300 to-gold-300" aria-hidden />
          {steps.map(s => (
            <div key={s.n} className="relative flex md:flex-col md:items-center md:text-center items-start gap-3.5 rounded-2xl md:rounded-none bg-white md:bg-transparent border md:border-0 border-cream-300 p-4 md:p-0">
              <div className="relative w-14 h-14 rounded-2xl bg-gradient-to-br from-forest-700 to-forest-950 flex items-center justify-center flex-shrink-0 shadow-card-soft ring-4 ring-cream-50">
                <s.icon className="w-6 h-6 text-gold-300" />
                <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-gold-400 text-forest-950 text-xs font-black flex items-center justify-center ring-2 ring-white">{s.n}</span>
              </div>
              <div className="md:mt-3 md:max-w-[280px]">
                <h3 className="font-black text-base md:text-lg text-forest-950">{s.title}</h3>
                <p className="mt-0.5 text-sm leading-snug text-forest-800/75">{s.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================ FEATURES ============================
function Features() {
  const items = [
    { icon: ShieldCheck, title: 'Official questions', body: 'Every mock question comes from a real past paper. Answers match the official keys.' },
    { icon: Clock, title: 'Real exam screen', body: 'Timer, sections, mark-for-review and a question palette, like the actual exam.' },
    { icon: BarChart3, title: 'Rank + weak areas', body: 'An estimated rank band and a topic-wise heatmap after every test.' },
    { icon: RotateCcw, title: 'Revise your mistakes', body: 'Every question you got wrong is saved so you can solve it again.' },
    { icon: PenLine, title: 'Rough paper', body: 'A built-in scratch pad for calculations, right on the test screen.' },
    { icon: Smartphone, title: 'Made for mobile', body: 'Take a full test on your phone. Install it like an app.' },
  ]
  return (
    <section id="features" className="py-8 lg:py-10">
      <div className="container mx-auto px-4">
        <SectionTitle eyebrow="Features" title="Everything you need on test day" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-5">
          {items.map(f => (
            <div key={f.title} className="group rounded-2xl border border-cream-300 bg-white p-5 md:p-6 hover:border-gold-400 hover:shadow-card-soft transition">
              <div className="w-11 h-11 rounded-xl bg-gold-50 border border-gold-200 flex items-center justify-center group-hover:bg-gradient-to-br group-hover:from-gold-300 group-hover:to-gold-500 transition">
                <f.icon className="w-5 h-5 text-gold-700 group-hover:text-forest-950 transition" />
              </div>
              <h3 className="mt-4 font-black text-lg text-forest-950">{f.title}</h3>
              <p className="mt-1 text-sm text-forest-800/75 leading-relaxed">{f.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function SectionTitle({ eyebrow, title, sub }) {
  return (
    <div className="text-center mb-5 md:mb-7 max-w-2xl mx-auto">
      <p className="text-xs font-black uppercase tracking-[0.2em] text-gold-600">{eyebrow}</p>
      <h2 className="mt-1 font-black tracking-tight text-forest-950" style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)' }}>{title}</h2>
      {sub && <p className="mt-3 text-forest-800/75 text-base">{sub}</p>}
    </div>
  )
}

// ============================ FINAL CTA ============================
function FinalCTA() {
  return (
    <section className="relative pt-2 pb-8 lg:pb-10">
      <div className="container mx-auto px-4">
        <div className="rounded-3xl px-6 py-7 sm:px-10 sm:py-9 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #235F42 0%, #1B4D35 45%, #0E2A1D 100%)' }}>
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-gold-400/15 blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-5 text-center md:text-left">
            <div className="max-w-xl">
              <h2 className="font-black tracking-tight text-gold-400 text-2xl sm:text-3xl lg:text-4xl leading-tight">Find your real level today.</h2>
              <p className="mt-2 text-cream-100/90 text-sm sm:text-base">Take a full previous-year paper free. See your score, rank estimate and weak areas.</p>
            </div>
            <div className="flex flex-col items-center md:items-end gap-2 flex-shrink-0">
              <Link href="/login" className="eb-btn-gold text-base px-7 py-3.5 whitespace-nowrap">Take Free Mock Test <ArrowRight className="w-4 h-4" /></Link>
              <p className="text-xs text-cream-200/70">No credit card. Works on any phone.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ============================ FOOTER ============================
function Footer() {
  const cols = [
    { title: 'Exams', links: [['NEET', '/login'], ['JEE Main', '/login'], ['SSC CGL', '/login'], ['UPSC · coming soon', null]] },
    { title: 'Practice', links: [['Mock tests', '/login'], ['Previous year papers', '/login'], ['AI doubt solver', '/login'], ['Study plan', '/login']] },
    { title: 'Company', links: [['How it works', '#how'], ['For coaching partners', '/demo'], ['Partner login', '/coaching/login'], ['Contact us', 'mailto:contact@edubridge.in']] },
  ]
  return (
    <footer className="relative overflow-hidden" style={{ background: 'linear-gradient(180deg, #0E2A1D 0%, #0A2016 100%)' }}>
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[300px] rounded-full bg-gold-400/[0.06] blur-3xl pointer-events-none" />
      <div className="relative container mx-auto px-4 pt-10 lg:pt-12 pb-6">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-8">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-gold-300 to-gold-500 flex items-center justify-center shadow-gold-glow">
                <GraduationCap className="w-5 h-5 text-forest-950" />
              </div>
              <div>
                <p className="font-black text-lg text-cream-50 leading-none">EduBridge</p>
                <p className="text-[10px] tracking-[0.25em] text-gold-400 font-bold leading-none mt-1">INDIA</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-cream-200/70 leading-relaxed max-w-xs">Real previous-year papers, exam-style mock tests and an honest rank prediction. Built for Indian aspirants.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-sm font-bold hover:bg-emerald-500/25 transition">
                <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
              </a>
              <a href="mailto:contact@edubridge.in" className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-white/5 border border-white/10 text-cream-100 text-sm font-bold hover:bg-white/10 transition">
                contact@edubridge.in
              </a>
            </div>
          </div>

          {/* Link columns */}
          {cols.map(c => (
            <div key={c.title} className="lg:col-span-2">
              <p className="text-xs font-black uppercase tracking-widest text-gold-400">{c.title}</p>
              <ul className="mt-4 space-y-2.5">
                {c.links.map(([label, href]) => (
                  <li key={label}>
                    {href
                      ? <a href={href} className="text-sm text-cream-200/80 hover:text-gold-300 transition">{label}</a>
                      : <span className="text-sm text-cream-200/40">{label}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* CTA */}
          <div className="col-span-2 lg:col-span-2">
            <p className="text-xs font-black uppercase tracking-widest text-gold-400">Start free</p>
            <p className="mt-4 text-sm text-cream-200/80">Find your real rank in one mock test.</p>
            <Link href="/login" className="mt-4 inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-gradient-to-br from-gold-300 to-gold-500 text-forest-950 text-sm font-extrabold shadow-gold-glow hover:brightness-105 transition">
              Take a mock test <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-3 text-[11px] sm:text-xs text-cream-200/50 text-center md:text-left">
          <p>© {new Date().getFullYear()} EduBridge India. All rights reserved.</p>
          <p>Not affiliated with NTA, UPSC, SSC or any government body.</p>
        </div>
      </div>
    </footer>
  )
}

function Logo() {
  return (
    <div className="w-10 h-10 relative rounded-xl bg-gradient-to-br from-forest-700 via-forest-800 to-forest-950 flex items-center justify-center shadow-card-soft">
      <GraduationCap className="w-5 h-5 text-gold-300" />
    </div>
  )
}
