const g = globalThis;
if (!g._fbAdmin) g._fbAdmin = { admin: null, db: null, auth: null, storage: null, enabled: false };

export async function getAdmin() {
  if (g._fbAdmin.admin) return { admin: g._fbAdmin.admin, db: g._fbAdmin.db, auth: g._fbAdmin.auth, storage: g._fbAdmin.storage, enabled: g._fbAdmin.enabled };

  // Secrets come ONLY from environment variables (.env.local). Never hard-code keys here.
  const pk = process.env.FIREBASE_ADMIN_PRIVATE_KEY || ''
  const email = process.env.FIREBASE_ADMIN_CLIENT_EMAIL || ''
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'edubridge-india'
  const looksReal = pk && email && !String(pk).startsWith('REPLACE_') && !String(email).startsWith('REPLACE_')

  if (!looksReal) {
    g._fbAdmin.enabled = false
    return { admin: null, db: null, auth: null, storage: null, enabled: false }
  }

  try {
    const adminMod = await import('firebase-admin')
    const admin = adminMod.default || adminMod
    if (!admin.apps?.length) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail: email,
          privateKey: pk.replace(/\\n/g, '\n'),
        }),
        storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'edubridge-india.firebasestorage.app',
      })
    }
    g._fbAdmin.admin = admin
    g._fbAdmin.db = admin.firestore()
    // Prevent "Cannot use undefined as a Firestore value" (WhatsApp session save bug)
    try { g._fbAdmin.db.settings({ ignoreUndefinedProperties: true }) } catch {}
    g._fbAdmin.auth = admin.auth()
    g._fbAdmin.storage = admin.storage()
    g._fbAdmin.enabled = true
    console.log('[firebase-admin] connected successfully')
  } catch (e) {
    console.error('[firebase-admin] init failed:', e?.message)
    g._fbAdmin.enabled = false
  }
  return { admin: g._fbAdmin.admin, db: g._fbAdmin.db, auth: g._fbAdmin.auth, storage: g._fbAdmin.storage, enabled: g._fbAdmin.enabled }
}