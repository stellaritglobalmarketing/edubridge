'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { HiOutlineAcademicCap as GraduationCap, HiOutlineSquares2X2 as LayoutDashboard, HiOutlineBookOpen as BookOpen, HiOutlineDocumentText as FileText, HiOutlineCalendarDays as Calendar, HiOutlineSparkles as Sparkles, HiOutlineArrowRightOnRectangle as LogOut, HiOutlineBars3 as Menu, HiOutlineXMark as X, HiOutlineChatBubbleLeftRight as MessageCircle, HiOutlineSignalSlash as WifiOff, HiOutlineChartBar as BarChart3, HiOutlineUser as User } from 'react-icons/hi2'
import { TbBrain as Brain } from 'react-icons/tb'
import { getUser, clearUser } from '@/lib/userStore'
import { useLang } from '@/lib/i18n'
import { toast } from 'sonner'
import { SHOW_COACHING } from '@/lib/features'

export default function DashboardLayout({ children }) {
  const pathname = usePathname()
  const router = useRouter()
  const { t } = useLang()
  const [user, setUser] = useState(null)
  const [open, setOpen] = useState(false)
  const [online, setOnline] = useState(true)

  useEffect(() => {
    const u = getUser()
    if (!u) { toast.error('Please log in to continue'); router.push('/login'); return }
    if (!u.examType) { toast.info('Please complete your profile first'); router.push('/onboarding'); return }
    setUser(u)
  }, [router])

  // Network online/offline detection
  useEffect(() => {
    if (typeof window === 'undefined') return
    setOnline(navigator.onLine)
    const goOnline = () => setOnline(true)
    const goOffline = () => setOnline(false)
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    return () => { window.removeEventListener('online', goOnline); window.removeEventListener('offline', goOffline) }
  }, [])

  const nav = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/dashboard/mock-test', label: 'Mock Test', icon: Brain },
    { href: '/dashboard/doubt-solver', label: 'Doubt Solver', icon: MessageCircle },
    { href: '/dashboard/previous-papers', label: 'Previous', icon: FileText },
    { href: '/dashboard/expected-questions', label: 'Expected Qs', icon: Sparkles },
    { href: '/dashboard/study-plan', label: 'Study Plan', icon: Calendar },
    ...(SHOW_COACHING ? [{ href: '/dashboard/unacademy', label: 'Unacademy', icon: BookOpen }] : []),
  ]

  const bottomNav = [
    { href: '/dashboard', label: 'Home', icon: LayoutDashboard },
    { href: '/dashboard/previous-papers', label: 'Practice', icon: FileText },
    { href: '/dashboard/mock-test', label: 'Tests', icon: Brain },
    { href: '/dashboard/analysis', label: 'Analysis', icon: BarChart3 },
    { href: '/dashboard/profile', label: 'Profile', icon: User },
  ]
  // Hidden during a test so a stray tap cannot leave it.
  const inTest = /^\/dashboard\/mock-test\/.+/.test(pathname || '')

  if (!user) return <div className="min-h-screen flex items-center justify-center text-forest-700/60">Loading…</div>

  return (
    <div className="min-h-screen">
      {!online && (
        <div className="sticky top-0 z-50 bg-gradient-to-r from-rose-600 to-rose-700 text-white px-4 py-2 text-sm font-bold text-center flex items-center justify-center gap-2">
          <WifiOff className="w-4 h-4" /> You are offline. Your current test will continue but submission requires connection.
        </div>
      )}
      <header className="sticky top-0 z-30 backdrop-blur-xl bg-white/85 border-b border-cream-300">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-forest-700 to-forest-950 flex items-center justify-center shadow-card-soft"><GraduationCap className="w-4 h-4 text-gold-300" /></div>
            <span className="font-extrabold tracking-tight text-forest-900 whitespace-nowrap hidden sm:block lg:hidden 2xl:block">EduBridge India</span>
          </Link>
          <nav className="hidden lg:flex items-center gap-0.5 mx-3 min-w-0">
            {nav.map(n => {
              const Active = n.href === '/dashboard' ? pathname === n.href : (pathname === n.href || pathname?.startsWith(n.href + '/'))
              return (
                <Link key={n.href} href={n.href} className={`px-2.5 py-2 rounded-lg text-[13px] font-semibold whitespace-nowrap flex items-center gap-1.5 transition ${Active ? 'bg-forest-700 text-cream-50 shadow-card-soft' : 'text-forest-700/80 hover:bg-cream-200/70 hover:text-forest-900'}`}>
                  <n.icon className="w-4 h-4" />{t(n.label)}
                </Link>
              )
            })}
          </nav>
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-cream-200/70 border border-cream-300">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-gold-300 to-gold-500 text-forest-900 flex items-center justify-center text-xs font-extrabold">{(user.name || 'U')[0]}</div>
              <span className="text-sm font-bold text-forest-900 max-w-[110px] truncate hidden xl:block">{user.name || 'Student'}</span>
            </div>
            <button className="lg:hidden p-2 rounded-lg hover:bg-cream-200" onClick={() => setOpen(!open)}>{open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}</button>
            <button className="p-2 rounded-lg hover:bg-cream-200 text-forest-700" onClick={() => { if (!confirm('Do you want to log out?')) return; clearUser(); toast.success('Logged out successfully'); router.push('/') }} title="Log out" aria-label="Log out"><LogOut className="w-4 h-4" /></button>
          </div>
        </div>
        {open && (
          <div className="lg:hidden border-t border-cream-300 px-4 py-3 grid grid-cols-2 gap-2 bg-white">
            {nav.map(n => (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="px-3 py-2 rounded-lg text-sm font-bold bg-white/60 flex items-center gap-1.5 text-forest-800">
                <n.icon className="w-4 h-4" />{t(n.label)}
              </Link>
            ))}
          </div>
        )}
      </header>
      <main className={`container mx-auto px-4 py-5 sm:py-8 ${inTest ? '' : 'pb-28 lg:pb-8'}`}>{children}</main>
      {!inTest && (
        <nav aria-label="Main" className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-cream-300 grid grid-cols-5" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
          {bottomNav.map(n => {
            const active = n.href === '/dashboard' ? pathname === n.href : pathname?.startsWith(n.href) || (n.label === 'Analysis' && pathname?.startsWith('/dashboard/results'))
            return (
              <Link key={n.href} href={n.href} aria-current={active ? 'page' : undefined} className={`min-h-[60px] flex flex-col items-center justify-center gap-1 text-[11px] font-bold ${active ? 'text-forest-950 bg-gold-100' : 'text-forest-700'}`}>
                <n.icon className="w-5 h-5" />{t(n.label)}
              </Link>
            )
          })}
        </nav>
      )}
    </div>
  )
}
