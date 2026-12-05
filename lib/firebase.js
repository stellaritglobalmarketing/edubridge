// Client-side Firebase initialization.
// All values come from NEXT_PUBLIC_FIREBASE_* env vars.
// REPLACE THESE keys in .env.local with your real Firebase project credentials.
// This file gracefully degrades to a mock client if keys are missing so the
// demo UI still works.

let _app = null;
let _auth = null;
let _db = null;
let _storage = null;
let _firebaseEnabled = false;

export async function getFirebase() {
  if (_app) return { app: _app, auth: _auth, db: _db, storage: _storage, enabled: _firebaseEnabled };

  const cfg = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };

  const looksReal = cfg.apiKey && !String(cfg.apiKey).startsWith('REPLACE_');
  if (!looksReal) {
    // Mock fallback — UI renders, data persists in localStorage.
    _firebaseEnabled = false;
    return { app: null, auth: null, db: null, storage: null, enabled: false };
  }

  try {
    // Dynamic imports so build doesn't require firebase when not installed.
    const { initializeApp, getApps, getApp } = await import('firebase/app');
    const { getAuth } = await import('firebase/auth');
    const { getFirestore } = await import('firebase/firestore');
    const { getStorage } = await import('firebase/storage');

    _app = getApps().length ? getApp() : initializeApp(cfg);
    _auth = getAuth(_app);
    _db = getFirestore(_app);
    _storage = getStorage(_app);
    _firebaseEnabled = true;
  } catch (e) {
    console.error('[firebase] init failed, falling back to mock mode:', e?.message);
    _firebaseEnabled = false;
  }
  return { app: _app, auth: _auth, db: _db, storage: _storage, enabled: _firebaseEnabled };
}
