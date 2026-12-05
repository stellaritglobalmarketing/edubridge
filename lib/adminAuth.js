// Server-side check for the admin panel.
// The browser signs in with Firebase Auth (Google) and sends its ID token as
// "Authorization: Bearer <token>". We verify it with firebase-admin and allow
// only emails listed in ADMIN_EMAILS (full access) or REVIEWER_EMAILS (review/edit).
import { getAdmin } from './firebase-admin'

const list = v => String(v || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean)

export async function requireStaff(request, { adminOnly = false } = {}) {
  const { auth, db, enabled } = await getAdmin()
  if (!enabled) return { error: 'Firebase is not configured on the server', status: 503 }
  const h = request.headers.get('authorization') || ''
  const token = h.startsWith('Bearer ') ? h.slice(7) : null
  if (!token) return { error: 'Sign in required', status: 401 }
  let decoded
  try { decoded = await auth.verifyIdToken(token) } catch { return { error: 'Session expired, sign in again', status: 401 } }
  const email = String(decoded.email || '').toLowerCase()
  // Email/password accounts are created by hand in Firebase Console, so they are not "verified";
  // the ADMIN_EMAILS / REVIEWER_EMAILS list below is what grants access.
  const viaPassword = decoded.firebase?.sign_in_provider === 'password'
  if (!decoded.email_verified && !viaPassword) return { error: 'Email not verified', status: 403 }
  const admins = list(process.env.ADMIN_EMAILS)
  const reviewers = list(process.env.REVIEWER_EMAILS)
  const role = admins.includes(email) ? 'admin' : reviewers.includes(email) ? 'reviewer' : null
  if (!role) return { error: `${email} is not allowed. Add it to ADMIN_EMAILS or REVIEWER_EMAILS in .env.local`, status: 403 }
  if (adminOnly && role !== 'admin') return { error: 'Admin only', status: 403 }
  return { email, role, db }
}
