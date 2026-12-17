'use client'
// Admin / teacher panel: dashboard, review & edit questions, add questions, upload papers, activity log.
// Sign-in is email + password via Firebase Auth; the server allows only ADMIN_EMAILS / REVIEWER_EMAILS.
import { useEffect, useState, useCallback, useMemo } from 'react'
import { getFirebase } from '@/lib/firebase'

const L = ['A', 'B', 'C', 'D']
const SUBJECTS = ['Physics', 'Chemistry', 'Biology', 'Botany', 'Zoology', 'Mathematics', 'General Awareness', 'Reasoning', 'Quantitative Aptitude', 'English']
const DIFFICULTY = ['easy', 'medium', 'hard']
const STATUS = {
  approved: { label: 'Approved', cls: 'bg-forest-50 text-forest-700 ring-forest-200', dot: 'bg-forest-500' },
  pending: { label: 'Pending', cls: 'bg-gold-50 text-gold-700 ring-gold-200', dot: 'bg-gold-400' },
  rejected: { label: 'Rejected', cls: 'bg-red-50 text-red-700 ring-red-200', dot: 'bg-red-500' },
}
const input = 'w-full rounded-lg border border-cream-300 bg-white px-3 py-2 text-sm outline-none focus:border-forest-500 focus:ring-2 focus:ring-forest-100'
const btn = 'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed'
const btnPrimary = `${btn} bg-forest-700 text-white hover:bg-forest-800`
const btnGhost = `${btn} border border-cream-300 bg-white text-forest-900 hover:bg-cream-100`
const btnDanger = `${btn} bg-red-600 text-white hover:bg-red-700`

// ───────────────────────── shell + auth ─────────────────────────

export default function AdminPage() {
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [me, setMe] = useState(null)
  const [msg, setMsg] = useState('')
  const [tab, setTab] = useState('dashboard')
  const [navOpen, setNavOpen] = useState(false)
  const [fb, setFb] = useState(null)

  useEffect(() => {
    let unsub
    Promise.all([getFirebase(), import('firebase/auth')]).then(([f, a]) => {
      if (!f.enabled) { setAuthReady(true); return setMsg('Firebase keys missing in .env.local') }
      setFb({ auth: f.auth, a })
      unsub = a.onAuthStateChanged(f.auth, u => { setUser(u); setAuthReady(true) })
    })
    return () => unsub && unsub()
  }, [])

  const api = useCallback(async (path, body) => {
    const token = await user.getIdToken()
    const r = await fetch('/api/admin' + path, {
      method: body ? 'POST' : 'GET',
      headers: { Authorization: 'Bearer ' + token, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    })
    const j = await r.json().catch(() => ({ error: 'Bad response from server' }))
    if (!r.ok) throw Object.assign(new Error(j.error || 'Error'), { data: j })
    return j
  }, [user])

  useEffect(() => {
    if (!user) return setMe(null)
    setMsg('')
    api('/me').then(setMe).catch(e => setMsg(e.message))
  }, [user, api])

  async function signOut() { if (fb) await fb.a.signOut(fb.auth); setMe(null); setTab('dashboard') }

  if (!authReady) return <Center><Spinner /></Center>
  if (!user || !me) return <Login fb={fb} user={user} msg={msg} setMsg={setMsg} signOut={signOut} />

  const isAdmin = me.role === 'admin'
  const nav = [
    { id: 'dashboard', label: 'Dashboard', icon: IconGrid },
    { id: 'review', label: 'Questions', icon: IconList },
    ...(isAdmin ? [{ id: 'results', label: 'Student results', icon: IconChart }, { id: 'add', label: 'Add question', icon: IconPlus }, { id: 'upload', label: 'Upload paper', icon: IconUpload }] : []),
    { id: 'activity', label: 'Activity log', icon: IconClock },
  ]
  const go = t => { setTab(t); setNavOpen(false) }

  return (
    <div className="min-h-screen bg-cream-100 text-forest-950">
      {/* sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-forest-950 text-cream-100 flex flex-col transition-transform lg:translate-x-0 ${navOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="px-6 py-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-gold-400 text-forest-950 grid place-items-center font-black">E</div>
            <div>
              <div className="font-bold leading-tight">EduBridge</div>
              <div className="text-xs text-cream-400">Admin panel</div>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {nav.map(n => (
            <button key={n.id} onClick={() => go(n.id)}
              className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${tab === n.id ? 'bg-white/10 text-white' : 'text-cream-300 hover:bg-white/5 hover:text-white'}`}>
              <n.icon className={`h-5 w-5 ${tab === n.id ? 'text-gold-300' : ''}`} />{n.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-forest-700 grid place-items-center text-sm font-bold uppercase">{me.email[0]}</div>
            <div className="min-w-0 flex-1">
              <div className="text-sm truncate">{me.email}</div>
              <div className="text-xs text-gold-300 capitalize">{me.role}</div>
            </div>
          </div>
          <button onClick={signOut} className="mt-3 w-full rounded-lg border border-white/15 py-2 text-sm text-cream-200 hover:bg-white/5">Sign out</button>
        </div>
      </aside>
      {navOpen && <div onClick={() => setNavOpen(false)} className="fixed inset-0 z-30 bg-black/40 lg:hidden" />}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 bg-cream-100/90 backdrop-blur border-b border-cream-300 px-4 sm:px-8 h-16 flex items-center gap-3">
          <button onClick={() => setNavOpen(true)} className="lg:hidden p-2 -ml-2" aria-label="Menu"><IconMenu className="h-6 w-6" /></button>
          <h1 className="text-lg font-bold">{nav.find(n => n.id === tab)?.label}</h1>
        </header>
        <main className="px-4 sm:px-8 py-6 max-w-7xl">
          {tab === 'dashboard' && <Dashboard api={api} go={go} isAdmin={isAdmin} />}
          {tab === 'review' && <Review api={api} isAdmin={isAdmin} />}
          {tab === 'add' && isAdmin && <AddQuestion api={api} />}
          {tab === 'upload' && isAdmin && <Upload api={api} />}
          {tab === 'results' && isAdmin && <Results api={api} />}
          {tab === 'activity' && <Activity api={api} />}
        </main>
      </div>
    </div>
  )
}

function Login({ fb, user, msg, setMsg, signOut }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)

  async function signIn(e) {
    e.preventDefault()
    if (busy || !fb) return
    setMsg(''); setBusy(true)
    try { await fb.a.signInWithEmailAndPassword(fb.auth, email.trim(), password) }
    catch (err) {
      const bad = ['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/invalid-email']
      setMsg(bad.includes(err.code) ? 'Wrong email or password' : err.code === 'auth/too-many-requests' ? 'Too many attempts. Try again in a few minutes.' : err.code === 'auth/operation-not-allowed' ? 'Enable Email/Password sign-in in Firebase Console → Authentication → Sign-in method' : err.message)
    } finally { setBusy(false) }
  }
  async function reset() {
    if (!email.trim()) return setMsg('Type your email first, then click "Forgot password"')
    try { await fb.a.sendPasswordResetEmail(fb.auth, email.trim()); setMsg('Password reset email sent (check spam too).') } catch (e) { setMsg(e.message) }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-cream-100">
      <div className="hidden lg:flex flex-col justify-between bg-forest-gradient p-12 text-cream-100">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-gold-400 text-forest-950 grid place-items-center font-black text-lg">E</div>
          <span className="text-xl font-bold">EduBridge</span>
        </div>
        <div>
          <h2 className="text-4xl font-bold leading-tight">Question bank<br />control room</h2>
          <p className="mt-4 text-cream-300 max-w-sm">Review, correct and approve exam questions before students see them.</p>
        </div>
        <p className="text-xs text-cream-400">Teachers and admins only</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-bold text-forest-950">Sign in</h1>
          <p className="mt-1 text-sm text-gray-600">Use the email and password your admin gave you.</p>
          {msg && <div className={`mt-5 rounded-lg px-3 py-2 text-sm break-words ${msg.startsWith('Password reset') ? 'bg-forest-50 text-forest-700' : 'bg-red-50 text-red-700'}`}>{msg}</div>}
          {user ? (
            <div className="mt-6 space-y-3">
              {!msg && <p className="text-sm flex items-center gap-2"><Spinner small /> Checking access…</p>}
              <button onClick={signOut} className={`${btnGhost} w-full py-3`}>Sign out ({user.email})</button>
            </div>
          ) : (
            <form onSubmit={signIn} className="mt-6 space-y-4">
              <label className="block text-sm font-medium">Email
                <input type="email" required autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} className={`${input} mt-1 py-3`} placeholder="you@example.com" />
              </label>
              <label className="block text-sm font-medium">Password
                <div className="relative mt-1">
                  <input type={show ? 'text' : 'password'} required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className={`${input} py-3 pr-16`} />
                  <button type="button" onClick={() => setShow(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-forest-700">{show ? 'Hide' : 'Show'}</button>
                </div>
              </label>
              <button type="submit" disabled={busy || !fb} className={`${btnPrimary} w-full py-3`}>{busy ? <><Spinner small light /> Signing in…</> : 'Sign in'}</button>
              <button type="button" onClick={reset} className="w-full text-center text-sm text-forest-700 hover:underline">Forgot password?</button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

// ───────────────────────── dashboard ─────────────────────────

function Dashboard({ api, go, isAdmin }) {
  const [papers, setPapers] = useState(null)
  const [log, setLog] = useState([])
  const [err, setErr] = useState('')
  useEffect(() => {
    api('/papers').then(r => setPapers(r.papers)).catch(e => setErr(e.message))
    api('/log').then(r => setLog(r.log.slice(0, 6))).catch(() => {})
  }, [api])

  if (err) return <ErrorBox>{err}</ErrorBox>
  if (!papers) return <Center><Spinner /></Center>
  const t = papers.reduce((a, p) => {
    const c = p.counts || {}
    a.approved += c.approved || 0; a.pending += c.pending || 0; a.rejected += c.rejected || 0; a.withImage += c.withImage || 0
    return a
  }, { approved: 0, pending: 0, rejected: 0, withImage: 0 })
  const total = t.approved + t.pending + t.rejected
  const byExam = papers.reduce((m, p) => { const e = (p.exam || p.id.split('-')[0]).toUpperCase(); m[e] = (m[e] || 0) + 1; return m }, {})

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Total questions" value={total} sub={`${papers.length} papers · ${Object.entries(byExam).map(([k, v]) => `${k} ${v}`).join(' · ')}`} />
        <Stat label="Approved" value={t.approved} sub={pct(t.approved, total) + ' of bank'} tone="forest" />
        <Stat label="Pending review" value={t.pending} sub="waiting for a teacher" tone="gold" onClick={() => go('review')} />
        <Stat label="Rejected" value={t.rejected} sub={`${t.withImage} questions have figures`} tone="red" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2" title="Papers" action={isAdmin && <button onClick={() => go('upload')} className={btnGhost}><IconUpload className="h-4 w-4" />Upload</button>}>
          <div className="divide-y divide-cream-200">
            {papers.length === 0 && <Empty>No papers yet.</Empty>}
            {papers.map(p => {
              const c = p.counts || {}; const n = (c.approved || 0) + (c.pending || 0) + (c.rejected || 0)
              return (
                <div key={p.id} className="py-3 flex items-center gap-4">
                  <div className="w-40 shrink-0">
                    <div className="font-semibold text-sm">{p.id}</div>
                    <div className="text-xs text-gray-500">{n} questions{p.source === 'upload' ? ' · uploaded' : ''}</div>
                  </div>
                  <div className="flex-1">
                    <div className="h-2 rounded-full bg-cream-200 overflow-hidden flex">
                      <div className="bg-forest-500" style={{ width: pct(c.approved, n) }} />
                      <div className="bg-gold-400" style={{ width: pct(c.pending, n) }} />
                      <div className="bg-red-500" style={{ width: pct(c.rejected, n) }} />
                    </div>
                  </div>
                  <div className="w-24 text-right text-xs text-gray-600">{pct(c.approved, n)} done</div>
                </div>
              )
            })}
          </div>
          <div className="mt-3 flex gap-4 text-xs text-gray-500">
            <Legend c="bg-forest-500">Approved</Legend><Legend c="bg-gold-400">Pending</Legend><Legend c="bg-red-500">Rejected</Legend>
          </div>
        </Card>

        <Card title="Recent activity" action={<button onClick={() => go('activity')} className="text-sm text-forest-700 hover:underline">See all</button>}>
          {log.length === 0 ? <Empty>No activity yet.</Empty> : <LogList log={log} />}
        </Card>
      </div>
    </div>
  )
}

function Stat({ label, value, sub, tone, onClick }) {
  const bar = { forest: 'bg-forest-500', gold: 'bg-gold-400', red: 'bg-red-500' }[tone] || 'bg-forest-950'
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag onClick={onClick} className={`relative overflow-hidden text-left rounded-xl bg-white border border-cream-300 p-5 ${onClick ? 'hover:border-forest-300 hover:shadow-sm transition' : ''}`}>
      <span className={`absolute left-0 top-0 h-full w-1 ${bar}`} />
      <div className="text-sm text-gray-600">{label}</div>
      <div className="mt-1 text-3xl font-bold tabular-nums">{Number(value).toLocaleString('en-IN')}</div>
      <div className="mt-1 text-xs text-gray-500 truncate">{sub}</div>
    </Tag>
  )
}

// ───────────────────────── review list ─────────────────────────

function Review({ api, isAdmin }) {
  const [papers, setPapers] = useState([])
  const [paperId, setPaperId] = useState('')
  const [status, setStatus] = useState('pending')
  const [subject, setSubject] = useState('')
  const [search, setSearch] = useState('')
  const [list, setList] = useState([])
  const [openId, setOpenId] = useState(null)
  const [selected, setSelected] = useState(new Set())
  const [err, setErr] = useState('')
  const [toast, setToast] = useState('')
  const [loading, setLoading] = useState(false)

  const loadPapers = useCallback(() => api('/papers').then(r => { setPapers(r.papers); setPaperId(p => p || r.papers[0]?.id || '') }).catch(e => setErr(e.message)), [api])
  useEffect(() => { loadPapers() }, [loadPapers])
  const loadList = useCallback(() => {
    if (!paperId) return
    setLoading(true); setSelected(new Set())
    api(`/questions?paperId=${encodeURIComponent(paperId)}${status ? '&status=' + status : ''}`)
      .then(r => setList(r.questions)).catch(e => setErr(e.message)).finally(() => setLoading(false))
  }, [api, paperId, status])
  useEffect(() => { loadList() }, [loadList])

  const subjects = useMemo(() => [...new Set(list.map(q => q.subject).filter(Boolean))], [list])
  const shown = useMemo(() => {
    const s = search.trim().toLowerCase()
    return list.filter(q => (!subject || q.subject === subject) && (!s || String(q.number) === s || `${q.question} ${q.topic || ''} ${(q.options || []).join(' ')}`.toLowerCase().includes(s)))
  }, [list, subject, search])

  const p = papers.find(x => x.id === paperId)
  const c = p?.counts || {}
  const idx = shown.findIndex(q => q.id === openId)
  const allSel = shown.length > 0 && shown.every(q => selected.has(q.id))

  function toggle(id) { setSelected(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n }) }
  async function bulk(reviewStatus) {
    setErr('')
    try {
      const r = await api('/questions/bulk', { ids: [...selected], reviewStatus })
      setToast(`${r.done} updated${r.skipped.length ? ` · ${r.skipped.length} skipped (Q${r.skipped.map(x => x.id.split('-').pop()).slice(0, 8).join(', Q')}${r.skipped.length > 8 ? '…' : ''} have problems)` : ''}`)
      loadList(); loadPapers()
    } catch (e) { setErr(e.message) }
  }

  return (
    <div className="space-y-4">
      {err && <ErrorBox onClose={() => setErr('')}>{err}</ErrorBox>}
      {toast && <Toast onClose={() => setToast('')}>{toast}</Toast>}

      <div className="rounded-xl bg-white border border-cream-300 p-4 space-y-3">
        <div className="flex flex-wrap gap-3 items-center">
          <select value={paperId} onChange={e => { setPaperId(e.target.value); setSubject('') }} className={`${input} w-auto font-semibold`}>
            {papers.map(x => <option key={x.id} value={x.id}>{x.id}</option>)}
          </select>
          <div className="inline-flex rounded-lg border border-cream-300 bg-cream-50 p-1">
            {[['pending', c.pending], ['approved', c.approved], ['rejected', c.rejected], ['', (c.pending || 0) + (c.approved || 0) + (c.rejected || 0)]].map(([s, n]) => (
              <button key={s || 'all'} onClick={() => setStatus(s)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium capitalize transition ${status === s ? 'bg-white shadow-sm text-forest-900' : 'text-gray-600 hover:text-forest-900'}`}>
                {s || 'all'} <span className="ml-1 text-xs text-gray-400 tabular-nums">{n ?? ''}</span>
              </button>
            ))}
          </div>
          <select value={subject} onChange={e => setSubject(e.target.value)} className={`${input} w-auto`}>
            <option value="">All subjects</option>
            {subjects.map(s => <option key={s}>{s}</option>)}
          </select>
          <div className="relative flex-1 min-w-[200px]">
            <IconSearch className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search text, topic or Q number" className={`${input} pl-9`} />
          </div>
        </div>
        {selected.size > 0 && (
          <div className="flex flex-wrap items-center gap-2 rounded-lg bg-forest-50 px-3 py-2">
            <span className="text-sm font-semibold mr-auto">{selected.size} selected</span>
            <button onClick={() => bulk('approved')} className={`${btn} bg-forest-700 text-white py-1.5`}>Approve</button>
            <button onClick={() => bulk('pending')} className={`${btnGhost} py-1.5`}>Mark pending</button>
            <button onClick={() => bulk('rejected')} className={`${btn} bg-red-600 text-white py-1.5`}>Reject</button>
            <button onClick={() => setSelected(new Set())} className="text-sm text-gray-600 px-2">Clear</button>
          </div>
        )}
      </div>

      <div className="rounded-xl bg-white border border-cream-300 overflow-hidden">
        <div className="hidden md:grid grid-cols-[40px_56px_1fr_150px_110px] gap-3 px-4 py-2.5 border-b border-cream-200 bg-cream-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
          <input type="checkbox" checked={allSel} onChange={() => setSelected(allSel ? new Set() : new Set(shown.map(q => q.id)))} className="accent-forest-700 h-4 w-4" aria-label="Select all" />
          <span>No.</span><span>Question</span><span>Subject / topic</span><span>Status</span>
        </div>
        {loading ? <div className="p-10"><Center><Spinner /></Center></div>
          : shown.length === 0 ? <Empty>No questions match these filters.</Empty>
          : shown.map(q => {
            const st = STATUS[q.reviewStatus] || STATUS.pending
            return (
              <div key={q.id} className={`grid grid-cols-[40px_1fr] md:grid-cols-[40px_56px_1fr_150px_110px] gap-3 px-4 py-3 border-b border-cream-100 last:border-0 hover:bg-cream-50 cursor-pointer ${selected.has(q.id) ? 'bg-forest-50/50' : ''}`} onClick={() => setOpenId(q.id)}>
                <input type="checkbox" checked={selected.has(q.id)} onClick={e => e.stopPropagation()} onChange={() => toggle(q.id)} className="accent-forest-700 h-4 w-4 mt-1" aria-label={`Select Q${q.number}`} />
                <span className="hidden md:block font-mono text-sm text-gray-500 pt-0.5">Q{q.number}</span>
                <div className="min-w-0">
                  <p className="text-sm line-clamp-2"><span className="md:hidden font-mono text-gray-500 mr-2">Q{q.number}</span>{q.question}</p>
                  <div className="mt-1 flex flex-wrap gap-1.5 text-[11px] text-gray-500">
                    {q.options?.[q.correctAnswer] != null && <span className="truncate max-w-[260px]">Ans {L[q.correctAnswer]}: {q.options[q.correctAnswer]}</span>}
                    {q.hasImage && <Chip>figure</Chip>}
                    {q.difficulty && <Chip>{q.difficulty}</Chip>}
                    {q.reviewNote && <Chip tone="gold">note</Chip>}
                  </div>
                </div>
                <div className="hidden md:block text-xs min-w-0">
                  <div className="font-medium text-forest-900 truncate">{q.subject || '—'}</div>
                  <div className="text-gray-500 truncate">{q.topic || 'no topic'}</div>
                </div>
                <div className="hidden md:block"><StatusPill st={st} /></div>
              </div>
            )
          })}
      </div>
      <p className="text-xs text-gray-500">{shown.length} of {list.length} shown · click a row to edit</p>

      {openId && (
        <Drawer onClose={() => setOpenId(null)}>
          <Editor key={openId} api={api} id={openId} isAdmin={isAdmin}
            pos={idx >= 0 ? `${idx + 1} / ${shown.length}` : ''}
            onPrev={idx > 0 ? () => setOpenId(shown[idx - 1].id) : null}
            onNext={idx >= 0 && idx < shown.length - 1 ? () => setOpenId(shown[idx + 1].id) : null}
            onClose={() => setOpenId(null)}
            onSaved={(advance, text) => { setToast(text); loadList(); loadPapers(); if (advance && idx >= 0 && idx < shown.length - 1) setOpenId(shown[idx + 1].id); else if (advance) setOpenId(null) }} />
        </Drawer>
      )}
    </div>
  )
}

// ───────────────────────── editor ─────────────────────────

const FIELDS = ['question', 'options', 'correctAnswer', 'explanation', 'topic', 'subject', 'section', 'difficulty', 'image', 'imageCaption', 'ncertRef']

function Editor({ api, id, isAdmin, pos, onPrev, onNext, onClose, onSaved }) {
  const [q, setQ] = useState(null)
  const [orig, setOrig] = useState(null)
  const [note, setNote] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [preview, setPreview] = useState(false)

  useEffect(() => {
    api('/question?id=' + encodeURIComponent(id)).then(r => { setQ(r.question); setOrig(r.question); setNote(r.question.reviewNote || '') }).catch(e => setErr(e.message))
  }, [api, id])

  const changes = useMemo(() => {
    if (!q || !orig) return {}
    const c = {}
    for (const k of FIELDS) if (JSON.stringify(q[k] ?? '') !== JSON.stringify(orig[k] ?? '')) c[k] = q[k] ?? ''
    return c
  }, [q, orig])
  const dirty = Object.keys(changes).length > 0 || note !== (orig?.reviewNote || '')

  async function save(reviewStatus) {
    setBusy(true); setErr('')
    try {
      await api('/question/save', { id, changes, reviewStatus, note })
      onSaved(!!reviewStatus, `Q${q.number} ${reviewStatus || 'saved'}`)
      if (!reviewStatus) setOrig(q)
    } catch (e) { setErr(e.message) } finally { setBusy(false) }
  }
  async function del() {
    if (!confirm(`Delete Q${q.number} permanently? This cannot be undone.`)) return
    setBusy(true)
    try { await api('/question/delete', { id }); onSaved(true, `Q${q.number} deleted`) } catch (e) { setErr(e.message); setBusy(false) }
  }

  if (!q) return <div className="p-6">{err ? <ErrorBox>{err}</ErrorBox> : <Center><Spinner /></Center>}</div>
  const st = STATUS[q.reviewStatus] || STATUS.pending

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-cream-200 px-5 py-3">
        <div className="mr-auto min-w-0">
          <div className="flex items-center gap-2"><span className="font-bold">Question {q.number}</span><StatusPill st={st} /></div>
          <div className="text-xs text-gray-500 truncate">{q.id}{q.source ? ` · ${q.source}` : ''}{q.answerKeySource ? ` · key: ${q.answerKeySource}` : ''}</div>
        </div>
        {pos && <span className="text-xs text-gray-500 tabular-nums">{pos}</span>}
        <button disabled={!onPrev} onClick={onPrev} className={`${btnGhost} px-2.5`} aria-label="Previous">‹</button>
        <button disabled={!onNext} onClick={onNext} className={`${btnGhost} px-2.5`} aria-label="Next">›</button>
        <button onClick={onClose} className="p-2 text-gray-500 hover:text-forest-900" aria-label="Close">✕</button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-5">
        <div className="mb-4 inline-flex rounded-lg border border-cream-300 bg-cream-50 p-1 text-sm">
          <button onClick={() => setPreview(false)} className={`rounded-md px-3 py-1 ${!preview ? 'bg-white shadow-sm font-semibold' : 'text-gray-600'}`}>Edit</button>
          <button onClick={() => setPreview(true)} className={`rounded-md px-3 py-1 ${preview ? 'bg-white shadow-sm font-semibold' : 'text-gray-600'}`}>Student preview</button>
        </div>
        {preview ? <StudentPreview q={q} /> : <QuestionFields q={q} setQ={setQ} />}
        <Field label="Reviewer note" hint="Visible only to staff">
          <input value={note} onChange={e => setNote(e.target.value)} className={input} placeholder="e.g. answer key checked against NTA key" />
        </Field>
        {(q.reviewedBy || q.updatedBy) && <p className="text-xs text-gray-500">{q.reviewedBy && `Last reviewed by ${q.reviewedBy}`}{q.updatedBy && q.updatedBy !== q.reviewedBy && ` · edited by ${q.updatedBy}`}</p>}
      </div>

      <div className="border-t border-cream-200 bg-cream-50 px-5 py-3 space-y-2">
        {err && <ErrorBox onClose={() => setErr('')}>{err}</ErrorBox>}
        <div className="flex flex-wrap gap-2">
          <button disabled={busy} onClick={() => save('approved')} className={btnPrimary}>✓ Save & approve</button>
          <button disabled={busy || !dirty} onClick={() => save()} className={btnGhost}>Save</button>
          <button disabled={busy} onClick={() => save('rejected')} className={`${btnGhost} text-red-600`}>Reject</button>
          {isAdmin && <button disabled={busy} onClick={del} className={`${btn} ml-auto text-red-600 hover:bg-red-50`}>Delete</button>}
        </div>
        {dirty && <p className="text-xs text-gold-700">Unsaved changes</p>}
      </div>
    </div>
  )
}

function QuestionFields({ q, setQ }) {
  const set = (k, v) => setQ(x => ({ ...x, [k]: v }))
  const opts = q.options?.length ? q.options : ['', '', '', '']
  async function pickImage(file) { if (file) set('image', await resizeImage(file, 1000)) }

  return (
    <div className="space-y-4">
      <Field label="Question">
        <textarea value={q.question || ''} onChange={e => set('question', e.target.value)} rows={5} className={`${input} font-mono`} />
      </Field>
      <Field label="Options" hint="Click the letter to mark the correct answer">
        <div className="space-y-2">
          {opts.map((o, i) => {
            const ok = Number(q.correctAnswer) === i
            return (
              <div key={i} className={`flex items-center gap-2 rounded-lg border p-1.5 ${ok ? 'border-forest-500 bg-forest-50' : 'border-cream-300'}`}>
                <button type="button" onClick={() => set('correctAnswer', i)} title="Mark as correct"
                  className={`h-8 w-8 shrink-0 rounded-md text-sm font-bold ${ok ? 'bg-forest-700 text-white' : 'bg-cream-100 text-gray-600 hover:bg-cream-200'}`}>{L[i]}</button>
                <input value={o} onChange={e => set('options', opts.map((x, j) => j === i ? e.target.value : x))} className="flex-1 bg-transparent px-1 py-1 text-sm outline-none" placeholder={`Option ${L[i]}`} />
                {ok && <span className="pr-2 text-xs font-semibold text-forest-700">Correct</span>}
              </div>
            )
          })}
        </div>
      </Field>
      <Field label="Explanation / solution">
        <textarea value={q.explanation || ''} onChange={e => set('explanation', e.target.value)} rows={4} className={input} />
      </Field>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Subject">
          <input list="subjects" value={q.subject || ''} onChange={e => set('subject', e.target.value)} className={input} />
          <datalist id="subjects">{SUBJECTS.map(s => <option key={s} value={s} />)}</datalist>
        </Field>
        <Field label="Section"><input value={q.section || ''} onChange={e => set('section', e.target.value)} className={input} placeholder="e.g. physics, A, B" /></Field>
        <Field label="Topic / chapter"><input value={q.topic || ''} onChange={e => set('topic', e.target.value)} className={input} /></Field>
        <Field label="Difficulty">
          <div className="inline-flex rounded-lg border border-cream-300 bg-cream-50 p-1 w-full">
            {['', ...DIFFICULTY].map(d => (
              <button type="button" key={d || 'none'} onClick={() => set('difficulty', d)} className={`flex-1 rounded-md px-2 py-1 text-sm capitalize ${(q.difficulty || '') === d ? 'bg-white shadow-sm font-semibold' : 'text-gray-600'}`}>{d || '—'}</button>
            ))}
          </div>
        </Field>
        <Field label="NCERT reference" className="sm:col-span-2"><input value={q.ncertRef || ''} onChange={e => set('ncertRef', e.target.value)} className={input} placeholder="e.g. Class 12 Physics, Ch 14, p. 480" /></Field>
      </div>
      <Field label="Figure">
        <div className="rounded-lg border border-dashed border-cream-400 p-3 space-y-3">
          {q.image ? <img src={q.image} alt="figure" className="max-h-64 rounded border border-cream-200 bg-white" /> : <p className="text-xs text-gray-500">No figure attached.</p>}
          <div className="flex flex-wrap items-center gap-3">
            <label className={`${btnGhost} cursor-pointer`}>{q.image ? 'Replace image' : 'Add image'}<input type="file" accept="image/*" className="hidden" onChange={e => pickImage(e.target.files?.[0])} /></label>
            {q.image && <button type="button" onClick={() => set('image', '')} className="text-sm text-red-600 hover:underline">Remove</button>}
          </div>
          {q.image && <input value={q.imageCaption || ''} onChange={e => set('imageCaption', e.target.value)} className={input} placeholder="Caption (optional)" />}
        </div>
      </Field>
    </div>
  )
}

function StudentPreview({ q }) {
  return (
    <div className="rounded-xl border border-cream-300 bg-cream-50 p-5 mb-4">
      <div className="text-xs text-gray-500 mb-2">{[q.subject, q.topic, q.difficulty].filter(Boolean).join(' · ')}</div>
      <p className="whitespace-pre-wrap font-medium">{q.number ? `${q.number}. ` : ''}{q.question}</p>
      {q.image && <figure className="my-3"><img src={q.image} alt="" className="max-h-64 rounded bg-white" />{q.imageCaption && <figcaption className="text-xs text-gray-500 mt-1">{q.imageCaption}</figcaption>}</figure>}
      <div className="mt-3 space-y-2">
        {(q.options || []).map((o, i) => (
          <div key={i} className={`rounded-lg border px-3 py-2 text-sm ${Number(q.correctAnswer) === i ? 'border-forest-500 bg-forest-50' : 'border-cream-300 bg-white'}`}>
            <b className="mr-2">{L[i]}.</b>{o}
          </div>
        ))}
      </div>
      {q.explanation && <div className="mt-4 rounded-lg bg-white p-3 text-sm"><b>Solution: </b>{q.explanation}</div>}
    </div>
  )
}

// ───────────────────────── add question ─────────────────────────

const blankQ = () => ({ question: '', options: ['', '', '', ''], correctAnswer: 0, explanation: '', subject: '', topic: '', section: '', difficulty: '', ncertRef: '', image: '', imageCaption: '' })

function AddQuestion({ api }) {
  const [papers, setPapers] = useState([])
  const [meta, setMeta] = useState({ paperId: '', exam: 'neet', year: '' })
  const [newPaper, setNewPaper] = useState(false)
  const [q, setQ] = useState(blankQ)
  const [err, setErr] = useState('')
  const [toast, setToast] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => { api('/papers').then(r => { setPapers(r.papers); setMeta(m => ({ ...m, paperId: m.paperId || r.papers[0]?.id || '' })) }).catch(e => setErr(e.message)) }, [api])

  async function submit(e) {
    e.preventDefault(); setErr(''); setBusy(true)
    const paper = papers.find(p => p.id === meta.paperId)
    const body = newPaper ? { exam: meta.exam, year: meta.year, paperId: `${meta.exam}-${meta.year || 'custom'}` } : { paperId: meta.paperId, exam: paper?.exam || meta.paperId.split('-')[0], year: paper?.year || meta.paperId.split('-')[1] }
    try {
      const r = await api('/question/create', { ...body, question: q })
      setToast(`Added as Q${r.number} in ${r.paperId} (pending review)`); setQ(blankQ())
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (e) { setErr(e.message) } finally { setBusy(false) }
  }

  return (
    <form onSubmit={submit} className="grid lg:grid-cols-[1fr_380px] gap-6 items-start">
      <div className="space-y-4">
        {err && <ErrorBox onClose={() => setErr('')}>{err}</ErrorBox>}
        {toast && <Toast onClose={() => setToast('')}>{toast}</Toast>}
        <Card title="Question">
          <QuestionFields q={q} setQ={setQ} />
        </Card>
      </div>
      <div className="space-y-4 lg:sticky lg:top-20">
        <Card title="Paper">
          <div className="space-y-3">
            <div className="inline-flex rounded-lg border border-cream-300 bg-cream-50 p-1 w-full text-sm">
              <button type="button" onClick={() => setNewPaper(false)} className={`flex-1 rounded-md py-1 ${!newPaper ? 'bg-white shadow-sm font-semibold' : 'text-gray-600'}`}>Existing</button>
              <button type="button" onClick={() => setNewPaper(true)} className={`flex-1 rounded-md py-1 ${newPaper ? 'bg-white shadow-sm font-semibold' : 'text-gray-600'}`}>New paper</button>
            </div>
            {newPaper ? (
              <div className="grid grid-cols-2 gap-3">
                <Field label="Exam"><select value={meta.exam} onChange={e => setMeta(m => ({ ...m, exam: e.target.value }))} className={input}>{['neet', 'jee', 'ssc'].map(x => <option key={x}>{x}</option>)}</select></Field>
                <Field label="Year"><input value={meta.year} onChange={e => setMeta(m => ({ ...m, year: e.target.value }))} className={input} placeholder="2017" /></Field>
                <p className="col-span-2 text-xs text-gray-500">Paper id: <b>{meta.exam}-{meta.year || 'custom'}</b></p>
              </div>
            ) : (
              <select value={meta.paperId} onChange={e => setMeta(m => ({ ...m, paperId: e.target.value }))} className={input}>
                {papers.map(p => <option key={p.id} value={p.id}>{p.id}</option>)}
              </select>
            )}
            <p className="text-xs text-gray-500">The question gets the next free number and starts as <b>pending</b>.</p>
          </div>
        </Card>
        <Card title="Preview"><StudentPreview q={q} /></Card>
        <div className="flex gap-2">
          <button type="submit" disabled={busy} className={`${btnPrimary} flex-1 py-3`}>{busy ? 'Adding…' : 'Add question'}</button>
          <button type="button" onClick={() => setQ(blankQ())} className={btnGhost}>Clear</button>
        </div>
      </div>
    </form>
  )
}

// ───────────────────────── upload ─────────────────────────

const CSV_TEMPLATE = 'number,subject,topic,question,A,B,C,D,answer,explanation\n1,Physics,Kinematics,"A ball is thrown up with 20 m/s. Max height? (g=10)",10 m,20 m,30 m,40 m,B,"h = u²/2g = 400/20 = 20 m"\n'

function Upload({ api }) {
  const [text, setText] = useState('')
  const [fileName, setFileName] = useState('')
  const [meta, setMeta] = useState({ exam: 'neet', year: '', paperId: '' })
  const [res, setRes] = useState(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [drag, setDrag] = useState(false)

  function parse() {
    const t = text.trim()
    if (t.startsWith('[') || t.startsWith('{')) { const j = JSON.parse(t); return Array.isArray(j) ? j : j.questions }
    return parseCsv(t)
  }
  async function send(dryRun, force) {
    setErr(''); setRes(null); setBusy(true)
    try { setRes(await api('/import', { ...meta, questions: parse(), dryRun, force })) }
    catch (e) { setErr(e.message); if (e.data?.problems) setRes(e.data) }
    finally { setBusy(false) }
  }
  async function readFile(f) { if (f) { setFileName(f.name); setText(await f.text()); setRes(null) } }
  function template() {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([CSV_TEMPLATE], { type: 'text/csv' })); a.download = 'edubridge-paper-template.csv'; a.click()
  }

  return (
    <div className="grid lg:grid-cols-[1fr_340px] gap-6 items-start">
      <div className="space-y-4">
        <Card title="1. Paper details">
          <div className="grid sm:grid-cols-3 gap-3">
            <Field label="Exam"><select value={meta.exam} onChange={e => setMeta(m => ({ ...m, exam: e.target.value }))} className={input}>{['neet', 'jee', 'ssc'].map(x => <option key={x}>{x}</option>)}</select></Field>
            <Field label="Year"><input value={meta.year} onChange={e => setMeta(m => ({ ...m, year: e.target.value }))} className={input} placeholder="2017" /></Field>
            <Field label="Paper id" hint="optional"><input value={meta.paperId} onChange={e => setMeta(m => ({ ...m, paperId: e.target.value }))} className={input} placeholder={`${meta.exam}-${meta.year || 'year'}`} /></Field>
          </div>
        </Card>
        <Card title="2. File">
          <label onDragOver={e => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)} onDrop={e => { e.preventDefault(); setDrag(false); readFile(e.dataTransfer.files?.[0]) }}
            className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center cursor-pointer transition ${drag ? 'border-forest-500 bg-forest-50' : 'border-cream-400 hover:bg-cream-50'}`}>
            <IconUpload className="h-8 w-8 text-forest-600" />
            <span className="mt-2 font-semibold">{fileName || 'Drop a .csv or .json file here'}</span>
            <span className="text-xs text-gray-500">or click to choose</span>
            <input type="file" accept=".json,.csv,text/csv,application/json" className="hidden" onChange={e => readFile(e.target.files?.[0])} />
          </label>
          <details className="mt-3">
            <summary className="text-sm text-forest-700 cursor-pointer">…or paste JSON / CSV</summary>
            <textarea value={text} onChange={e => setText(e.target.value)} rows={8} className={`${input} mt-2 font-mono text-xs`} />
          </details>
        </Card>
        <div className="flex flex-wrap gap-2">
          <button disabled={busy || !text} onClick={() => send(true)} className={btnGhost}>Check first</button>
          <button disabled={busy || !text} onClick={() => send(false)} className={btnPrimary}>{busy ? 'Working…' : 'Upload'}</button>
          {res?.problems?.length > 0 && <button disabled={busy} onClick={() => send(false, true)} className={`${btnGhost} border-red-300 text-red-600`}>Upload anyway (as pending)</button>}
        </div>
        {err && <ErrorBox onClose={() => setErr('')}>{err}</ErrorBox>}
        {res && <UploadResult res={res} />}
      </div>
      <Card title="Format">
        <div className="space-y-3 text-sm text-gray-700">
          <p><b>CSV</b> columns:<br /><code className="text-xs">number, subject, topic, question, A, B, C, D, answer, explanation</code><br />answer = A / B / C / D</p>
          <button onClick={template} className={`${btnGhost} w-full`}>Download CSV template</button>
          <p><b>JSON</b>: a list of<br /><code className="text-xs break-all">{'{question, options:[4], correctAnswer:0-3, explanation, topic, subject, number}'}</code></p>
          <p className="rounded-lg bg-gold-50 p-3 text-gold-800">Every uploaded question starts as <b>pending</b>. Students see it only after a teacher approves it.</p>
        </div>
      </Card>
    </div>
  )
}

function UploadResult({ res }) {
  return (
    <Card title={res.ok ? `Uploaded ${res.count} questions to ${res.paperId}` : res.count != null ? `Preview: ${res.count} questions → ${res.paperId}` : 'Problems found'}>
      {res.problems?.length > 0 ? (
        <div className="space-y-1 max-h-72 overflow-auto text-sm">
          <p className="font-semibold text-red-700 mb-2">{res.problems.length} questions need fixing:</p>
          {res.problems.map(p => <div key={p.number} className="flex gap-2"><span className="font-mono text-gray-500 w-12">Q{p.number}</span><span className="text-red-700">{p.errors.join('; ')}</span></div>)}
        </div>
      ) : <p className="text-sm text-forest-700">No problems found ✓</p>}
      {res.preview?.length > 0 && <div className="mt-4 space-y-3">{res.preview.map(q => <StudentPreview key={q.id} q={q} />)}</div>}
    </Card>
  )
}

// ───────────────────────── activity ─────────────────────────

function Activity({ api }) {
  const [log, setLog] = useState(null)
  const [who, setWho] = useState('')
  const [err, setErr] = useState('')
  useEffect(() => { api('/log').then(r => setLog(r.log)).catch(e => setErr(e.message)) }, [api])
  if (err) return <ErrorBox>{err}</ErrorBox>
  if (!log) return <Center><Spinner /></Center>
  const people = [...new Set(log.map(l => l.by))]
  const shown = who ? log.filter(l => l.by === who) : log
  return (
    <Card title={`Last ${log.length} actions`} action={people.length > 1 && <select value={who} onChange={e => setWho(e.target.value)} className={`${input} w-auto`}><option value="">Everyone</option>{people.map(p => <option key={p}>{p}</option>)}</select>}>
      {shown.length === 0 ? <Empty>No activity yet.</Empty> : <LogList log={shown} />}
    </Card>
  )
}

function LogList({ log }) {
  return (
    <ul className="divide-y divide-cream-200">
      {log.map(l => {
        const what = l.action === 'deleted' ? 'deleted' : l.action === 'created' ? 'added' : l.action === 'uploaded' ? 'uploaded' : l.action === 'bulk' ? `bulk ${l.reviewStatus}` : l.reviewStatus || 'edited'
        const dot = { approved: 'bg-forest-500', rejected: 'bg-red-500', deleted: 'bg-red-500', pending: 'bg-gold-400' }[l.reviewStatus || l.action] || 'bg-gray-400'
        return (
          <li key={l.id} className="py-2.5 flex gap-3 text-sm">
            <span className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${dot}`} />
            <div className="min-w-0 flex-1">
              <div><b className="font-semibold">{l.by?.split('@')[0]}</b> {what} <span className="font-mono text-xs">{l.questionId}</span></div>
              {l.fields?.length > 0 && <div className="text-xs text-gray-500 truncate">{l.fields.join(', ')}</div>}
            </div>
            <span className="text-xs text-gray-400 shrink-0">{ago(l.at)}</span>
          </li>
        )
      })}
    </ul>
  )
}

// ───────────────────────── student results ─────────────────────────

const fmtDate = iso => iso ? new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''
const fmtMin = s => s ? Math.round(s / 60) + ' min' : '—'
const who = t => t.student?.name || t.userName || (t.userId ? 'User ' + String(t.userId).slice(0, 6) : 'Guest')

function Results({ api }) {
  const [tests, setTests] = useState(null)
  const [err, setErr] = useState('')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)
  useEffect(() => { api('/results').then(r => setTests(r.tests)).catch(e => setErr(e.message)) }, [api])
  const shown = useMemo(() => {
    if (!tests) return []
    const s = q.trim().toLowerCase()
    return s ? tests.filter(t => [who(t), t.student?.phone, t.student?.email, t.userId, t.examType].join(' ').toLowerCase().includes(s)) : tests
  }, [tests, q])
  if (err) return <ErrorBox>{err}</ErrorBox>
  if (!tests) return <Center><Spinner /></Center>
  const students = new Set(tests.map(t => t.userId || t.id)).size
  const avg = tests.length ? Math.round(tests.reduce((a, t) => a + (t.score || 0), 0) / tests.length) : 0
  const best = tests.reduce((m, t) => Math.max(m, t.score || 0), 0)
  const csv = () => {
    const head = ['Student', 'Email', 'Phone', 'Exam', 'Score', 'Max', 'Correct', 'Wrong', 'Attempted', 'Accuracy %', 'Minutes', 'Date']
    const rows = shown.map(t => [who(t), t.student?.email || '', t.student?.phone || '', t.examType, t.score, t.maxScore, t.rawCorrect, t.rawWrong, t.rawAttempted, t.accuracy, Math.round((t.timeTaken || 0) / 60), t.completedAt])
    const text = [head, ...rows].map(r => r.map(c => '"' + String(c ?? '').replace(/"/g, '""') + '"').join(',')).join('\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = 'edubridge-results.csv'; a.click()
  }
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[['Tests submitted', tests.length], ['Students', students], ['Average score', avg], ['Best score', best]].map(([l, v]) => (
          <div key={l} className="rounded-xl border border-cream-300 bg-white p-4"><div className="text-xs text-gray-500">{l}</div><div className="mt-1 text-2xl font-bold tabular-nums">{v}</div></div>
        ))}
      </div>
      <Card title={`${shown.length} test${shown.length === 1 ? '' : 's'}`} action={<div className="flex gap-2"><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search name, email, phone" className={`${input} w-48`} /><button onClick={csv} className={btnGhost}>Download CSV</button></div>}>
        {shown.length === 0 ? <Empty>No tests submitted yet.</Empty> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-xs text-gray-500 border-b border-cream-200">
                <th className="py-2 pr-3 font-medium">Student</th><th className="py-2 pr-3 font-medium">Score</th><th className="py-2 pr-3 font-medium">Correct / Wrong / Skipped</th><th className="py-2 pr-3 font-medium">Accuracy</th><th className="py-2 pr-3 font-medium">Time</th><th className="py-2 pr-3 font-medium">Expected rank</th><th className="py-2 font-medium">Date</th>
              </tr></thead>
              <tbody className="divide-y divide-cream-200">
                {shown.map(t => (
                  <tr key={t.id} onClick={() => setOpen(t.id)} className="cursor-pointer hover:bg-cream-50">
                    <td className="py-2.5 pr-3"><div className="font-semibold">{who(t)}</div><div className="text-xs text-gray-500">{t.student?.email || t.student?.phone || ''}</div></td>
                    <td className="py-2.5 pr-3 font-bold tabular-nums">{t.score}<span className="font-normal text-gray-400"> / {t.maxScore}</span></td>
                    <td className="py-2.5 pr-3 tabular-nums"><span className="text-forest-700">{t.rawCorrect}</span> / <span className="text-red-600">{t.rawWrong}</span> / <span className="text-gray-500">{(t.totalQuestions || 0) - (t.rawAttempted || 0)}</span></td>
                    <td className="py-2.5 pr-3 tabular-nums">{t.accuracy ?? 0}%</td>
                    <td className="py-2.5 pr-3 tabular-nums">{fmtMin(t.timeTaken)}</td>
                    <td className="py-2.5 pr-3 tabular-nums text-xs">{t.expectedRank?.min ? `${Number(t.expectedRank.min).toLocaleString('en-IN')}–${Number(t.expectedRank.max).toLocaleString('en-IN')}` : '—'}</td>
                    <td className="py-2.5 text-xs text-gray-500 whitespace-nowrap">{fmtDate(t.completedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      {open && <ResultDrawer api={api} id={open} onClose={() => setOpen(null)} />}
    </div>
  )
}

function ResultDrawer({ api, id, onClose }) {
  const [d, setD] = useState(null)
  const [err, setErr] = useState('')
  useEffect(() => { api('/result?id=' + encodeURIComponent(id)).then(setD).catch(e => setErr(e.message)) }, [api, id])
  const t = d?.test
  return (
    <Drawer onClose={onClose}>
      <div className="h-full flex flex-col">
        <div className="flex items-center justify-between border-b border-cream-200 px-5 py-4">
          <div><div className="font-bold">{t ? who(t) : 'Test'}</div><div className="text-xs text-gray-500">{t ? `${t.student?.email || t.student?.phone || ''} · ${fmtDate(t.completedAt)}` : ''}</div></div>
          <button onClick={onClose} className={btnGhost}>Close</button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {err && <ErrorBox>{err}</ErrorBox>}
          {!d && !err && <Center><Spinner /></Center>}
          {t && <>
            <div className="grid grid-cols-3 gap-3">
              {[['Score', `${t.score} / ${t.maxScore}`], ['Accuracy', (t.accuracy ?? 0) + '%'], ['Time', fmtMin(t.timeTaken)]].map(([l, v]) => (
                <div key={l} className="rounded-lg bg-cream-50 border border-cream-200 p-3"><div className="text-xs text-gray-500">{l}</div><div className="font-bold tabular-nums">{v}</div></div>
              ))}
            </div>
            {t.sectionScores && (
              <div>
                <div className="text-sm font-semibold mb-2">By subject</div>
                <table className="w-full text-sm"><tbody className="divide-y divide-cream-200">
                  {Object.entries(t.sectionScores).map(([sec, v]) => (
                    <tr key={sec}><td className="py-1.5 capitalize">{sec}</td><td className="py-1.5 tabular-nums font-semibold">{v.score}</td><td className="py-1.5 tabular-nums text-xs text-gray-500">{v.correct} correct · {v.wrong} wrong · {v.unattempted} skipped</td></tr>
                  ))}
                </tbody></table>
              </div>
            )}
            <div>
              <div className="text-sm font-semibold mb-2">Questions reached ({d.rows.length})</div>
              <table className="w-full text-xs">
                <thead><tr className="text-left text-gray-500 border-b border-cream-200"><th className="py-1.5 pr-2 font-medium">#</th><th className="py-1.5 pr-2 font-medium">Question</th><th className="py-1.5 pr-2 font-medium">Chose</th><th className="py-1.5 pr-2 font-medium">Key</th><th className="py-1.5 pr-2 font-medium">Time</th><th className="py-1.5 pr-2 font-medium">Changes</th><th className="py-1.5 font-medium">Order</th></tr></thead>
                <tbody className="divide-y divide-cream-100">
                  {d.rows.map(r => (
                    <tr key={r.n} className={r.result === 'correct' ? 'bg-forest-50/50' : r.result === 'wrong' ? 'bg-red-50/50' : ''}>
                      <td className="py-1.5 pr-2 tabular-nums">{r.n}</td>
                      <td className="py-1.5 pr-2"><span className="font-mono">{r.id}</span><div className="text-gray-500 capitalize">{r.section} · {r.topic}</div></td>
                      <td className="py-1.5 pr-2 font-semibold">{r.chosen === null ? <span className="text-gray-400">—</span> : L[r.chosen]}</td>
                      <td className="py-1.5 pr-2">{r.key === null ? '—' : L[r.key]}</td>
                      <td className="py-1.5 pr-2 tabular-nums">{r.timeSec != null ? r.timeSec + 's' : '—'}</td>
                      <td className="py-1.5 pr-2 tabular-nums">{r.changes || 0}</td>
                      <td className="py-1.5 tabular-nums">{r.order ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>}
        </div>
      </div>
    </Drawer>
  )
}

// ───────────────────────── small UI pieces ─────────────────────────

function Card({ title, action, children, className = '' }) {
  return (
    <section className={`rounded-xl bg-white border border-cream-300 ${className}`}>
      {title && <div className="flex items-center gap-3 border-b border-cream-200 px-5 py-3"><h2 className="font-semibold mr-auto">{title}</h2>{action}</div>}
      <div className="p-5">{children}</div>
    </section>
  )
}
function Field({ label, hint, children, className = '' }) {
  return <div className={`block mb-0 ${className}`}><div className="mb-1 flex items-baseline gap-2 text-sm font-medium text-forest-900">{label}{hint && <span className="text-xs font-normal text-gray-500">{hint}</span>}</div>{children}</div>
}
function Drawer({ children, onClose }) {
  useEffect(() => { const k = e => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [onClose])
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-forest-950/40" onClick={onClose} />
      <div className="absolute inset-y-0 right-0 w-full max-w-2xl bg-white shadow-2xl">{children}</div>
    </div>
  )
}
const StatusPill = ({ st }) => <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${st.cls}`}><span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />{st.label}</span>
const Chip = ({ children, tone }) => <span className={`rounded px-1.5 py-0.5 ${tone === 'gold' ? 'bg-gold-50 text-gold-700' : 'bg-cream-100 text-gray-600'}`}>{children}</span>
const Legend = ({ c, children }) => <span className="inline-flex items-center gap-1.5"><span className={`h-2 w-2 rounded-full ${c}`} />{children}</span>
const Empty = ({ children }) => <p className="py-10 text-center text-sm text-gray-500">{children}</p>
const Center = ({ children }) => <div className="min-h-[200px] flex items-center justify-center">{children}</div>
const Spinner = ({ small, light }) => <span className={`inline-block animate-spin rounded-full border-2 ${light ? 'border-white/40 border-t-white' : 'border-cream-300 border-t-forest-700'} ${small ? 'h-4 w-4' : 'h-8 w-8'}`} />
function ErrorBox({ children, onClose }) {
  return <div className="flex gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"><span className="flex-1 break-words">{children}</span>{onClose && <button onClick={onClose} aria-label="Dismiss">✕</button>}</div>
}
function Toast({ children, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 5000); return () => clearTimeout(t) }, [onClose, children])
  return <div className="flex gap-3 rounded-lg border border-forest-200 bg-forest-50 px-4 py-3 text-sm text-forest-800"><span className="flex-1">{children}</span><button onClick={onClose} aria-label="Dismiss">✕</button></div>
}

const pct = (a, b) => (b ? Math.round(((a || 0) / b) * 100) : 0) + '%'
function ago(iso) {
  if (!iso) return ''
  const s = (Date.now() - new Date(iso)) / 1000
  if (s < 60) return 'just now'
  if (s < 3600) return Math.floor(s / 60) + 'm ago'
  if (s < 86400) return Math.floor(s / 3600) + 'h ago'
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

const svg = d => function Icon({ className }) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className}>{d}</svg> }
const IconGrid = svg(<><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>)
const IconList = svg(<><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" /><circle cx="4.5" cy="12" r="1" /><circle cx="4.5" cy="18" r="1" /></>)
const IconPlus = svg(<><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></>)
const IconUpload = svg(<><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></>)
const IconClock = svg(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>)
const IconSearch = svg(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>)
const IconChart = svg(<><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>)
const IconMenu = svg(<path d="M4 6h16M4 12h16M4 18h16" />)

// ───────────────────────── helpers ─────────────────────────

function parseCsv(t) {
  const rows = []; let row = [], cell = '', q = false
  for (let i = 0; i < t.length; i++) {
    const c = t[i]
    if (q) { if (c === '"' && t[i + 1] === '"') { cell += '"'; i++ } else if (c === '"') q = false; else cell += c }
    else if (c === '"') q = true
    else if (c === ',') { row.push(cell); cell = '' }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = '' }
    else cell += c
  }
  if (cell || row.length) { row.push(cell); rows.push(row) }
  const [head, ...body] = rows.filter(r => r.some(x => x.trim()))
  const h = head.map(x => x.trim().toLowerCase())
  const g = (r, k) => (r[h.indexOf(k)] ?? '').trim()
  return body.map(r => ({
    number: Number(g(r, 'number')) || undefined, subject: g(r, 'subject'), topic: g(r, 'topic'), question: g(r, 'question').replace(/\\n/g, '\n'),
    options: ['a', 'b', 'c', 'd'].map(k => g(r, k)), correctAnswer: 'ABCD'.indexOf(g(r, 'answer').toUpperCase()), explanation: g(r, 'explanation'),
    difficulty: g(r, 'difficulty') || undefined, ncertRef: g(r, 'ncertref') || undefined,
  }))
}

function resizeImage(file, max) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s)
      const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height)
      resolve(c.toDataURL('image/jpeg', 0.8)); URL.revokeObjectURL(img.src)
    }
    img.onerror = reject
    img.src = URL.createObjectURL(file)
  })
}
