// SERVER ONLY. Never import this from a client component.
// The NEET answer key lives in Firestore answerKeys/neet ({ key: { [questionId]: 0-3 } })
// and explanations in explanations/{questionId}. firestore.rules deny all client access,
// so only this server code (firebase-admin) can read them.
// Load both with: node scripts/upload-neet-answers.mjs <answer_key.json>
//            and: node scripts/upload_explanations.mjs <explanations.jsonl>
import { getAdmin } from './firebase-admin'

const g = globalThis
g._neetKey ??= { t: 0, key: null }
const KEY_TTL = 10 * 60_000

export async function getNeetAnswerKey() {
  if (g._neetKey.key && Date.now() - g._neetKey.t < KEY_TTL) return g._neetKey.key
  const { db, enabled } = await getAdmin()
  if (!enabled || !db) throw new Error('Firestore not configured: answer key unavailable')
  const snap = await db.collection('answerKeys').doc('neet').get()
  const key = snap.exists ? snap.data()?.key : null
  if (!key || typeof key !== 'object') throw new Error('answerKeys/neet is missing')
  g._neetKey = { t: Date.now(), key }
  return key
}

// Fetch explanations for many question ids (one batched read).
export async function getExplanations(ids) {
  const uniq = [...new Set(ids.filter(Boolean).map(String))]
  if (!uniq.length) return {}
  const { db, enabled } = await getAdmin()
  if (!enabled || !db) return {}
  const out = {}
  for (let i = 0; i < uniq.length; i += 300) {
    const refs = uniq.slice(i, i + 300).map(id => db.collection('explanations').doc(id))
    const snaps = await db.getAll(...refs)
    for (const s of snaps) if (s.exists) out[s.id] = s.data()
  }
  return out
}

// Plain-text version for screens that show explanation as a string.
export function explanationText(e) {
  if (!e) return ''
  const parts = []
  if (e.headline) parts.push(e.headline + '.')
  if (e.why_correct) parts.push(e.why_correct)
  if (Array.isArray(e.steps) && e.steps.length) parts.push(e.steps.join(' '))
  if (e.memory_trick) parts.push('Memory trick: ' + e.memory_trick)
  return parts.join('\n\n')
}
