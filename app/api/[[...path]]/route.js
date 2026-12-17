import { NextResponse } from 'next/server'
import { v4 as uuid } from 'uuid'
import { getQuestionsForExam, getCountForExam } from '@/lib/questions'
import { predictRank } from '@/lib/rankPredictor'
import { generateExpectedQuestions, generateStudyPlan, solveDoubt, generateSectionQuestions, generateSingleQuestion, generatePerformanceAnalysis, generateForecastQuestions } from '@/lib/gemini'
import { getAdmin } from '@/lib/firebase-admin'
import { SEED_QUESTIONS, runSeed } from '@/lib/seedQuestions'
import { sendWhatsApp } from '@/lib/twilio'
import { getExam } from '@/lib/examConfig'

function cors(res) {
  res.headers.set('Access-Control-Allow-Origin', process.env.CORS_ORIGINS || '*')
  res.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
  res.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  return res
}
function ok(data) { return cors(NextResponse.json(data)) }
function err(message, status = 400) { return cors(NextResponse.json({ error: message }, { status })) }

// Today's NEET question of the day (same for everyone on a date).
function qotdNeetId(bank) {
  const usable = bank.filter(q => q.type !== 'numerical' && !q.imageFull && Array.isArray(q.options) && q.options.length === 4)
  if (!usable.length) return null
  let h = 0
  for (const c of new Date().toISOString().slice(0, 10) + 'neet') h = (h * 31 + c.charCodeAt(0)) >>> 0
  return usable[h % usable.length].id
}

export async function OPTIONS() { return cors(new NextResponse(null, { status: 200 })) }

const CLASSES = ['Class 9', 'Class 10', 'Class 11', 'Class 12', 'Graduated']
const EXAMS = ['upsc', 'neet', 'jee', 'jkpsc', 'jkssb', 'banking', 'ssc']
// Only exams that have real papers loaded.
// Only NEET has a question bank right now. JEE/SSC stay closed until their papers are added
// (otherwise every question is generated live by AI, which is slow and unreliable).
const TEST_EXAMS = ['neet']
const EXAM_LABELS = { upsc: 'UPSC', neet: 'NEET', jee: 'JEE', jkpsc: 'JKPSC', jkssb: 'JKSSB', banking: 'Banking', ssc: 'SSC' }

const memorySessionStore = new Map()

// Teacher edits made in /admin (figure, fixed answer, explanation) live in Firestore
// questions/{id}. Merge them over the bundled PYQ; cached for 60 s per question.
const overrideCache = new Map()
async function reviewedOverride(id) {
  if (!id) return {}
  const hit = overrideCache.get(id)
  if (hit && Date.now() - hit.t < 60_000) return hit.v
  let v = {}
  try {
    const { db, enabled } = await getAdmin()
    if (enabled) {
      const d = await db.collection('questions').doc(String(id)).get()
      if (d.exists) {
        const x = d.data()
        for (const k of ['question', 'options', 'correctAnswer', 'explanation', 'topic', 'image', 'imageCaption']) if (x[k] !== undefined) v[k] = x[k]
        if (x.reviewStatus) { v.reviewStatus = x.reviewStatus; v.verified = x.reviewStatus === 'approved' }
      }
    }
  } catch (e) { console.error('[override]', e?.message) }
  overrideCache.set(id, { t: Date.now(), v })
  return v
}

function escapeXml(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;') }

function twimlReply(msg) {
  const twiml = `<?xml version="1.0" encoding="UTF-8"?><Response><Message>${escapeXml(msg)}</Message></Response>`
  return cors(new NextResponse(twiml, { status: 200, headers: { 'Content-Type': 'text/xml' } }))
}

async function whatsappWebhook(request) {
  try {
    const formData = await request.formData()
    const rawFrom = formData.get('From') || formData.get('from') || ''
    const from = String(rawFrom).replace('whatsapp:', '').trim() || 'unknown'
    const body = (formData.get('Body') || formData.get('body') || '').toString().trim()
    console.log('[whatsapp] from:', from, 'body:', body)
    if (!from || from === 'unknown') return err('missing From')

    const { db, enabled } = await getAdmin()
    const upper = body.toUpperCase()
    const lower = body.toLowerCase()
    const num = parseInt(body, 10)

    if (upper === 'STOP' || upper === 'UNSUBSCRIBE') {
      if (enabled && db) {
        try { await db.collection('optOut').doc(from).set({ phone: from, optedOutAt: new Date().toISOString() }) } catch {}
      }
      return twimlReply('You have been unsubscribed from EduBridge messages. Reply START anytime to begin again.')
    }

    if (upper === 'HELP') {
      return twimlReply('EduBridge India Help. Commands: RESTART to start over. STOP to unsubscribe. Or just reply to the current question to continue.')
    }

    if (enabled && db) {
      try {
        const optSnap = await db.collection('optOut').doc(from).get()
        if (optSnap.exists && upper !== 'START') {
          return cors(new NextResponse('', { status: 200, headers: { 'Content-Type': 'text/xml' } }))
        }
        if (optSnap.exists && upper === 'START') {
          try { await db.collection('optOut').doc(from).delete() } catch {}
        }
      } catch {}
    }

    let session = { phone: from, step: 1, surveyData: {}, completed: false }
    if (enabled && db) {
      try {
        const snap = await db.collection('whatsappSessions').doc(from).get()
        console.log('[session] exists:', snap.exists, 'step:', snap.exists ? snap.data()?.step : 'N/A')
        if (snap.exists) session = { ...session, ...snap.data() }
      } catch (e) {
        console.error('[session] read error:', e?.message)
      }
    } else if (memorySessionStore.has(from)) {
      session = { ...session, ...memorySessionStore.get(from) }
    }
    console.log('[session] current step:', session.step)

    if (upper === 'RESTART') {
      session = { phone: from, step: 1, surveyData: {}, completed: false }
    }

    if (session.completed && (upper === 'HI' || upper === 'START')) {
      session = { phone: from, step: 1, surveyData: {}, completed: false }
    }

    const updateSession = (nextStep, dataUpdate = {}) => {
      session = { ...session, step: nextStep, surveyData: { ...session.surveyData, ...dataUpdate }, lastMessageAt: Date.now() }
    }

    const reprompt = () => 'Please choose from the options above. Reply with the number of your choice. (Type HELP for commands.)'

    let msg = ''

    switch (session.step) {
      case 1:
        msg = 'Welcome to EduBridge India! 🎓 I am your personal exam prep assistant. Let us set up your profile in 2 minutes. What is your name?'
        updateSession(2)
        break

      case 2:
        if (body.length < 2) { msg = 'Please tell me your full name.'; break }
        msg = `Nice to meet you ${body}! Which state are you from?`
        updateSession(3, { name: body })
        break

      case 3:
        msg = `Which class are you in? Reply with a number:\n1. Class 9\n2. Class 10\n3. Class 11\n4. Class 12\n5. Graduated`
        updateSession(4, { state: body })
        break

      case 4:
        if (num >= 1 && num <= 5) {
          msg = `Which exam are you preparing for? Reply with a number:\n1. UPSC\n2. NEET\n3. JEE\n4. JKPSC\n5. JKSSB\n6. Banking\n7. SSC`
          updateSession(5, { class: CLASSES[num - 1] })
        } else { msg = reprompt() }
        break

      case 5:
        if (num >= 1 && num <= 7) {
          msg = 'How many hours do you study per day? (Reply with a number like 3 or 5)'
          updateSession(6, { examType: EXAMS[num - 1] })
        } else { msg = reprompt() }
        break

      case 6:
        if (!isNaN(num) && num > 0 && num <= 24) {
          msg = 'How many months have you been preparing for this exam?'
          updateSession(7, { studyHoursPerDay: num })
        } else { msg = 'Please reply with a number between 1 and 24. (Type HELP for commands.)' }
        break

      case 7:
        if (!isNaN(num) && num >= 0) {
          msg = 'Have you attempted this exam before? Reply YES or NO'
          updateSession(8, { preparationMonths: num })
        } else { msg = 'Please reply with a number (e.g. 6). (Type HELP for commands.)' }
        break

      case 8:
        if (lower === 'yes' || lower === 'y') {
          msg = 'What was your score or rank in your last attempt?'
          updateSession(9, { previousAttempt: true })
        } else if (lower === 'no' || lower === 'n') {
          const exam = session.surveyData.examType || 'your exam'
          msg = `What is your biggest weak area in ${EXAM_LABELS[exam] || exam}? For example: History, Organic Chemistry, Calculus — just type it.`
          updateSession(10, { previousAttempt: false, previousScore: null })
        } else { msg = 'Please reply with YES or NO. (Type HELP for commands.)' }
        break

      case 9: {
        const exam = session.surveyData.examType || 'your exam'
        msg = `What is your biggest weak area in ${EXAM_LABELS[exam] || exam}? For example: History, Organic Chemistry, Calculus.`
        updateSession(10, { previousScore: body })
        break
      }

      case 10:
        msg = 'Last question! Are you taking coaching or self-studying? Reply:\n1. Coaching\n2. Self-study'
        updateSession(11, { weakArea: body })
        break

      case 11:
        if (num === 1 || num === 2) {
          session.surveyData.coachingOrSelf = num === 1 ? 'Coaching' : 'Self-study'
          session.completed = true
          if (enabled && db) {
            const userDoc = { uid: `wa-${from}`, phone: from, ...session.surveyData, createdAt: new Date().toISOString(), role: 'student' }
            try { await db.collection('users').doc(userDoc.uid).set(userDoc, { merge: true }) } catch {}
          }
          const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
          const magicLink = `${appUrl}/login?source=whatsapp&phone=${encodeURIComponent(from)}`
          msg = `✨ Your profile is ready, ${session.surveyData.name || ''}!\n\nClick this link to access your free dashboard, mock test, and expected rank:\n${magicLink}\n\nYour details are already saved — just verify your number with OTP. Good luck! 🚀`
          if (enabled && db) {
            try {
              await db.collection('scheduledNudges').doc(`${from}-${Date.now()}`).set({
                phone: from, runAt: Date.now() + 30 * 60 * 1000,
                message: `Did you create your account? Click here: ${magicLink}`,
                status: 'scheduled', createdAt: new Date().toISOString(),
              })
            } catch {}
          }
        } else {
          msg = 'Please reply with 1 (Coaching) or 2 (Self-study). (Type HELP for commands.)'
        }
        break

      default:
        msg = 'Welcome back! Reply RESTART to start over, or HELP for commands.'
        break
    }

    const sessionToSave = {
      phone: from,
      step: Number(session.step) || 1,
      surveyData: session.surveyData || {},
      completed: Boolean(session.completed) || false,
      lastMessageAt: Date.now(),
    }

    if (enabled && db) {
      try { await db.collection('whatsappSessions').doc(from).set(sessionToSave, { merge: true }) } catch (e) { console.error('[session] save error:', e?.message) }
    } else {
      memorySessionStore.set(from, sessionToSave)
    }

    return twimlReply(msg)
  } catch (e) {
    console.error('[whatsapp] error', e)
    return err('webhook failed', 500)
  }
}

async function buildCoachingStats(examType) {
  const { db, enabled } = await getAdmin()
  const cutoffMap = { upsc: 54, neet: 50, jee: 50, jkpsc: 50, jkssb: 50, ssc: 55, banking: 50 }
  const cutoffPct = cutoffMap[examType] || 50
  if (enabled && db) {
    try {
      const usersSnap = await db.collection('users').where('examType', '==', examType).limit(500).get()
      const users = usersSnap.docs.map(d => d.data())
      if (users.length) {
        const realLeads = users.map(u => ({ id: u.uid, name: u.name || 'Anon', phone: u.phone || '—', state: u.state || '—', examType: u.examType, class: u.class, avgScore: u.avgScore || 0, testsTaken: u.testsTaken || 0, unacademyClicks: u.unacademyClicks || 0, weakAreas: u.weakAreas || [], intent: u.intentScore || 0, lastActive: u.lastActive || u.createdAt }))
        return synthesizeAround(examType, cutoffPct, realLeads)
      }
    } catch (e) { console.error('[coachingStats] firestore', e?.message) }
  }
  return synthesizeAround(examType, cutoffPct, [])
}

function synthesizeAround(examType, cutoffPct, realLeads) {
  const names = ['Aarav Sharma','Saima Bhat','Rohan Mehta','Priya Iyer','Faisal Ahmad','Nidhi Patel','Vikram Singh','Anjali Verma','Karan Joshi','Meera Nair','Tariq Khan','Pooja Reddy','Imran Ali','Diya Kapoor','Aaqib Lone','Ravi Kumar','Shruti Gupta','Manish Yadav','Hina Wani','Sneha Pillai','Rayan Mir','Aditya Roy','Kavya Menon','Zaid Sheikh','Ananya Das']
  const states = ['Delhi','Maharashtra','Tamil Nadu','UP','Bihar','Jammu & Kashmir','Karnataka','West Bengal','Kerala','Rajasthan','Gujarat','MP']
  const weaks = { upsc: [['Environment','Economy'],['History','Geography'],['Polity','Current Affairs'],['Science & Tech'],['Geography','Economy']], neet: [['Organic Chemistry','Physics'],['Biology','Botany'],['Inorganic Chemistry'],['Physics','Modern Physics']], jee: [['Calculus','Algebra'],['Physics','Mechanics'],['Chemistry','Organic']], jkpsc: [['J&K History','Reasoning'],['English','GS']], jkssb: [['Maths','Reasoning'],['English','GK']], ssc: [['Quant','English'],['Reasoning','GK']], banking: [['Reasoning','Quant'],['English','Quant']] }
  const examWeak = weaks[examType] || weaks.upsc
  let synthetic = []
  for (let i = 0; i < 25; i++) {
    const score = Math.round(20 + Math.random() * 70)
    const tests = Math.floor(1 + Math.random() * 12)
    const clicks = Math.floor(Math.random() * 5)
    let intent = 0
    if (tests >= 3) intent += 20; else if (tests >= 1) intent += 10
    if (score < cutoffPct) intent += 30; else if (score < 50) intent += 20
    const active = Math.floor(Math.random() * 10); if (active >= 7) intent += 15; else if (active >= 3) intent += 8
    if (clicks >= 1) intent += 20
    intent += 15
    intent = Math.min(100, intent)
    synthetic.push({ id: `s${i+1}`, name: names[i%names.length], phone: `9${Math.floor(800000000+Math.random()*199999999)}`, state: states[i%states.length], examType, class: ['Class 11','Class 12','Graduated'][i%3], avgScore: score, testsTaken: tests, unacademyClicks: clicks, weakAreas: examWeak[i%examWeak.length], intent, lastActive: new Date(Date.now()-Math.random()*4*86400000).toISOString() })
  }
  const allLeads = [...realLeads, ...synthetic].sort((a,b) => b.intent-a.intent)
  const highIntent = allLeads.filter(l=>l.intent>=75).length
  const medIntent = allLeads.filter(l=>l.intent>=50&&l.intent<75).length
  const warming = allLeads.filter(l=>l.intent>=25&&l.intent<50).length
  const cold = allLeads.filter(l=>l.intent<25).length
  const avgScore = Math.round(allLeads.reduce((s,l)=>s+l.avgScore,0)/Math.max(1,allLeads.length))
  const courseClicks = allLeads.reduce((s,l)=>s+(l.unacademyClicks||0),0)
  const topicMap = {}
  allLeads.forEach(l=>(l.weakAreas||[]).forEach(t=>{topicMap[t]=topicMap[t]||{students:0,totalScore:0};topicMap[t].students++;topicMap[t].totalScore+=l.avgScore}))
  const weakAreas = Object.entries(topicMap).map(([topic,v])=>({topic,students:v.students,avg:Math.round(v.totalScore/v.students)})).sort((a,b)=>a.avg-b.avg).slice(0,6)
  const signupsDaily = Array.from({length:14},(_,i)=>({label:`${14-i}d`,count:20+Math.floor(Math.random()*60)+(i>10?30:0)}))
  const total = allLeads.length+380
  const funnel = [{label:'Registered (7d)',count:total},{label:'Took 1+ test',count:Math.round(total*0.62)},{label:'Saw recommendation',count:Math.round(total*0.46)},{label:'Clicked Unacademy',count:Math.round(total*0.18)},{label:'Enrolled (tracked)',count:Math.round(total*0.04)}]
  return { stats: { totalStudents:total, newToday:47+Math.floor(Math.random()*30), highIntent, mediumIntent:medIntent, warming, cold, avgScore, cutoffPct, courseClicks, clicksToday:Math.floor(courseClicks/7), conversionRate:Math.round((funnel[funnel.length-1].count/funnel[0].count)*1000)/10, funnel, intentBands:[{label:'High Intent',count:highIntent},{label:'Medium Intent',count:medIntent},{label:'Warming',count:warming},{label:'Cold',count:cold}], weakAreas, signupsDaily }, leads:allLeads.slice(0,50) }
}

async function handleRoute(request, { params }) {
  const { path = [] } = await params
  const route = `/${path.join('/')}`
  const method = request.method
  try {
    if (route === '/' || route === '/root') return ok({ message: 'EduBridge India API', ok: true })

    if (route === '/auth/send-otp' && method === 'POST') {
      const { phone } = await request.json()
      if (!phone) return err('phone required')
      console.log(`[auth] OTP requested for ${phone}`)
      return ok({ ok: true, mocked: true })
    }

    if (route === '/auth/verify-otp' && method === 'POST') {
      const { phone, otp } = await request.json()
      if (!phone || !otp || !/^\d{6}$/.test(otp)) return err('invalid OTP')
      const uid = `mock-${phone}`
      let profile = null
      try {
        const { db, enabled } = await getAdmin()
        if (enabled && db) {
          const snap = await db.collection('users').doc(uid).get()
          if (snap.exists) profile = snap.data()
          else {
            const q = await db.collection('users').where('phone', 'in', [phone, `+91${phone}`, `91${phone}`]).limit(1).get()
            if (!q.empty) profile = q.docs[0].data()
          }
        }
      } catch (e) { console.warn('[auth] profile lookup failed', e?.message) }
      return ok({ ok: true, uid: profile?.uid || uid, phone, profile })
    }

    if (route === '/user/profile' && method === 'POST') {
      const body = await request.json()
      const { db, enabled } = await getAdmin()
      if (enabled && db && body.uid) {
        await db.collection('users').doc(body.uid).set({ ...body, updatedAt: new Date().toISOString() }, { merge: true })
      }
      return ok({ ok: true })
    }

    if (route === '/test/questions' && method === 'GET') {
      const url = new URL(request.url)
      const examType = url.searchParams.get('examType') || 'upsc'
      // Never send answers or explanations to the browser.
      const questions = (await getQuestionsForExam(examType)).map(({ correctAnswer, explanation, acceptableAnswers, tolerance, ...q }) => q)
      return ok({ examType, count: questions.length, questions })
    }

    // ---- NEW: On-demand test START — returns test SHAPE only, no questions ----
    // The frontend calls this once when the student clicks "Start Test".
    // It gets back the exam metadata + section list (with counts/types) so it
    // knows the structure, then calls /test/question one at a time as the
    // student progresses via Save & Next. This is what avoids generating
    // every question (and burning AI credits) upfront.
    if (route === '/test/start' && method === 'POST') {
      const { examType = 'upsc', userId = null, year = null, localTestCount = 0 } = await request.json()
      if (!TEST_EXAMS.includes(examType)) return err('This test is closed until real papers are added.', 403)
      const cfg = getExam(examType)
      const testId = uuid()
      // Which test number is this for the user? Stored server-side so it survives
      // logout / new device; falls back to the browser's count without Firestore.
      let testIndex = Math.max(0, Number(localTestCount) || 0)
      {
        const { db, enabled } = await getAdmin()
        if (enabled && db && userId && !year) {
          try {
            const ref = db.collection('users').doc(String(userId))
            testIndex = await db.runTransaction(async tx => {
              const snap = await tx.get(ref)
              const n = Number(snap.exists ? snap.data()?.testCounts?.[examType] : 0) || 0
              tx.set(ref, { testCounts: { [examType]: n + 1 } }, { merge: true })
              return Math.max(n, testIndex)
            })
          } catch (e) { console.warn('[test/start] testIndex fallback', e?.message) }
        }
      }
      // Real questions first: NEET tests are served from the PYQ bank.
      const { userSeed } = await import('@/lib/pyqBank')
      const pyqSeed = userId ? userSeed(userId) : Math.floor(Math.random() * 2 ** 31)
      const payload = {
        id: testId,
        testId,
        userId,
        examType,
        examName: cfg.name,
        durationMinutes: cfg.durationMinutes,
        maxScore: cfg.maxScore,
        totalCandidates: cfg.totalCandidates,
        marking: cfg.marking,
        hasNumerical: cfg.hasNumerical,
        hasOptional: cfg.hasOptional,
        sectionalTiming: cfg.sectionalTiming || false,
        sections: cfg.sections.map(s => ({
          id: s.id, name: s.name, subject: s.subject, optional: !!s.optional,
          attemptCount: s.attemptCount || null, type: s.type || 'mcq', count: s.count,
          sectionalMinutes: s.sectionalMinutes || null,
        })),
        startedAt: new Date().toISOString(),
        pyqSeed: examType === 'neet' ? pyqSeed : null,
        testIndex,
        pyqYear: examType === 'neet' && year ? String(year) : null,
        questionSource: examType === 'neet' ? (year ? `NEET ${year} paper` : 'NEET previous-year questions') : 'generated',
      }
      // JEE / SSC: serve a real paper - the one asked for, else a random loaded one.
      if (examType !== 'neet') {
        const { hasPaper, paperKeyForTest } = await import('@/lib/paperBank')
        const key = year ? String(year) : paperKeyForTest(examType, testIndex)
        if (key && hasPaper(examType, key)) {
          payload.pyqYear = key
          payload.questionSource = `${cfg.name} ${key} paper`
        }
      }
      const { db, enabled } = await getAdmin()
      if (enabled && db && userId) {
        try { await db.collection('generatedTests').doc(testId).set(payload) } catch (e) { console.error('[test/start] persist fail', e?.message) }
      }
      return ok(payload)
    }

    // ---- NEW: On-demand SINGLE QUESTION generation ----
    // Called every time the student clicks "Save & Next". Generates exactly
    // one question for the given section/position. This is the endpoint that
    // actually replaces bulk generation — one AI call per question the
    // student actually reaches, not per question in the whole paper.
    if (route === '/test/question' && method === 'POST') {
      const {
        examType = 'upsc',
        sectionId = null,
        questionNumber = 1,
        totalInSection = 10,
        seenTopics = [],
        recentTypes = [],
        pyqSeed = null,
        pyqYear = null,
        testIndex = 0,
      } = await request.json()

      if (!sectionId) return err('sectionId required')

      if (examType !== 'neet' && pyqYear) {
        const { pickPaperQuestion } = await import('@/lib/paperBank')
        const pq = pickPaperQuestion(String(pyqYear), sectionId, questionNumber)
        if (pq) return ok({ question: { ...pq, _sectionId: sectionId }, sectionId, questionNumber, totalInSection })
      }

      if (examType === 'neet') {
        const { pickPyq } = await import('@/lib/pyqBank')
        const offset = pyqYear ? 0 : (Number(testIndex) || 0) * (Number(totalInSection) || 45)
        const pyq = pickPyq(sectionId, questionNumber, pyqYear ? { seed: pyqSeed || 1, year: pyqYear, offset } : { seed: pyqSeed || 1, testIndex: Number(testIndex) || 0, total: Number(totalInSection) || 45 })
        if (pyq) {
          // Never send the answer or the explanation before submit.
          const { correctAnswer, explanation, acceptableAnswers, ...safe } = { ...pyq, ...(await reviewedOverride(pyq.pyqId || pyq.id)) }
          return ok({ question: { ...safe, _sectionId: sectionId }, sectionId, questionNumber, totalInSection })
        }
      }

      // Test questions come only from the JSON question bank, never from AI.
      return err('No question available in the question bank for this section.', 404)
    }

    // ---- LEGACY: bulk generation, kept for backward compatibility ----
    // Not used by the live mock-test flow anymore (that now uses
    // /test/start + /test/question above). Left here in case any other
    // feature still depends on getting a whole section in one call.
    if (route === '/test/generate' && method === 'POST') {
      return err('Bulk AI test generation is disabled. Tests use the question bank.', 410)
      const { examType = 'upsc', userId = null, seenTopics = [] } = await request.json()
      if (!TEST_EXAMS.includes(examType)) return err('This test is closed until real papers are added.', 403)
      const cfg = getExam(examType)
      const startedAt = Date.now()
      const sections = []
      for (const sec of cfg.sections) {
        const qs = await generateSectionQuestions(sec, { seenTopics })
        sections.push({ id: sec.id, name: sec.name, subject: sec.subject, optional: !!sec.optional, attemptCount: sec.attemptCount || null, type: sec.type || 'mcq', count: qs.length, questions: qs })
        await new Promise(r => setTimeout(r, 1000))
      }
      const allQuestions = sections.flatMap((s, sIdx) =>
        s.questions.slice(0, s.count).map((q) => ({ ...q, sectionId: s.id, sectionName: s.name, sectionIndex: sIdx, optional: q.optional || s.optional || false, subject: s.subject }))
      )
      const testId = uuid()
      const topicsAsked = Array.from(new Set(allQuestions.map(q => q.topic).filter(Boolean)))
      const payload = { id: testId, testId, userId, examType, examName: cfg.name, durationMinutes: cfg.durationMinutes, maxScore: cfg.maxScore, totalCandidates: cfg.totalCandidates, marking: cfg.marking, hasNumerical: cfg.hasNumerical, hasOptional: cfg.hasOptional, sectionalTiming: cfg.sectionalTiming || false, sections: sections.map(s => ({ id: s.id, name: s.name, subject: s.subject, optional: s.optional, attemptCount: s.attemptCount, type: s.type, count: s.count })), questions: allQuestions, topicsAsked, generatedInMs: Date.now() - startedAt, generatedAt: new Date().toISOString() }
      const { db, enabled } = await getAdmin()
      if (enabled && db && userId) {
        try {
          await db.collection('generatedTests').doc(testId).set(payload)
          await db.collection('users').doc(userId).collection('seenTopicsLog').doc(testId).set({ topicsAsked, examType, generatedAt: payload.generatedAt })
        } catch (e) { console.error('[generate] persist fail', e?.message) }
      }
      return ok(payload)
    }

    if (route === '/test/analyze' && method === 'POST') {
      const body = await request.json()
      const analysis = await generatePerformanceAnalysis(body)
      return ok(analysis)
    }
  if (route === '/test/analyze-question' && method === 'POST') {
  const {
    question,
    studentAnswer,
    examType = 'neet',
    timeSpent = null,
    answerChanges = [],
  } = await request.json()

  if (!question) return err('question required')

  const { detectCognitiveTrap } = await import('@/lib/cognitiveTraps')
  const { buildNcertUrl } = await import('@/lib/ncertMap')
  const { buildSketchfabUrl } = await import('@/lib/sketchfabMap')
  const { buildMolviewUrl } = await import('@/lib/molviewMap')
  const { getPhetSim } = await import('@/lib/phetMap')
  const { generateQuestionAnalysis } = await import('@/lib/gemini')

  const topic = question.topic || ''
  const subject = question.subject || (examType === 'neet' ? 'Biology' : '')

  const [trap, ncert, analysis] = await Promise.all([
    Promise.resolve(detectCognitiveTrap({ question, studentAnswer, timeSpent, answerChanges })),
    Promise.resolve(buildNcertUrl(topic)),
    generateQuestionAnalysis({ question, studentAnswer, examType, topic }),
  ])

  const sketchfab = subject.toLowerCase().includes('bio') || subject.toLowerCase().includes('chem')
    ? buildSketchfabUrl(topic)
    : null

  const molview = subject.toLowerCase().includes('chem')
    ? buildMolviewUrl(topic)
    : null

  const phet = subject.toLowerCase().includes('physics') || subject.toLowerCase() === 'physics'
    ? getPhetSim(topic)
    : null

  return ok({
    trap,
    ncert,
    sketchfab,
    molview,
    phet,
    analysis,
    topic,
  })
}

    if (route === '/test/forecast-questions' && method === 'POST') {
      const { examType = 'upsc', weakAreas = [], count = 20 } = await request.json()
      const questions = await generateForecastQuestions({ examType, weakAreas, count })
      return ok({ count: questions.length, questions })
    }

    if (route === '/test/submit' && method === 'POST') {
      const { examType, mode = 'exam', questions: clientQuestions, answers, timeTaken, userId, userName } = await request.json()
      if (!clientQuestions?.length) return err('questions required')
      let questions = clientQuestions
      let trapsFor = () => ''
      if (examType === 'neet') {
        // The browser never had the key: ignore any answer fields it sends and
        // fill them in here from Firestore (teacher fixes in questions/{id} win).
        const { getNeetAnswerKey, getExplanations, explanationText, labelOptions } = await import('@/lib/neetAnswers')
        let key
        try { key = await getNeetAnswerKey() } catch (e) { console.error('[submit] key', e?.message); return err('Grading is unavailable right now. Your answers are saved; please retry.', 503) }
        const ids = clientQuestions.map(q => String(q?.pyqId || q?.id || ''))
        const ex = await getExplanations(ids)
        trapsFor = (i, chosen) => {
          const w = (ex[ids[i]]?.wrong_options || []).find(o => Number(o.index) === Number(chosen))
          return w ? labelOptions(w.trap || w.why_wrong || '') : ''
        }
        questions = await Promise.all(clientQuestions.map(async (q, i) => {
          const { correctAnswer: _c, explanation: _e, acceptableAnswers: _a, tolerance: _t, ...rest } = q || {}
          const id = ids[i], ov = await reviewedOverride(id)
          const correctAnswer = Number.isInteger(ov.correctAnswer) ? ov.correctAnswer : key[id]
          const e = ex[id]
          return { ...rest, correctAnswer, explanation: ov.explanation || explanationText(e) }
        }))
      }
      const cfg = getExam(examType)
      const marking = cfg.marking || { correct: 1, wrong: 0, unattempted: 0 }
      let rawCorrect = 0, rawWrong = 0, rawAttempted = 0, score = 0
      const sectionScores = {}, topicScores = {}, weakAreas = []
      const optionalSectionCount = {}
      questions.forEach((q, i) => {
        const ans = answers[i]
        const isAttempted = ans !== undefined && ans !== null && ans !== ''
        const topic = q.topic || q.subject || q.sectionName || 'General'
        const section = q.sectionName || q.sectionId || topic
        sectionScores[section] ||= { correct: 0, wrong: 0, unattempted: 0, total: 0, score: 0 }
        topicScores[topic] ||= { correct: 0, total: 0 }
        sectionScores[section].total++
        topicScores[topic].total++
        let countsForScoring = true
        if (q.optional && q.sectionId) {
          const cap = (cfg.sections.find(s => s.id === q.sectionId)?.attemptCount) || 999
          optionalSectionCount[q.sectionId] ||= 0
          if (isAttempted) { optionalSectionCount[q.sectionId]++; if (optionalSectionCount[q.sectionId] > cap) countsForScoring = false }
        }
        if (!isAttempted) { sectionScores[section].unattempted++; return }
        rawAttempted++
        let isCorrect = false
        if (q.type === 'numerical' || typeof q.correctAnswer === 'number' && !Array.isArray(q.options)) {
          const got = Number(ans), target = Number(q.correctAnswer), tol = Number(q.tolerance ?? 0.01)
          if (!isNaN(got) && Math.abs(got - target) <= Math.max(tol, 0.005)) isCorrect = true
        } else {
          // NTA sometimes accepts more than one option (e.g. "3 or 4"); honour acceptableAnswers.
          const ok = Array.isArray(q.acceptableAnswers) ? q.acceptableAnswers.map(Number) : [Number(q.correctAnswer)]
          if (ok.includes(Number(ans))) isCorrect = true
        }
        if (isCorrect) {
          rawCorrect++; sectionScores[section].correct++; topicScores[topic].correct++
          if (countsForScoring) { score += marking.correct || 1; sectionScores[section].score += marking.correct || 1 }
        } else {
          rawWrong++; sectionScores[section].wrong++
          if (countsForScoring) { const w = (q.type === 'numerical' && cfg.marking?.numericalWrong !== undefined) ? cfg.marking.numericalWrong : (marking.wrong || 0); score += w; sectionScores[section].score += w }
        }
      })
      score = Math.max(0, Math.round(score * 100) / 100)
      Object.entries(topicScores).forEach(([topic, s]) => { if (s.total && s.correct / s.total < 0.5) weakAreas.push(topic) })
      const rank = predictRank({ examType, score, totalQuestions: cfg.maxScore || questions.length, sectionScores })
      const testId = uuid()
      const accuracy = rawAttempted ? Math.round((rawCorrect / rawAttempted) * 1000) / 10 : 0
      const record = { id: testId, testId, userId: userId || null, userName: userName || null, examType, score, maxScore: cfg.maxScore || (questions.length * (marking.correct || 1)), rawCorrect, rawWrong, rawAttempted, accuracy, totalQuestions: questions.length, timeTaken: timeTaken || 0, sectionScores, topicScores, weakAreas, expectedRank: { min: rank.rankMin, max: rank.rankMax, total: rank.totalCandidates, band: rank.band, message: rank.message, percentile: rank.percentile }, completedAt: new Date().toISOString() }
      const { db, enabled } = await getAdmin()
      // Per-question telemetry (cannot be rebuilt later): time, changes, order attempted, option chosen.
      const telemetry = questions.map((q, i) => {
        const ans = answers?.[i], attempted = ans !== undefined && ans !== null && ans !== ''
        return {
          position: i + 1, questionId: String(q.pyqId || q.id || ''), sectionId: q.sectionId || null,
          chosen: attempted ? (isNaN(Number(ans)) ? ans : Number(ans)) : null,
          correct: attempted ? Number(ans) === Number(q.correctAnswer) : null,
          timeSpentSec: Number(q._timeSpent) || 0,
          answerChangeCount: Array.isArray(q._answerChanges) ? q._answerChanges.length : 0,
          answerChanges: Array.isArray(q._answerChanges) ? q._answerChanges.slice(0, 50) : [],
          attemptOrder: Number(q._attemptOrder) || null,
          visited: q._visited !== false,
          confidence: ['sure', 'unsure', 'guess'].includes(q._confidence) ? q._confidence : null,
          answeredAtSec: Number.isFinite(Number(q._answeredAtSec)) && q._answeredAtSec !== null ? Number(q._answeredAtSec) : null,
        }
      })
      // Cognitive labels + fact sheet (lib/cognitive.mjs), computed here on the server.
      const cap = x => x ? String(x).charAt(0).toUpperCase() + String(x).slice(1) : ''
      const { buildFactSheet, labelAnswer, LABEL_TEXT } = await import('@/lib/cognitive.mjs')
      const cogAnswers = questions.map((q, i) => {
        const m = telemetry[i], chosen = m.chosen
        const changes = Array.isArray(q._answerChanges) ? q._answerChanges : []
        const first = changes.length ? changes[0].from : chosen
        return {
          id: m.questionId, subject: cap(q.section || q.sectionId) || q.sectionName || q.subject || 'General', chapter: q.chapter || q.unit || q.topic || 'General',
          status: chosen === null ? 'skipped' : m.correct ? 'correct' : 'wrong',
          visited: m.visited || chosen !== null, timeSec: m.timeSpentSec, confidence: mode === 'practice' ? m.confidence : null,
          firstChoiceCorrect: first !== null && first !== undefined && Number(first) === Number(q.correctAnswer),
          changes: m.answerChangeCount, chosenIndex: typeof chosen === 'number' ? chosen : null,
          ...(m.answeredAtSec !== null ? { answeredAtSec: m.answeredAtSec } : {}),
        }
      })
      const factSheet = buildFactSheet(cogAnswers)
      questions = questions.map((q, i) => {
        const label = labelAnswer(cogAnswers[i])
        const trap = cogAnswers[i].status === 'wrong' ? trapsFor(i, cogAnswers[i].chosenIndex) : ''
        return { ...q, label, labelText: LABEL_TEXT[label] || '', ...(trap ? { trap } : {}) }
      })
      telemetry.forEach((m, i) => { m.label = questions[i].label; m.firstChoiceCorrect = cogAnswers[i].firstChoiceCorrect; m.status = cogAnswers[i].status; m.chapter = cogAnswers[i].chapter; m.subject = cogAnswers[i].subject })
      record.mode = mode === 'practice' ? 'practice' : 'exam'
      record.factSheet = factSheet
      // Full explanations are not stored in the test doc: POST /test/explanation serves them one at a time.
      const stored = questions
      if (enabled && db) {
        try {
          await db.collection('tests').doc(testId).set({ ...record, questions: stored, answers, telemetry })
          await db.collection('testTelemetry').doc(testId).set({ testId, userId: userId || null, examType, completedAt: record.completedAt, timeTaken: timeTaken || 0, questions: telemetry })
        } catch (e) { console.error('[test] save failed', e?.message) }
      }
      return ok({ ...record, questions })
    }

    // Full explanation for ONE question of a SUBMITTED test, for the student who took it.
    // The test must exist in Firestore (it is written only at submit), the question must be
    // part of that attempt, and the caller must be the same user.
    if (route === '/test/explanation' && method === 'POST') {
      const { testId, idx, userId = null } = await request.json()
      if (!testId || !Number.isInteger(Number(idx))) return err('testId and idx required')
      const { db, enabled } = await getAdmin()
      if (!enabled || !db) return err('Explanations are unavailable right now.', 503)
      const snap = await db.collection('tests').doc(String(testId)).get()
      if (!snap.exists) return err('Test not found. Explanations are shown only after you submit.', 404)
      const t = snap.data()
      if ((t.userId || null) !== (userId || null)) return err('This is not your test.', 403)
      const q = (t.questions || [])[Number(idx)]
      if (!q) return err('Question is not part of this test.', 404)
      const id = String(q.pyqId || q.id || '')
      const { getExplanations, studentExplanation } = await import('@/lib/neetAnswers')
      const e = (await getExplanations([id]))[id]
      const chosen = (t.answers || {})[Number(idx)]
      return ok({ testId, idx: Number(idx), explanation: studentExplanation(e, chosen) })
    }

    // A student's past tests (summaries), newest first. Works on any device after login.
    if (route === '/test/history' && method === 'GET') {
      const uid = new URL(request.url).searchParams.get('uid')
      if (!uid) return err('uid required')
      const { db, enabled } = await getAdmin()
      if (!enabled || !db) return ok({ tests: [] })
      const snap = await db.collection('tests').where('userId', '==', uid).limit(200)
        .select('examType', 'score', 'maxScore', 'totalQuestions', 'rawCorrect', 'rawWrong', 'rawAttempted', 'accuracy', 'completedAt', 'expectedRank', 'mode').get()
      const tests = snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => String(b.completedAt).localeCompare(String(a.completedAt)))
      return ok({ tests })
    }

    // One submitted test, only for the student who took it.
    if (route.startsWith('/test/results/') && method === 'GET') {
      const id = route.split('/').pop()
      const uid = new URL(request.url).searchParams.get('uid') || null
      const { db, enabled } = await getAdmin()
      if (enabled && db) {
        const snap = await db.collection('tests').doc(id).get()
        if (snap.exists) {
          const { telemetry, ...t } = snap.data()
          if ((t.userId || null) !== uid) return err('This is not your test.', 403)
          return ok({ ...t, id })
        }
      }
      return err('not found', 404)
    }
    if (route === '/ai/expected-topics' && method === 'POST') {
      const { examType = 'neet', weakArea = '' } = await request.json()
      const { generateExpectedTopics } = await import('@/lib/gemini')
      const topics = await generateExpectedTopics({ examType, weakArea })
      return ok({ topics })
    }

    if (route === '/ai/generate-questions' && method === 'POST') {
      const { examType = 'upsc', topics = [], count = 20 } = await request.json()
      const questions = await generateExpectedQuestions(examType, topics, count)
      return ok({ examType, count: questions.length, questions })
    }

    if (route === '/ai/study-plan' && method === 'POST') {
      const { examType = 'upsc', weakAreas = [], daysAvailable = 30, hoursPerDay = 4 } = await request.json()
      const plan = await generateStudyPlan(examType, weakAreas, daysAvailable, hoursPerDay)
      return ok(plan)
    }

    if (route === '/ai/doubt-solver' && method === 'POST') {
      const { question, examType = 'general' } = await request.json()
      if (!question) return err('question required')
      const answer = await solveDoubt(question, examType)
      return ok({ answer })
    }

    if (route === '/rank/predict' && method === 'POST') {
      const body = await request.json()
      return ok(predictRank(body))
    }

    if (route === '/whatsapp/webhook' && method === 'POST') return await whatsappWebhook(request)

    if (route === '/seed' && method === 'POST') {
      const url = new URL(request.url)
      const secret = url.searchParams.get('secret')
      if (process.env.SEED_SECRET && secret !== process.env.SEED_SECRET) return err('forbidden', 403)
      const { db, enabled } = await getAdmin()
      if (!enabled || !db) return ok({ ok: false, message: 'Firestore not configured; would seed ' + SEED_QUESTIONS.length + ' questions.' })
      const result = await runSeed(db)
      return ok({ ok: true, ...result })
    }

    if (route === '/conversions/log' && method === 'POST') {
      const body = await request.json()
      const id = uuid()
      const { db, enabled } = await getAdmin()
      if (enabled && db) { try { await db.collection('conversions').doc(id).set({ ...body, id, loggedAt: new Date().toISOString() }) } catch (e) { console.error('[conv] save fail', e?.message) } } else { console.log('[conversions:mock]', body) }
      return ok({ ok: true, id })
    }

    if (route === '/coaching/login' && method === 'POST') {
      const { email, secret } = await request.json()
      const expected = process.env.PARTNER_SECRET
      if (expected && expected !== 'REPLACE_WITH_PARTNER_SECRET' && secret !== expected) return err('invalid partner key', 401)
      const partnerName = String(email || '').includes('unacademy') ? 'Unacademy' : (String(email || '').split('@')[1] || 'Partner').replace(/\.com$/, '')
      const token = uuid()
      return ok({ ok: true, partner: { name: partnerName, email, examType: 'upsc' }, token })
    }

    if (route === '/coaching/stats' && method === 'GET') {
      const url = new URL(request.url)
      const examType = (url.searchParams.get('examType') || 'upsc').toLowerCase()
      const { stats, leads } = await buildCoachingStats(examType)
      return ok({ examType, stats, leads })
    }

    if (route === '/leads/export' && method === 'GET') {
      const url = new URL(request.url)
      const secret = url.searchParams.get('secret') || ''
      const expected = process.env.PARTNER_SECRET
      if (expected && expected !== 'REPLACE_WITH_PARTNER_SECRET' && secret !== expected) return err('forbidden', 403)
      const examType = (url.searchParams.get('examType') || 'upsc').toLowerCase()
      const { leads } = await buildCoachingStats(examType)
      const headers = ['id','name','phone','state','examType','class','avgScore','testsTaken','unacademyClicks','weakAreas','intent','lastActive']
      const escape = (v) => { const s = String(v ?? ''); return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g,'""')}"` : s }
      const csv = [headers.join(',')].concat(leads.map(l => headers.map(h => escape(Array.isArray(l[h]) ? l[h].join('; ') : l[h])).join(','))).join('\n')
      return cors(new NextResponse(csv, { status: 200, headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="edubridge-leads-${examType}.csv"` } }))
    }

    if (route === '/intent/score' && method === 'POST') {
      const body = await request.json()
      const { computeIntent, intentBand } = await import('@/lib/intentScore')
      const score = computeIntent(body.profile || {}, body.stats || {})
      return ok({ score, band: intentBand(score) })
    }

    if (route === '/coaching/recommend' && method === 'POST') {
      const { examType = 'upsc', weakAreas = [] } = await request.json()
      const { recommendForWeakAreas } = await import('@/lib/coachingRecommendations')
      const recs = recommendForWeakAreas(examType, weakAreas).slice(0, 3)
      return ok({ count: recs.length, recommendations: recs })
    }

    if (route === '/notifications/schedule' && method === 'POST') {
      const body = await request.json()
      const id = uuid()
      const { db, enabled } = await getAdmin()
      if (enabled && db) { try { await db.collection('notifications').doc(id).set({ ...body, id, status: 'scheduled', createdAt: new Date().toISOString() }) } catch (e) { console.error('[notif] save fail', e?.message) } } else { console.log('[notifications:mock] scheduled', body) }
      if (body.phone) { try { await sendWhatsApp(body.phone, body.message || 'You will hear from EduBridge in 24 hours — reply STOP to opt out.') } catch {} }
      return ok({ ok: true, id })
    }

    if (route === '/ai/doubt-solver-related' && method === 'POST') {
      const { topic = '', examType = 'general', count = 3 } = await request.json()
      const qs = await generateForecastQuestions({ examType, weakAreas: topic ? [topic] : [], count })
      return ok({ count: qs.length, questions: qs })
    }

    if (route === '/partnerships/request' && method === 'POST') {
      const body = await request.json()
      const id = uuid()
      const { db, enabled } = await getAdmin()
      if (enabled && db) { try { await db.collection('partnershipRequests').doc(id).set({ ...body, id, status: 'new', requestedAt: new Date().toISOString() }) } catch (e) { console.error('[partnership]', e?.message) } } else { console.log('[partnerships:mock]', body) }
      if (body.phone) { try { await sendWhatsApp(body.phone, `Thank you ${body.contactName || ''} from ${body.instituteName || ''}! Your EduBridge partnership request has been received. Our team will reach out within 24 hours.`) } catch {} }
      return ok({ ok: true, id })
    }

    if (route === '/notifications/optout' && method === 'POST') {
      const { phone } = await request.json()
      if (!phone) return err('phone required')
      const { db, enabled } = await getAdmin()
      if (enabled && db) { try { await db.collection('optOut').doc(phone).set({ phone, optedOutAt: new Date().toISOString() }) } catch {} } else { console.log('[optout:mock]', phone) }
      return ok({ ok: true })
    }

    if (route === '/conversions/free-trial-eligible' && method === 'POST') {
      const { recentScores = [], cutoff = 50 } = await request.json()
      const subCutoff = recentScores.filter(s => s < cutoff)
      const eligible = subCutoff.length >= 3
      return ok({ eligible, subCutoffCount: subCutoff.length, message: eligible ? `You have taken ${recentScores.length} tests and are ${Math.round(cutoff - (recentScores[0] || 0))}% below cutoff. Students who join Unacademy at this stage improve by an average of 31 marks in 45 days.` : null })
    }

    if (route === '/conversion/counselor-request' && method === 'POST') {
      const body = await request.json()
      const id = uuid()
      const { db, enabled } = await getAdmin()
      if (enabled && db) { try { await db.collection('counselorRequests').doc(id).set({ ...body, id, status: 'pending', requestedAt: new Date().toISOString() }) } catch {} } else { console.log('[counselor:mock]', body) }
      if (body.phone) { try { await sendWhatsApp(body.phone, 'A counselor from EduBridge will call you within 24 hours. Reply STOP to opt out.') } catch {} }
      return ok({ ok: true, id })
    }

    if (route === '/conversion/intervention-log' && method === 'POST') {
      const body = await request.json()
      const id = uuid()
      const { db, enabled } = await getAdmin()
      if (enabled && db) { try { await db.collection('interventions').doc(id).set({ ...body, id, loggedAt: new Date().toISOString() }) } catch {} } else { console.log('[intervention:mock]', body) }
      return ok({ ok: true, id })
    }

    if (route === '/conversion/social-feed' && method === 'GET') {
      const url = new URL(request.url)
      const examType = (url.searchParams.get('examType') || 'upsc').toLowerCase()
      const cities = ['Delhi','Mumbai','Lucknow','Patna','Jaipur','Hyderabad','Chennai','Kolkata','Bhopal','Pune','Ahmedabad','Indore','Srinagar','Jammu','Bengaluru','Chandigarh','Surat','Nagpur']
      const scoreMap = { upsc: [80,165], neet: [320,640], jee: [120,275], jkpsc: [55,105], jkssb: [45,90], ssc: [110,180], banking: [55,92] }
      const [lo, hi] = scoreMap[examType] || [50, 150]
      const actions = [(s) => `scored ${s} in ${examType.toUpperCase()} mock just now.`, () => `joined an Unacademy free trial 2 minutes ago.`, () => `took the Topper Gap Analysis report.`, (s) => `completed a full-length ${examType.toUpperCase()} mock — ${s} marks.`, () => `unlocked the Blind Spot Report.`]
      const items = Array.from({ length: 10 }, (_, i) => { const city = cities[Math.floor(Math.random()*cities.length)]; const s = Math.floor(lo+Math.random()*(hi-lo)); const a = actions[Math.floor(Math.random()*actions.length)](s); const m = Math.floor(Math.random()*60); return { city, action: a, time: m === 0 ? 'just now' : `${m} min ago` } })
      return ok({ items })
    }

    if (route === '/ai/qotd/check' && method === 'POST') {
      const { id, answer } = await request.json()
      const { PYQ_BANK } = await import('@/lib/pyqBank')
      if (!id || !PYQ_BANK.some(q => q.id === id)) return err('unknown question', 404)
      // Only today's question can be checked; otherwise this route would reveal the whole key.
      if (id !== qotdNeetId(PYQ_BANK)) return err('Only today\'s question can be checked.', 403)
      const { getNeetAnswerKey, getExplanations, explanationText } = await import('@/lib/neetAnswers')
      let key
      try { key = await getNeetAnswerKey() } catch { return err('unavailable', 503) }
      const ov = await reviewedOverride(id)
      const correctAnswer = Number.isInteger(ov.correctAnswer) ? ov.correctAnswer : key[id]
      const e = (await getExplanations([id]))[id]
      return ok({ id, correct: Number(answer) === correctAnswer, correctAnswer, explanation: ov.explanation || explanationText(e) })
    }

    if (route === '/ai/qotd' && method === 'GET') {
      const url = new URL(request.url)
      const examType = (url.searchParams.get('examType') || 'upsc').toLowerCase()
      const seedDay = new Date().toISOString().slice(0, 10)
      const bank = { upsc: { question: 'Which committee recommended GST in India?', options: ['Kelkar Committee','Raja Chelliah Committee','Vijay Kelkar Committee on FRBM','L.K. Jha Committee'], correctAnswer: 0, explanation: 'The Kelkar Committee (2003) is widely credited with the conceptual blueprint of GST in India.', topic: 'Economy' }, neet: { question: 'Which hormone is secreted by alpha cells of the islets of Langerhans?', options: ['Insulin','Glucagon','Somatostatin','Gastrin'], correctAnswer: 1, explanation: 'Alpha cells secrete glucagon; beta cells secrete insulin.', topic: 'Human Physiology' }, jee: { question: 'The escape velocity from the surface of Earth is approximately:', options: ['7.9 km/s','11.2 km/s','15.0 km/s','22.4 km/s'], correctAnswer: 1, explanation: 'Escape velocity v = sqrt(2gR) ≈ 11.2 km/s.', topic: 'Gravitation' }, jkpsc: { question: 'The Treaty of Amritsar (1846) was signed between:', options: ['British and Sikhs','British and Dogras','British and Mughals','Sikhs and Dogras'], correctAnswer: 1, explanation: 'Signed between East India Company and Maharaja Gulab Singh.', topic: 'J&K History' }, jkssb: { question: 'The largest district by area in J&K is:', options: ['Kishtwar','Doda','Kupwara','Anantnag'], correctAnswer: 0, explanation: 'Kishtwar is the largest district by area in J&K.', topic: 'Geography' }, ssc: { question: 'If 2x + 3y = 12 and 3x + 2y = 13, then x + y =', options: ['3','4','5','6'], correctAnswer: 2, explanation: 'Adding both: 5x + 5y = 25 ⇒ x + y = 5.', topic: 'Algebra' }, banking: { question: 'CRR is the percentage of:', options: ['Total deposits with RBI','Demand deposits with RBI','Net Demand and Time Liabilities (NDTL) with RBI','Time deposits with RBI'], correctAnswer: 2, explanation: 'CRR is the portion of NDTL that banks must maintain as cash with the RBI.', topic: 'Banking' } }
      // Real exam question of the day: same for everyone on a date, from the official bank
      const pool = examType === 'neet'
        ? (await import('@/lib/pyqBank')).PYQ_BANK
        : (await import('@/lib/paperBank')).allPaperQuestions(examType)
      const usable = pool
        .filter(q => q.type !== 'numerical' && !q.imageFull && Array.isArray(q.options) && q.options.length === 4 && (examType === 'neet' || q.explanation !== undefined))
      if (usable.length) {
        let h = 0
        for (const c of seedDay + examType) h = (h * 31 + c.charCodeAt(0)) >>> 0
        const q = examType === 'neet' ? usable.find(x => x.id === qotdNeetId(usable)) || usable[h % usable.length] : usable[h % usable.length]
        const M = { jan: 'Jan', feb: 'Feb', mar: 'Mar', apr: 'Apr', may: 'May', jun: 'Jun', jul: 'Jul', aug: 'Aug', sep: 'Sep', oct: 'Oct', nov: 'Nov', dec: 'Dec' }
        const pk = (q.paperKey || '').match(/^(jee|ssc)-(\d{4})-(\d{2})([a-z]{3})-(?:s|t)(\d)$/)
        const label = pk ?  `${pk[1] === 'jee' ? 'JEE Main' : 'SSC CGL'} ${pk[2]} · ${+pk[3]} ${M[pk[4]]} · Shift ${pk[5]}` : (q.sourceLabel || 'Official paper')
        const realExplanation = /^correct answer\s*:/i.test(q.explanation || '') ? '' : (q.explanation || '')
        const base = { question: q.question, options: q.options, topic: q.topic || q.subject || '', image: q.image || null, source: label }
        // NEET: the answer is revealed only through POST /ai/qotd/check, after the student picks.
        if (examType === 'neet') return ok({ date: seedDay, examType, question: { ...base, id: q.id, checkable: true } })
        return ok({ date: seedDay, examType, question: { ...base, correctAnswer: q.correctAnswer, explanation: realExplanation } })
      }
      return ok({ date: seedDay, examType, question: bank[examType] || bank.upsc })
    }

    if (route === '/ai/topic-detect' && method === 'POST') {
      const { text = '', examType = 'upsc' } = await request.json()
      const topicHints = { upsc: { 'gst|tax|fiscal|inflation|rbi|monetary|budget': 'Economy', 'polity|constitution|article|fundamental|amendment|parliament|judiciary': 'Polity', 'history|gandhi|nehru|mughal|british|colonial|revolt|1857|1947': 'History', 'climate|ecology|biodiversity|environment|pollution|wildlife': 'Environment', 'isro|space|biotech|nuclear|technology|science': 'Science & Tech', 'monsoon|river|mountain|plateau|geography|soil': 'Geography' }, neet: { 'hormone|gland|insulin|pituitary|thyroid|metabolism|physiology': 'Human Physiology', 'cell|mitochondria|nucleus|membrane|organelle|biology': 'Cell Biology', 'organic|aldehyde|alkene|alcohol|reaction|chemistry': 'Organic Chemistry', 'newton|gravity|motion|force|kinematics|mechanics|physics': 'Mechanics', 'plant|photosynthesis|root|stem|botany': 'Plant Physiology' }, jee: { 'newton|gravity|motion|force|kinematics|mechanics': 'Mechanics', 'capacitor|inductor|circuit|electric|magnetic|electrostatics': 'Electromagnetism', 'organic|aldehyde|alkene|alcohol|reaction': 'Organic Chemistry', 'calculus|integration|differentiation|limit': 'Calculus', 'matrix|determinant|vector|linear|algebra': 'Algebra' }, jkpsc: { 'kashmir|jammu|dogra|treaty|amritsar|370|article': 'J&K History', 'dal|wular|river|jhelum|chenab|pir panjal': 'J&K Geography', 'pashmina|kud|rouf|culture|festival|saffron|kashmir': 'J&K Culture' }, jkssb: { 'reasoning|coding|series|analogy|puzzle': 'Reasoning', 'maths|percent|ratio|profit|loss|interest': 'Maths' }, ssc: { 'maths|percent|ratio|profit|loss|interest|geometry|algebra': 'Quant', 'reasoning|coding|series|analogy|puzzle': 'Reasoning', 'grammar|tense|noun|verb|vocabulary': 'English' }, banking: { 'maths|percent|ratio|profit|interest|simplification|series': 'Quant', 'reasoning|coding|puzzle|seating|syllogism': 'Reasoning', 'grammar|cloze|reading|comprehension|vocabulary': 'English' } }
      const map = topicHints[examType] || topicHints.upsc
      const lower = String(text || '').toLowerCase()
      let detected = 'General'
      for (const [pat, topic] of Object.entries(map)) { const re = new RegExp(pat, 'i'); if (re.test(lower)) { detected = topic; break } }
      return ok({ topic: detected })
    }

    if (route === '/status' && method === 'GET') return ok([])
    if (route === '/status' && method === 'POST') return ok({ id: uuid(), client_name: 'demo', timestamp: new Date() })

    return err(`Route ${route} not found`, 404)
  } catch (e) {
    console.error('[api] error', e)
    return err('internal error', 500)
  }
}

export const GET = handleRoute
export const POST = handleRoute
export const PUT = handleRoute
export const DELETE = handleRoute
export const PATCH = handleRoute