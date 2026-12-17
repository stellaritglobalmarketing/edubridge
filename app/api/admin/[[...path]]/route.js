// Admin / reviewer API. Every call needs a Firebase ID token of an allowed email
// (see lib/adminAuth.js). All data lives in Firestore:
//   papers/{paperId}       one doc per uploaded paper
//   questions/{questionId} one doc per question (reviewStatus: pending | approved | rejected)
import { NextResponse } from 'next/server'
import { requireStaff } from '@/lib/adminAuth'
import { validateNeetQuestion } from '@/lib/neetValidator'

export const runtime = 'nodejs'

const json = (data, status = 200) => NextResponse.json(data, { status })
const EDITABLE = ['question', 'options', 'correctAnswer', 'explanation', 'topic', 'subject', 'section', 'difficulty', 'image', 'imageCaption', 'ncertRef']
const MAX_IMAGE_CHARS = 700_000 // data-URL size; Firestore docs are capped at 1 MB

function clean(q) {
  const out = {}
  for (const k of EDITABLE) if (q[k] !== undefined) out[k] = q[k]
  if (out.options) out.options = out.options.map(o => String(o))
  if (out.correctAnswer !== undefined) out.correctAnswer = Number(out.correctAnswer)
  return out
}

async function handle(request, { params }) {
  const { path = [] } = await params
  const route = '/' + path.join('/')
  const method = request.method
  const staff = await requireStaff(request, { adminOnly: ['/import', '/question/delete', '/question/create', '/paper/delete', '/results', '/result'].includes(route) })
  if (staff.error) return json({ error: staff.error }, staff.status)
  const { db, email, role } = staff

  if (route === '/me') return json({ email, role })

  if (route === '/papers' && method === 'GET') {
    const snap = await db.collection('papers').get()
    const papers = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    const counts = await Promise.all(papers.map(async p => {
      const s = await db.collection('questions').where('paperId', '==', p.id).select('reviewStatus', 'image').get()
      const c = { pending: 0, approved: 0, rejected: 0, withImage: 0 }
      s.docs.forEach(d => { const x = d.data(); c[x.reviewStatus || 'pending']++; if (x.image) c.withImage++ })
      return c
    }))
    papers.forEach((p, i) => { p.counts = counts[i]; delete p.importedAt })
    papers.sort((a, b) => String(b.id).localeCompare(String(a.id)))
    return json({ papers })
  }

  if (route === '/questions' && method === 'GET') {
    const u = new URL(request.url)
    const paperId = u.searchParams.get('paperId')
    const status = u.searchParams.get('status')
    if (!paperId) return json({ error: 'paperId required' }, 400)
    let q = db.collection('questions').where('paperId', '==', paperId)
    if (status) q = q.where('reviewStatus', '==', status)
    const snap = await q.get()
    const questions = snap.docs.map(d => {
      const x = d.data()
      return { ...x, id: d.id, updatedAt: undefined, reviewedAt: undefined, hasImage: !!x.image, image: undefined }
    }).sort((a, b) => (a.number || 0) - (b.number || 0))
    return json({ questions })
  }

  if (route === '/question' && method === 'GET') {
    const id = new URL(request.url).searchParams.get('id')
    const d = await db.collection('questions').doc(String(id)).get()
    if (!d.exists) return json({ error: 'not found' }, 404)
    const x = d.data()
    return json({ question: { ...x, id: d.id, updatedAt: undefined, reviewedAt: undefined } })
  }

  if (route === '/question/save' && method === 'POST') {
    const { id, changes = {}, reviewStatus, note } = await request.json()
    if (!id) return json({ error: 'id required' }, 400)
    const ref = db.collection('questions').doc(String(id))
    const cur = await ref.get()
    if (!cur.exists) return json({ error: 'not found' }, 404)
    const upd = clean(changes)
    if (typeof upd.image === 'string' && upd.image.length > MAX_IMAGE_CHARS) return json({ error: 'Image too large, use a smaller picture' }, 400)
    const merged = { ...cur.data(), ...upd }
    if (reviewStatus === 'approved') {
      const v = validateNeetQuestion(merged)
      if (!v.ok) return json({ error: 'Cannot approve: ' + v.errors.join('; ') }, 400)
    }
    const { FieldValue } = await import('firebase-admin/firestore')
    const patch = { ...upd, updatedAt: FieldValue.serverTimestamp(), updatedBy: email }
    if (upd.image === null || upd.image === '') patch.image = FieldValue.delete()
    if (reviewStatus) {
      patch.reviewStatus = reviewStatus
      patch.verified = reviewStatus === 'approved'
      patch.reviewedBy = email
      patch.reviewedAt = FieldValue.serverTimestamp()
    }
    if (note !== undefined) patch.reviewNote = String(note)
    await ref.set(patch, { merge: true })
    await db.collection('reviewLog').add({ questionId: id, by: email, reviewStatus: reviewStatus || null, fields: Object.keys(upd), at: FieldValue.serverTimestamp() })
    return json({ ok: true })
  }

  if (route === '/question/delete' && method === 'POST') {
    const { id } = await request.json()
    if (!id) return json({ error: 'id required' }, 400)
    const { FieldValue } = await import('firebase-admin/firestore')
    await db.collection('questions').doc(String(id)).delete()
    await db.collection('reviewLog').add({ questionId: id, by: email, action: 'deleted', reviewStatus: null, fields: [], at: FieldValue.serverTimestamp() })
    return json({ ok: true })
  }

  // Add one question by hand to an existing or new paper. Starts as pending.
  if (route === '/question/create' && method === 'POST') {
    const body = await request.json()
    const exam = String(body.exam || 'neet').toLowerCase()
    const year = Number(body.year) || null
    const paperId = String(body.paperId || `${exam}-${year || 'custom'}`).toLowerCase().replace(/[^a-z0-9-]/g, '-')
    const q = clean(body.question || {})
    if (typeof q.image === 'string' && q.image.length > MAX_IMAGE_CHARS) return json({ error: 'Image too large, use a smaller picture' }, 400)
    if (!q.question || !Array.isArray(q.options) || q.options.length < 2) return json({ error: 'Question text and options are required' }, 400)
    const existing = await db.collection('questions').where('paperId', '==', paperId).select('number').get()
    const maxNo = existing.docs.reduce((m, d) => Math.max(m, Number(d.data().number) || 0), 0)
    const number = Number(body.question?.number) || maxNo + 1
    const id = `${paperId}-${number}`
    const ref = db.collection('questions').doc(id)
    if ((await ref.get()).exists) return json({ error: `Question ${number} already exists in ${paperId}` }, 400)
    const { FieldValue } = await import('firebase-admin/firestore')
    await ref.set({ ...q, number, year, exam, paperId, id, source: 'manual', verified: false, reviewStatus: 'pending', uploadedBy: email, updatedAt: FieldValue.serverTimestamp() })
    await db.collection('papers').doc(paperId).set({ exam, year, count: FieldValue.increment(1), source: 'manual' }, { merge: true })
    await db.collection('reviewLog').add({ questionId: id, by: email, action: 'created', reviewStatus: 'pending', fields: Object.keys(q), at: FieldValue.serverTimestamp() })
    return json({ ok: true, id, paperId, number })
  }

  // Approve / reject / reset many questions at once. Approval still runs the validator per question.
  if (route === '/questions/bulk' && method === 'POST') {
    const { ids = [], reviewStatus } = await request.json()
    if (!['approved', 'rejected', 'pending'].includes(reviewStatus)) return json({ error: 'bad status' }, 400)
    if (!Array.isArray(ids) || !ids.length || ids.length > 300) return json({ error: 'Select 1-300 questions' }, 400)
    const { FieldValue } = await import('firebase-admin/firestore')
    const refs = ids.map(id => db.collection('questions').doc(String(id)))
    const snaps = await db.getAll(...refs)
    const skipped = []
    const b = db.batch()
    let done = 0
    snaps.forEach((s, i) => {
      if (!s.exists) return skipped.push({ id: ids[i], errors: ['not found'] })
      if (reviewStatus === 'approved') { const v = validateNeetQuestion(s.data()); if (!v.ok) return skipped.push({ id: ids[i], errors: v.errors }) }
      b.set(refs[i], { reviewStatus, verified: reviewStatus === 'approved', reviewedBy: email, reviewedAt: FieldValue.serverTimestamp() }, { merge: true })
      done++
    })
    if (done) await b.commit()
    await db.collection('reviewLog').add({ questionId: `${done} questions`, by: email, action: 'bulk', reviewStatus, fields: [], at: FieldValue.serverTimestamp() })
    return json({ ok: true, done, skipped })
  }

  // Student test results (admin only). tests/{id} is written by /api/test/submit.
  if (route === '/results' && method === 'GET') {
    const snap = await db.collection('tests').orderBy('completedAt', 'desc').limit(500)
      .select('userId', 'userName', 'examType', 'score', 'maxScore', 'rawCorrect', 'rawWrong', 'rawAttempted', 'accuracy', 'totalQuestions', 'timeTaken', 'completedAt', 'expectedRank').get()
    const tests = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    const uids = [...new Set(tests.map(t => t.userId).filter(Boolean))]
    const users = {}
    for (let i = 0; i < uids.length; i += 300) {
      const docs = await db.getAll(...uids.slice(i, i + 300).map(u => db.collection('users').doc(String(u))))
      for (const u of docs) if (u.exists) { const x = u.data(); users[u.id] = { name: x.name || '', phone: x.phone || '', email: x.email || '', city: x.city || '' } }
    }
    return json({ tests: tests.map(t => ({ ...t, student: users[t.userId] || null })) })
  }

  // One test: section scores + every question the student saw (answer, key, time, changes).
  if (route === '/result' && method === 'GET') {
    const id = new URL(request.url).searchParams.get('id')
    if (!id) return json({ error: 'id required' }, 400)
    const snap = await db.collection('tests').doc(id).get()
    if (!snap.exists) return json({ error: 'Test not found' }, 404)
    const t = snap.data()
    const u = t.userId ? await db.collection('users').doc(String(t.userId)).get() : null
    const tel = t.telemetry || []
    const rows = (t.questions || []).map((q, i) => {
      const m = tel[i] || {}, a = (t.answers || {})[i]
      const attempted = a !== undefined && a !== null && a !== ''
      return {
        n: i + 1, id: q.pyqId || q.id, section: q.sectionId || q.section || '', topic: q.topic || q.unit || '',
        chosen: attempted ? Number(a) : null, key: q.correctAnswer ?? null,
        result: !attempted ? 'skipped' : Number(a) === Number(q.correctAnswer) ? 'correct' : 'wrong',
        timeSec: m.timeSpentSec ?? q._timeSpent ?? null, changes: m.answerChangeCount ?? (q._answerChanges || []).length, order: m.attemptOrder ?? q._attemptOrder ?? null,
      }
    })
    const { questions, answers, telemetry, ...summary } = t
    return json({ test: { id, ...summary, student: u?.exists ? u.data() : null }, rows })
  }

  // Recent activity (edits, approvals, rejections, uploads).
  if (route === '/log' && method === 'GET') {
    const snap = await db.collection('reviewLog').orderBy('at', 'desc').limit(150).get()
    const log = snap.docs.map(d => { const x = d.data(); return { id: d.id, ...x, at: x.at?.toDate?.().toISOString() || null } })
    return json({ log })
  }

  // Upload a paper as JSON: { paperId, exam, year, questions:[{question, options[4], correctAnswer(0-3), ...}] }
  // Uploaded questions always start as "pending" and must be approved by a reviewer.
  if (route === '/import' && method === 'POST') {
    const body = await request.json()
    const exam = String(body.exam || 'neet').toLowerCase()
    const year = Number(body.year) || null
    const paperId = String(body.paperId || `${exam}-${year}`).toLowerCase().replace(/[^a-z0-9-]/g, '-')
    const list = Array.isArray(body.questions) ? body.questions : []
    if (!list.length) return json({ error: 'No questions in file' }, 400)
    if (list.length > 500) return json({ error: 'Max 500 questions per upload' }, 400)
    const problems = []
    const docs = list.map((q, i) => {
      const number = Number(q.number) || i + 1
      const d = { ...clean(q), number, year, exam, paperId, id: `${paperId}-${number}`, source: 'upload', verified: false, reviewStatus: 'pending', uploadedBy: email }
      if (exam === 'neet') { const v = validateNeetQuestion(d); if (!v.ok) problems.push({ number, errors: v.errors }) }
      else if (!d.question || !Array.isArray(d.options) || d.options.length < 2) problems.push({ number, errors: ['question and options required'] })
      return d
    })
    if (body.dryRun) return json({ paperId, count: docs.length, problems, preview: docs.slice(0, 3) })
    if (problems.length && !body.force) return json({ error: `${problems.length} questions have problems`, problems }, 400)
    const { FieldValue } = await import('firebase-admin/firestore')
    for (let i = 0; i < docs.length; i += 400) {
      const b = db.batch()
      docs.slice(i, i + 400).forEach(d => b.set(db.collection('questions').doc(d.id), { ...d, updatedAt: FieldValue.serverTimestamp() }, { merge: true }))
      await b.commit()
    }
    await db.collection('papers').doc(paperId).set({ exam, year, count: docs.length, source: 'upload', uploadedBy: email, importedAt: FieldValue.serverTimestamp() }, { merge: true })
    await db.collection('reviewLog').add({ questionId: paperId, by: email, action: 'uploaded', reviewStatus: null, fields: [`${docs.length} questions`], at: FieldValue.serverTimestamp() })
    return json({ ok: true, paperId, count: docs.length, problems })
  }

  return json({ error: 'Not found' }, 404)
}

export const GET = handle
export const POST = handle
