'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Star, BookOpen, Clock, CheckCircle2, ArrowRight } from 'lucide-react'
import { getUser, EXAM_LABELS } from '@/lib/userStore'

// REPLACE_WITH_UNACADEMY_AFFILIATE_LINK in .env.local: NEXT_PUBLIC_UNACADEMY_AFFILIATE_LINK
const AFFILIATE = process.env.NEXT_PUBLIC_UNACADEMY_AFFILIATE_LINK || 'https://unacademy.com'

const RECOMMENDATIONS = {
  upsc: [
    { name: 'UPSC CSE Foundation 2025', educator: 'Mudit Gupta', rating: 4.8, students: '32k+', price: '₹4,999 / month', tags: ['Polity', 'History', 'Geography'], featured: true },
    { name: 'Polity Crash Course', educator: 'Tirthankar Roychowdhary', rating: 4.9, students: '18k+', price: '₹1,499', tags: ['Polity'] },
    { name: 'Current Affairs Daily', educator: 'Sanya Chaudhary', rating: 4.7, students: '45k+', price: 'Free', tags: ['CA'] },
  ],
  neet: [
    { name: 'NEET Saarthi 2025', educator: 'Dr. Anand Mani', rating: 4.9, students: '50k+', price: '₹5,499 / month', tags: ['Physics','Chemistry','Biology'], featured: true },
    { name: 'Organic Chemistry Master', educator: 'Vipin Sharma', rating: 4.8, students: '22k+', price: '₹1,999', tags: ['Chemistry'] },
    { name: 'NEET Biology PYQ', educator: 'Garima Goel', rating: 4.7, students: '30k+', price: '₹999', tags: ['Biology'] },
  ],
  jee: [
    { name: 'JEE Lakshya 2025', educator: 'Nishant Vora', rating: 4.9, students: '60k+', price: '₹5,999 / month', tags: ['Maths','Physics','Chem'], featured: true },
    { name: 'Calculus Booster', educator: 'Ashish Agarwal', rating: 4.8, students: '15k+', price: '₹1,799', tags: ['Maths'] },
    { name: 'JEE Physics Rapid', educator: 'Jayant Nagda', rating: 4.7, students: '24k+', price: '₹2,499', tags: ['Physics'] },
  ],
  jkpsc: [
    { name: 'JKPSC KAS Foundation', educator: 'Faisal Showkat', rating: 4.7, students: '5k+', price: '₹2,999 / month', tags: ['J&K GK','Polity','History'], featured: true },
    { name: 'J&K History Express', educator: 'Iqbal Wani', rating: 4.6, students: '3k+', price: '₹999', tags: ['History'] },
    { name: 'JKPSC Current Affairs', educator: 'Nazia Mir', rating: 4.5, students: '4k+', price: 'Free', tags: ['CA'] },
  ],
}

export default function UnacademyPage() {
  const [user, setUser] = useState(null)
  useEffect(() => setUser(getUser()), [])
  const examType = user?.examType || 'upsc'
  const recs = RECOMMENDATIONS[examType] || RECOMMENDATIONS.upsc
  const weak = user?.weakArea || 'core topics'

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-br from-amber-100 via-orange-50 to-amber-50 p-5 sm:p-8 border border-amber-200">
        <Badge className="bg-amber-200 text-amber-900 hover:bg-amber-200 border-0 mb-3">Personalised · Unacademy Partner</Badge>
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight">Based on your weak areas in <span className="text-amber-700">{weak}</span>, here is what Unacademy recommends</h1>
        <p className="mt-3 text-slate-700 max-w-2xl">First week is free on every plan. Cancel anytime.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {recs.map((c, i) => (
          <Card key={i} className={`border-slate-200 ${c.featured ? 'ring-2 ring-amber-400 lg:scale-[1.02]' : ''} relative overflow-hidden`}>
            {c.featured && <Badge className="absolute top-4 right-4 bg-amber-500 hover:bg-amber-500 text-white border-0">Best fit</Badge>}
            <CardContent className="p-5 sm:p-6">
              <div className="flex items-center gap-2 text-amber-600"><Star className="w-4 h-4 fill-current" /><span className="font-bold text-sm">{c.rating}</span><span className="text-xs text-slate-500">· {c.students} students</span></div>
              <h3 className="font-bold text-lg mt-2">{c.name}</h3>
              <p className="text-sm text-slate-500 mt-1">By {c.educator}</p>
              <div className="mt-3 flex flex-wrap gap-1">
                {c.tags.map(t => <span key={t} className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded">{t}</span>)}
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="font-bold text-lg">{c.price}</span>
                <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100"><CheckCircle2 className="w-3 h-3 mr-1" />Free week</Badge>
              </div>
              <a href={AFFILIATE} target="_blank" rel="noopener noreferrer"><Button className="mt-4 w-full bg-amber-600 hover:bg-amber-700">Start free trial <ArrowRight className="w-4 h-4 ml-2" /></Button></a>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
