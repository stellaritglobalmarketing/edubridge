'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { GraduationCap, MessageCircle, Trophy, BookOpen, Sparkles, ArrowRight, CheckCircle2, Brain, Award, Library, Users, Compass, BarChart3, ChevronRight, Quote, Flame, Radio, Clock } from 'lucide-react'

// ----------------- Exam catalog for cards section -----------------
const EXAMS = [
  { code: 'UPSC',    name: 'Civil Services',  icon: Award,    students: '12,847', gain: '+28 marks',      href: '/login?exam=upsc' },
  { code: 'NEET',    name: 'Medical',         icon: Library,  students: '8,432',  gain: '+34 marks',      href: '/login?exam=neet' },
  { code: 'JEE',     name: 'Engineering',     icon: Compass,  students: '4,219',  gain: '+19 percentile', href: '/login?exam=jee' },
  { code: 'JKPSC',   name: 'KAS / CCE',       icon: Trophy,   students: '3,847',  gain: '+22 marks',      href: '/login?exam=jkpsc' },
  { code: 'JKSSB',   name: 'State Services',  icon: Users,    students: '2,134',  gain: '+16 marks',      href: '/login?exam=jkssb' },
  { code: 'SSC',     name: 'CGL / CHSL',      icon: Brain,    students: '5,678',  gain: '+19 marks',      href: '/login?exam=ssc' },
  { code: 'Banking', name: 'IBPS / SBI',      icon: BarChart3,students: '4,321',  gain: '+21 marks',      href: '/login?exam=banking' },
]

const WHATSAPP_LINK = 'https://wa.me/14155238886?text=Hi%20EduBridge'

const TICKER = [
  'Aarav from Delhi scored 156 in UPSC mock just now.',
  'Saima from Srinagar unlocked her Blind Spot Report.',
  'Student from Patna joined Unacademy UPSC batch after scoring 89/200 on EduBridge.',
  'Rohan from Mumbai improved by 31 marks in 4 weeks.',
  'Priya from Chennai predicted rank: 1,420.',
  'Faisal from Jammu completed his full-length NEET mock — 642/720.',
  'Nidhi from Lucknow cleared the Mid-Test Motivator pace check.',
  'Vikram from Bengaluru took the Topper Gap Analysis.',
  'Anjali from Indore scored 124 in JEE Main mock.',
  'Karan from Pune started his 90-day study plan.',
  'Student from Hyderabad joined Unacademy NEET batch after 5 mocks.',
  'Meera from Kolkata answered Question of the Day correctly.',
  'Tariq from Bhopal scored 91/100 in JKPSC mock.',
  'Pooja from Surat clicked through to Unacademy SSC course.',
  'Imran from Ahmedabad enrolled in IBPS PO Cracker batch.',
]

export default function LandingPage() {
  return (
    <div className="min-h-screen relative overflow-x-hidden bg-cream-100 eb-dotgrid">
      <Nav />
      <Hero />
      <StatsBar />
      <HowItWorks />
      <ExamCards />
      <CeilingFearSection />
      <Testimonials />
      <FinalCTA />
      <SocialTicker />
      <Footer />
    </div>
  )
}

// ============================ NAV ============================
function Nav() {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-cream-100/75 border-b border-cream-300">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link href="/" className="flex items-center gap-2.5 group">
          <Logo />
          <div>
            <p className="font-extrabold text-lg tracking-tight leading-none" style={{ color: '#1a1a1a' }}>EduBridge</p>
            <p className="text-[10px] tracking-widest text-gold-500 font-semibold leading-none mt-0.5">INDIA</p>
          </div>
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-forest-700/80">
          <a href="#exams" className="hover:text-forest-900">Exams</a>
          <a href="#how" className="hover:text-forest-900">How it works</a>
          <a href="#ceiling" className="hover:text-forest-900">Why coaching matters</a>
          <Link href="/demo" className="hover:text-forest-900">For Partners</Link>
        </nav>
        <div className="flex items-center gap-2">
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
    <section className="relative pt-12 pb-20 lg:pt-20 lg:pb-28">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[480px] h-[480px] rounded-full bg-forest-200/40 blur-3xl" />
        <div className="absolute top-1/3 -right-32 w-[420px] h-[420px] rounded-full bg-gold-200/40 blur-3xl" />
      </div>
      <div className="container mx-auto px-4 grid lg:grid-cols-[1.1fr_1fr] gap-12 lg:gap-16 items-center relative">
        <div>
          <h1 className="font-black tracking-tight leading-[1.02]" style={{ color: '#1a1a1a', fontSize: 'clamp(2.75rem, 6.4vw, 4.5rem)' }}>
            India’s Smartest <br className="hidden lg:block" />
            <span className="relative inline-block">
              <span className="relative z-10">Exam Prep Platform.</span>
                          </span>
          </h1>
          <p className="mt-6 text-lg lg:text-xl leading-relaxed max-w-xl font-semibold" style={{ color: '#1B4D35' }}>
            AI-generated mock tests. Real rank prediction. The coaching push you need.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/login" className="eb-btn-primary text-base px-7 py-4 relative overflow-hidden">
              Start Free Mock Test <ArrowRight className="w-4 h-4" />
                          </Link>
            <a href="#how" className="eb-btn-outline text-base px-7 py-4">See How It Works <ChevronRight className="w-4 h-4" /></a>
          </div>
          <div className="mt-10 flex items-center gap-4 text-xs text-forest-700/60 font-semibold">
            <div className="flex -space-x-2">
              {['from-forest-600 to-forest-800','from-gold-300 to-gold-500','from-emerald-500 to-emerald-700','from-rose-400 to-rose-600'].map((c, i) => (
                <div key={i} className={`w-7 h-7 rounded-full bg-gradient-to-br ${c} ring-2 ring-cream-100`} />
              ))}
            </div>
            <span>Trusted by <b className="text-forest-900">4.1 Lakh+</b> exam aspirants across India</span>
          </div>
        </div>
        <HeroMockup />
      </div>
    </section>
  )
}

function HeroMockup() {
  // Floating live mock test mini-UI (no screenshot — real rendered card)
  // Timer ticks down from 1:23:47 to give a "real test in progress" feel
  const [sec, setSec] = useState(5027) // 1:23:47
  useEffect(() => { const t = setInterval(() => setSec(s => s > 0 ? s - 1 : 5027), 1000); return () => clearInterval(t) }, [])
  const hh = Math.floor(sec / 3600), mm = Math.floor((sec % 3600) / 60), ss = sec % 60
  return (
    <div className="relative flex justify-center">

      {/* Floating MOCK TEST mini UI */}
      <div className="w-full max-w-[380px]" style={{ boxShadow: '0 12px 32px rgba(20,58,40,0.15)', borderRadius: 16 }}>
        <div className="rounded-2xl overflow-hidden bg-white/90 backdrop-blur-md border border-cream-300">
          {/* mock topbar */}
          <div className="px-4 py-3 flex items-center justify-between bg-gradient-to-br from-forest-800 to-forest-950">
            <div>
              <p className="text-[9px] tracking-widest text-gold-300 font-bold">MOCK TEST · UPSC</p>
              <p className="text-[11px] text-cream-200 font-semibold">Q 23 of 100 · Polity</p>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gold-300/15 border border-gold-300/30 text-gold-300 font-extrabold text-sm">
              <Clock className="w-3.5 h-3.5" />{String(hh).padStart(2,'0')}:{String(mm).padStart(2,'0')}:{String(ss).padStart(2,'0')}
            </div>
          </div>
          {/* mock question */}
          <div className="p-4">
            <p className="text-sm font-extrabold leading-snug" style={{ color: '#1a1a1a' }}>Which of the following is NOT a Fundamental Right under Article 19 of the Indian Constitution?</p>
            <div className="mt-3 space-y-2">
              {[
                { l: 'Freedom of Speech',     active: false },
                { l: 'Right to Property',     active: true  },
                { l: 'Freedom of Assembly',   active: false },
                { l: 'Freedom of Movement',   active: false },
              ].map((o, i) => (
                <div key={i} className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border ${o.active ? 'border-forest-700 bg-gradient-to-br from-forest-50 to-cream-100' : 'border-cream-300 bg-white/80'}`}>
                  <span className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-extrabold ${o.active ? 'bg-gradient-to-br from-forest-700 to-forest-950 text-gold-300' : 'bg-cream-200 text-forest-800'}`}>{String.fromCharCode(65 + i)}</span>
                  <span className="text-[12px] font-semibold" style={{ color: '#1a1a1a' }}>{o.l}</span>
                  {o.active && <CheckCircle2 className="w-3.5 h-3.5 text-forest-700 ml-auto" />}
                </div>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-lg p-2 bg-cream-100 border border-cream-300">
                <p className="text-[8px] tracking-widest font-bold text-forest-700/60">CONFIDENCE</p>
                <p className="text-xs font-extrabold text-forest-900 mt-0.5">Sure</p>
              </div>
              <div className="rounded-lg p-2 bg-gradient-to-br from-gold-100 to-gold-200 border border-gold-300">
                <p className="text-[8px] tracking-widest font-bold text-gold-700">PREDICTED RANK</p>
                <p className="text-xs font-extrabold text-forest-900 mt-0.5">5,200 – 8,400</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ============================ STATS BAR ============================
function StatsBar() {
  const stats = [
    { value: 4.1, suffix: ' Lakh+', label: 'Students' },
    { value: 8,   suffix: '',        label: 'Exams Covered' },
    { value: 50,  suffix: ',000+',  label: 'Questions' },
    { value: 94,  suffix: '%',       label: 'Say Results Improved' },
  ]
  return (
    <section className="relative bg-gradient-to-br from-forest-700 via-forest-800 to-forest-950">
      <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.08 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")" }} />
      <div className="container mx-auto px-4 py-12 lg:py-16 relative">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 lg:gap-12">
          {stats.map((s, i) => <StatItem key={i} {...s} />)}
        </div>
      </div>
    </section>
  )
}

function StatItem({ value, suffix, label }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(0)
  useEffect(() => {
    const node = ref.current; if (!node) return
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        const start = Date.now(); const dur = 1400
        const tick = () => {
          const t = Math.min(1, (Date.now() - start) / dur)
          const eased = 1 - Math.pow(1 - t, 3)
          setShown(Number((value * eased).toFixed(value < 10 ? 1 : 0)))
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
      <p className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-gold-400 whitespace-nowrap">{shown}<span className="text-gold-300">{suffix}</span></p>
      <p className="mt-2 text-cream-200 text-sm font-semibold tracking-wide">{label}</p>
    </div>
  )
}

// ============================ HOW IT WORKS ============================
function HowItWorks() {
  const steps = [
    { n: '01', icon: MessageCircle, title: 'Message Our WhatsApp Bot', body: '2-minute onboarding. Tell us your exam, target year, and budget.' },
    { n: '02', icon: Brain,         title: 'Take Your First AI Mock Test', body: 'Live-generated by Gemini. NTA-style interface. Section-wise feedback.' },
    { n: '03', icon: Trophy,        title: 'Get Your Expected Rank',     body: 'Detailed weak-area heatmap, predicted rank, and personalised study plan.' },
  ]
  return (
    <section id="how" className="py-20 lg:py-24 relative">
      <div className="container mx-auto px-4">
        <div className="text-center mb-14 max-w-2xl mx-auto">
          <h2 className="font-black tracking-tight" style={{ color: '#1a1a1a', fontSize: 'clamp(2.25rem, 4vw, 3rem)' }}>How EduBridge works</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5 relative">
          {steps.map((s, i) => (
            <div key={s.n} className="relative">
              <div className="eb-card p-4 md:p-7 lg:p-8 h-full">
                <div className="relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="text-3xl md:text-5xl font-bold text-gold-500 leading-none">{s.n}</span>
                    <div className="w-9 h-9 md:w-12 md:h-12 rounded-lg bg-forest-800 flex items-center justify-center">
                      <s.icon className="w-5 h-5 text-gold-300" />
                    </div>
                  </div>
                  <h3 className="mt-3 md:mt-5 font-bold text-base md:text-xl" style={{ color: '#1a1a1a' }}>{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: '#1B4D35', opacity: 0.78 }}>{s.body}</p>
                </div>
              </div>
              {i < steps.length - 1 && (
                <div className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 items-center justify-center w-6 h-6 rounded-full bg-cream-100 border border-gold-300">
                  <ChevronRight className="w-4 h-4 text-gold-500" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================ EXAM CARDS ============================
function ExamCards() {
  return (
    <section id="exams" className="py-20 lg:py-24 relative">
      <div className="container mx-auto px-4">
        <div className="text-center mb-14 max-w-2xl mx-auto">
          <h2 className="font-black tracking-tight" style={{ color: '#1a1a1a', fontSize: 'clamp(2.25rem, 4vw, 3rem)' }}>Which Exam Are You Preparing For?</h2>
          <p className="mt-3 text-forest-800/75 text-base">Click any card to take a free, full-length mock test — generated live by Gemini.</p>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-5">
          {EXAMS.map((e, i) => (
            <Link key={e.code} href={e.href} style={{ animationDelay: `${i * 80}ms` }} className="eb-fade-up eb-card p-4 md:p-6 group transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover hover:border-gold-400 border-2 border-cream-300/80">
              <div className="relative z-10">
                <div className="flex items-start justify-between">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-forest-700 to-forest-900 group-hover:from-gold-300 group-hover:to-gold-500 transition flex items-center justify-center">
                    <e.icon className="w-5 h-5 text-gold-300 group-hover:text-forest-900 transition" />
                  </div>
                  <span className="text-[10px] tracking-widest font-bold text-gold-600 bg-gold-50 border border-gold-200 rounded-full px-2 py-1">{e.gain}</span>
                </div>
                <h3 className="mt-4 text-xl md:text-3xl font-bold tracking-tight" style={{ color: '#1a1a1a' }}>{e.code}</h3>
                <p className="text-sm font-semibold mt-0.5" style={{ color: '#1B4D35', opacity: 0.7 }}>{e.name}</p>
                <p className="mt-4 text-sm text-forest-800/80">Students preparing: <b className="text-forest-950">{e.students}</b></p>
                <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-forest-700 group-hover:text-gold-700 transition">
                  Take Free Mock Test <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================ CONVERSION FEAR (CEILING) ============================
function CeilingFearSection() {
  return (
    <section id="ceiling" className="py-20 lg:py-24 relative">
      <div className="container mx-auto px-4">
        <div className="eb-card p-5 sm:p-8 lg:p-12 relative overflow-hidden">
          <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-gold-200/40 blur-3xl pointer-events-none" />
          <div className="relative z-10 grid lg:grid-cols-[1fr_1.1fr] gap-10 items-center">
            <div>
              <h2 className="font-black tracking-tight" style={{ color: '#1a1a1a', fontSize: 'clamp(2rem, 3.6vw, 2.75rem)' }}>Self-Study Has a Ceiling. Here Is Where Most Students Hit It.</h2>
              <div className="mt-5 space-y-3 text-base lg:text-lg leading-relaxed" style={{ color: '#1B4D35' }}>
                <p>The average self-study student improves <b className="text-rose-600">8 marks</b> in 3 months.</p>
                <p>The average coached student improves <b className="text-gold-700">31 marks</b> in the same period.</p>
                <p className="text-forest-800/80">Our platform shows you exactly where you are — and what closes the gap.</p>
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/login" className="eb-btn-primary text-base px-7 py-3.5">Find my ceiling <ArrowRight className="w-4 h-4" /></Link>
                <Link href="/coaching/login" className="eb-btn-outline text-base px-7 py-3.5">For Coaching Partners</Link>
              </div>
            </div>

            <CeilingGraph />
          </div>
        </div>
      </div>
    </section>
  )
}

function CeilingGraph() {
  // Two curves: self-study plateaus, coached rises. Gold fill between.
  const W = 560, H = 320, padX = 50, padY = 36
  const points = 12
  const x = (i) => padX + (i / (points - 1)) * (W - padX * 2)
  const y = (v) => H - padY - (v / 100) * (H - padY * 2)
  const self = Array.from({ length: points }, (_, i) => {
    // Logistic plateau around 52
    const v = 32 + 22 * (1 - Math.exp(-i * 0.55))
    return { x: x(i), y: y(v), v }
  })
  const coached = Array.from({ length: points }, (_, i) => {
    const v = 32 + 4.6 * i // linear climb
    return { x: x(i), y: y(Math.min(96, v)), v: Math.min(96, v) }
  })
  const pathSelf = self.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
  const pathCoached = coached.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
  // Gap polygon (between the two lines)
  const fill = `M ${self[0].x} ${self[0].y} ` + coached.map(p => `L ${p.x} ${p.y}`).join(' ') + ' ' + self.slice().reverse().map(p => `L ${p.x} ${p.y}`).join(' ') + ' Z'
  return (
    <div className="rounded-2xl border-2 border-cream-300 bg-white/70 p-4 backdrop-blur">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="gapGold" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#D4AF37" stopOpacity="0.5" />
            <stop offset="1" stopColor="#D4AF37" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="coachLine" x1="0" x2="1">
            <stop offset="0" stopColor="#B8941F" />
            <stop offset="1" stopColor="#D4AF37" />
          </linearGradient>
        </defs>
        <g stroke="#E6DECF" strokeDasharray="3 5">
          {[0, 25, 50, 75, 100].map(v => <line key={v} x1={padX} x2={W - padX} y1={y(v)} y2={y(v)} />)}
        </g>
        <g fontSize="10" fill="#1B4D35" opacity="0.5">
          {[0, 50, 100].map(v => <text key={v} x={padX - 8} y={y(v) + 3} textAnchor="end">{v}</text>)}
        </g>
        {/* Gap fill */}
        <path d={fill} fill="url(#gapGold)" />
        {/* Self-study */}
        <path d={pathSelf} stroke="#B91C1C" strokeWidth="3" fill="none" />
        {/* Coached */}
        <path d={pathCoached} stroke="url(#coachLine)" strokeWidth="3" fill="none" />
        {/* Points */}
        {self.map((p, i) => <circle key={`s${i}`} cx={p.x} cy={p.y} r="3.5" fill="#B91C1C" />)}
        {coached.map((p, i) => <circle key={`c${i}`} cx={p.x} cy={p.y} r="3.5" fill="#D4AF37" />)}
        {/* Labels */}
        <text x={coached[coached.length - 1].x - 6} y={coached[coached.length - 1].y - 10} fontSize="11" fill="#735907" fontWeight="700" textAnchor="end">WITH COACHING</text>
        <text x={self[self.length - 1].x - 6} y={self[self.length - 1].y + 18} fontSize="11" fill="#B91C1C" fontWeight="700" textAnchor="end">SELF-STUDY CEILING</text>
        <text x={padX} y={H - 8} fontSize="10" fill="#1B4D35" opacity="0.55">Months from start →</text>
      </svg>
      <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold" style={{ color: '#1B4D35' }}>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-rose-600" /> Self-study (flattens at 52)</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-gradient-to-br from-gold-400 to-gold-500" /> Coached (keeps climbing)</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-gold-300/60" /> The gap (~31 marks)</span>
      </div>
    </div>
  )
}

// ============================ TESTIMONIALS ============================
function Testimonials() {
  const items = [
    { name: 'Aman R.',   exam: 'UPSC 2024 · Rank 1,423',  delta: '+38 marks', quote: 'I sat with my report for 10 minutes. Then I called my coaching center. 6 months later I cleared Prelims.' },
    { name: 'Saima B.',  exam: 'NEET 2024 · 632/720',     delta: '+44 marks', quote: 'The Blind Spot Report showed me exactly which questions I was over-confident on. Game changer.' },
    { name: 'Vikram J.', exam: 'JEE Main · 99.2 percentile', delta: '+27 marks', quote: 'Topper DNA radar shocked me. I was attempting 94/100 — toppers attempted 78. Strategy > knowledge.' },
  ]
  return (
    <section className="py-20 lg:py-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12 max-w-2xl mx-auto">
          <h2 className="font-black tracking-tight" style={{ color: '#1a1a1a', fontSize: 'clamp(2.25rem, 4vw, 3rem)' }}>What aspirants tell us.</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-5">
          {items.map((t, i) => <TestimonialCard key={i} t={t} />)}
        </div>
      </div>
    </section>
  )
}

function TestimonialCard({ t }) {
  const [open, setOpen] = useState(false)
  const long = t.quote.length > 90
  return (
    <div className="eb-card p-4 md:p-6 flex flex-col h-full min-w-0">
      <Quote className="w-6 h-6 md:w-8 md:h-8 text-gold-400 mb-2 md:mb-3 flex-shrink-0" strokeWidth={1.75} />
      <p className={`text-sm md:text-base leading-relaxed text-forest-950 break-words ${open ? '' : 'line-clamp-4 md:line-clamp-none'}`}>“{t.quote}”</p>
      {long && (
        <button type="button" onClick={() => setOpen(o => !o)} className="md:hidden self-start mt-1 text-xs font-bold text-forest-700 underline underline-offset-2">
          {open ? 'Read less' : 'Read more'}
        </button>
      )}
      <div className="mt-auto pt-4">
        <div className="pt-3 border-t border-cream-300">
          <p className="font-bold text-sm md:text-base text-forest-950 truncate">{t.name}</p>
          <p className="text-[11px] md:text-xs text-forest-700/70 font-medium leading-snug">{t.exam}</p>
          <span className="inline-block mt-2 text-[11px] md:text-xs font-bold text-gold-700 bg-gold-50 border border-gold-200 rounded-md px-2 py-0.5">{t.delta}</span>
        </div>
      </div>
    </div>
  )
}

// ============================ FINAL CTA ============================
function FinalCTA() {
  return (
    <section className="relative py-20 lg:py-28">
      <div className="container mx-auto px-4">
        <div className="rounded-3xl px-6 py-16 lg:px-12 lg:py-24 text-center relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #235F42 0%, #1B4D35 45%, #0E2A1D 100%)' }}>
          <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-gold-400/15 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-gold-300/10 blur-3xl pointer-events-none" />
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="font-black tracking-tight text-gold-400" style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)' }}>Your Rank Is Waiting. Find It Now.</h2>
            <p className="mt-5 text-cream-50 text-base lg:text-lg font-semibold">Free mock test. Real AI analysis. No signup fees. Takes 2 hours.</p>
            <div className="mt-9 flex justify-center">
              <Link href="/login" className="eb-btn-gold text-base px-8 py-4">Take Your Free Mock Test <ArrowRight className="w-4 h-4" /></Link>
            </div>
            <p className="mt-5 text-xs text-cream-200/70">No credit card. No coaching upsell in the test itself. Just your real rank.</p>
          </div>
        </div>
      </div>
    </section>
  )
}

// ============================ SOCIAL TICKER ============================
function SocialTicker() {
  const list = [...TICKER, ...TICKER] // doubled for seamless loop
  return (
    <section className="relative" style={{ background: 'linear-gradient(135deg, #1B4D35, #0E2A1D)' }}>
      <div className="absolute inset-y-0 left-0 w-24 z-10 pointer-events-none" style={{ background: 'linear-gradient(90deg, #1B4D35, transparent)' }} />
      <div className="absolute inset-y-0 right-0 w-24 z-10 pointer-events-none" style={{ background: 'linear-gradient(270deg, #0E2A1D, transparent)' }} />
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center gap-3 text-xs text-gold-400 font-bold tracking-widest uppercase">
          <Radio className="w-3.5 h-3.5" /> Live activity feed
          <span className="flex items-center gap-1 text-emerald-300"><span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> LIVE</span>
        </div>
      </div>
      <div className="overflow-hidden">
        <div className="eb-ticker-track flex gap-12 whitespace-nowrap pb-5">
          {list.map((t, i) => (
            <div key={i} className="text-gold-300 text-sm font-semibold flex items-center gap-2 flex-shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-gold-400" />{t}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================ FOOTER ============================
function Footer() {
  return (
    <footer className="relative" style={{ background: '#0E2A1D' }}>
      <div className="container mx-auto px-4 py-12 grid lg:grid-cols-3 gap-8 items-start">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-forest-600 to-forest-800 flex items-center justify-center shadow-card-soft">
            <GraduationCap className="w-5 h-5 text-gold-300" />
          </div>
          <div>
            <p className="font-extrabold text-cream-50 leading-none">EduBridge</p>
            <p className="text-[10px] tracking-widest text-gold-400 font-semibold leading-none mt-0.5">INDIA</p>
          </div>
        </div>
        <nav className="flex flex-wrap gap-x-8 gap-y-3 justify-center text-sm font-semibold text-cream-200">
          <a href="#exams" className="hover:text-gold-300">Exams</a>
          <a href="#how" className="hover:text-gold-300">How it works</a>
          <Link href="/demo" className="hover:text-gold-300">For Coaching Partners</Link>
          <Link href="/coaching/login" className="hover:text-gold-300">Partner Login</Link>
          <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="hover:text-gold-300">WhatsApp</a>
          <a href="mailto:contact@edubridge.in" className="hover:text-gold-300">Contact</a>
        </nav>
        <div className="text-sm text-cream-200 lg:text-right space-y-1">
          <p className="flex items-center gap-2 lg:justify-end"><MessageCircle className="w-4 h-4 text-gold-400" /> WhatsApp: REPLACE_WITH_CONTACT_DETAILS</p>
          <p className="flex items-center gap-2 lg:justify-end"><BookOpen className="w-4 h-4 text-gold-400" /> contact@edubridge.in</p>
        </div>
      </div>
      <div className="border-t border-forest-700/50">
        <div className="container mx-auto px-4 py-4 text-[11px] text-cream-200/60 text-center font-semibold">
          EduBridge India. AI-powered exam preparation. Not affiliated with NTA, UPSC, or any government body.
        </div>
      </div>
    </footer>
  )
}

function Logo() {
  return (
    <div className="w-10 h-10 relative rounded-xl bg-gradient-to-br from-forest-700 via-forest-800 to-forest-950 flex items-center justify-center shadow-card-soft">
      <GraduationCap className="w-5 h-5 text-gold-300" />
      <span className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-gold-400 border-2 border-cream-100" />
    </div>
  )
}
