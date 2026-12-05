// One-time / re-runnable: copy lib/pyq/*.json into Firestore `questions` and `papers`.
// Usage: node scripts/import-pyq.mjs   (reads Firebase admin creds from .env.local)
import fs from 'fs'
import path from 'path'
import admin from 'firebase-admin'

const env = fs.readFileSync('.env.local', 'utf8')
const g = k => (env.match(new RegExp('^' + k + '=(.*)$', 'm')) || [])[1]
admin.initializeApp({ credential: admin.credential.cert({
  projectId: g('NEXT_PUBLIC_FIREBASE_PROJECT_ID'),
  clientEmail: g('FIREBASE_ADMIN_CLIENT_EMAIL'),
  privateKey: JSON.parse(g('FIREBASE_ADMIN_PRIVATE_KEY')),
}) })
const db = admin.firestore()
db.settings({ ignoreUndefinedProperties: true })

const dir = 'lib/pyq'
let total = 0
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json'))) {
  const qs = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))
  const paperId = f.replace('.json', '')
  for (let i = 0; i < qs.length; i += 400) {
    const batch = db.batch()
    for (const q of qs.slice(i, i + 400)) {
      batch.set(db.collection('questions').doc(q.id), {
        ...q, exam: 'neet', paperId, source: 'official', verified: q.verified === true,
        reviewStatus: q.verified === true ? 'approved' : 'pending',
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      }, { merge: true })
    }
    await batch.commit()
  }
  await db.collection('papers').doc(paperId).set({
    exam: 'neet', year: qs[0]?.year, file: f, count: qs.length,
    verified: qs.filter(q => q.verified).length, importedAt: admin.firestore.FieldValue.serverTimestamp(),
  }, { merge: true })
  total += qs.length
  console.log(paperId, qs.length)
}
console.log('total', total)
process.exit(0)
