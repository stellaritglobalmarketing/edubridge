'use client'
// Onboarding questions are switched off for now (NEET only, sign-up is just email + password).
// Anyone who lands here is sent straight to the dashboard. The old questionnaire is in git history.
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { saveUser, getUser } from '@/lib/userStore'

export default function OnboardingPage() {
  const router = useRouter()
  useEffect(() => {
    const u = getUser()
    if (!u) { router.replace('/login'); return }
    if (!u.examType) saveUser({ ...u, examType: 'neet' })
    router.replace('/dashboard')
  }, [router])
  return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 text-forest-700 animate-spin" /></div>
}
