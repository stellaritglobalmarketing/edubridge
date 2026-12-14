import { redirect } from 'next/navigation'
import { SHOW_COACHING } from '@/lib/features'

export default function UnacademyLayout({ children }) {
  if (!SHOW_COACHING) redirect('/dashboard')
  return children
}
