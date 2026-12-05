export default function manifest() {
  return {
    name: 'EduBridge India', short_name: 'EduBridge', description: 'Mock tests and previous papers for NEET, JEE and SSC.',
    start_url: '/dashboard', scope: '/', display: 'standalone', background_color: '#F8F5EE', theme_color: '#143A28',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
