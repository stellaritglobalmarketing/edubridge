// Upload the NEET answer key to Firestore answerKeys/neet (server-only: firestore.rules deny clients).
// Usage: node scripts/upload-neet-answers.mjs EduBridge_Explanations_FINAL/neet_answer_key.json
// Reads Firebase admin creds from .env.local. Replaces the whole key (no merge), so old answers are gone.
import fs from 'fs'
import admin from 'firebase-admin'

const env = fs.readFileSync('.env.local', 'utf8')
const g = k => (env.match(new RegExp('^' + k + '=(.*)$', 'm')) || [])[1]
const pk = g('FIREBASE_ADMIN_PRIVATE_KEY')
admin.initializeApp({ credential: admin.credential.cert({
  projectId: g('NEXT_PUBLIC_FIREBASE_PROJECT_ID'),
  clientEmail: g('FIREBASE_ADMIN_CLIENT_EMAIL'),
  privateKey: (pk.startsWith('"') ? JSON.parse(pk) : pk).replace(/\\n/g, '\n'),
}) })

const key = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
const bad = Object.entries(key).filter(([, v]) => ![0, 1, 2, 3].includes(v))
if (bad.length) throw new Error('invalid answers: ' + bad.slice(0, 5).map(b => b[0]).join(', '))
await admin.firestore().collection('answerKeys').doc('neet').set({
  key, count: Object.keys(key).length, updatedAt: admin.firestore.FieldValue.serverTimestamp(),
})
console.log('uploaded answer key', Object.keys(key).length)
