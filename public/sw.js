// Only an offline fallback for page loads. Data and pages are never cached,
// so students always see current questions and results.
const CACHE = 'edubridge-v1'
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.add('/offline.html')).then(() => self.skipWaiting())))
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('edubridge-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())))
self.addEventListener('fetch', e => { if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => caches.match('/offline.html'))) })
