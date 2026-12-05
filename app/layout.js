import './globals.css'
import { Providers } from './providers'
import { Toaster } from 'sonner'

// Inline SVG OG image (forest green + gold, no external assets)
const OG_SVG = `<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='630' viewBox='0 0 1200 630'>
  <defs>
    <linearGradient id='bg' x1='0' x2='1' y1='0' y2='1'>
      <stop offset='0' stop-color='%231B4D35'/><stop offset='1' stop-color='%230E2A1D'/>
    </linearGradient>
    <linearGradient id='gold' x1='0' x2='1'>
      <stop offset='0' stop-color='%23E2BD3F'/><stop offset='1' stop-color='%23B8941F'/>
    </linearGradient>
  </defs>
  <rect width='1200' height='630' fill='url(%23bg)'/>
  <circle cx='1050' cy='150' r='220' fill='%23D4AF37' opacity='0.12'/>
  <circle cx='150' cy='520' r='180' fill='%23D4AF37' opacity='0.10'/>
  <text x='80' y='220' fill='%23D4AF37' font-family='Inter,sans-serif' font-weight='900' font-size='42' letter-spacing='8'>EDUBRIDGE INDIA</text>
  <text x='80' y='320' fill='white' font-family='Inter,sans-serif' font-weight='900' font-size='66'>India's Smartest</text>
  <text x='80' y='395' fill='white' font-family='Inter,sans-serif' font-weight='900' font-size='66'>Exam Prep Platform.</text>
  <text x='80' y='465' fill='%23E2BD3F' font-family='Inter,sans-serif' font-weight='600' font-size='28'>AI mock tests \u00b7 Real rank prediction \u00b7 Free</text>
  <rect x='80' y='510' width='280' height='60' rx='12' fill='url(%23gold)'/>
  <text x='220' y='549' fill='%231B4D35' font-family='Inter,sans-serif' font-weight='800' font-size='24' text-anchor='middle'>Take Free Mock Test</text>
</svg>`
const OG_IMAGE = `data:image/svg+xml;utf8,${OG_SVG.replace(/\n\s*/g, '')}`

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "EduBridge India \u2014 AI Mock Tests for UPSC, NEET, JEE",
    template: '%s \u00b7 EduBridge India',
  },
  description: 'Free AI-powered mock tests with real rank prediction. Used by 3,000+ students. Know your expected rank in 2 hours. UPSC, NEET, JEE, JKPSC, JKSSB, SSC, Banking.',
  keywords: ['UPSC mock test','NEET mock test','JEE mock test','AI exam prep','rank prediction','free mock test','EduBridge','JKPSC','JKSSB','SSC CGL','IBPS PO'],
  authors: [{ name: 'EduBridge India' }],
  openGraph: {
    type: 'website',
    siteName: 'EduBridge India',
    title: "EduBridge India \u2014 AI Mock Tests for UPSC, NEET, JEE",
    description: 'Free AI-powered mock tests with real rank prediction. Know your expected rank in 2 hours.',
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: 'EduBridge India \u2014 India\'s Smartest Exam Prep Platform' }],
    locale: 'en_IN',
  },
  twitter: {
    card: 'summary_large_image',
    title: "EduBridge India \u2014 AI Mock Tests for UPSC, NEET, JEE",
    description: 'Free AI-powered mock tests with real rank prediction.',
    images: [OG_IMAGE],
  },
  robots: { index: true, follow: true },
  icons: { icon: '/icon.svg', apple: '/icon-192.png' },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <script dangerouslySetInnerHTML={{__html:'window.addEventListener("error",function(e){if(e.error instanceof DOMException&&e.error.name==="DataCloneError"&&e.message&&e.message.includes("PerformanceServerTiming")){e.stopImmediatePropagation();e.preventDefault()}},true);'}} />
      </head>
      <body className="min-h-screen bg-background font-sans antialiased">
        <Providers>{children}</Providers>
        <Toaster richColors position="top-center" />
      </body>
    </html>
  )
}
