'use client'

// Renders bank questions the way a printed exam paper does:
//   • Match List / Column  → bordered two-column table (List-I | List-II)
//   • (A)(B)(C) statements → one statement per line, hanging labels
//   • a/b                  → stacked fraction,  x^(2) → superscript,  H2SO4 → H₂SO₄
//   • [word]               → underlined (official papers mark underlines this way)

const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' }
const FORMULA = /^(\d*)((?:\(?[A-Z][a-z]?\d*\)?\d*)+)(\((?:g|l|s|aq)\))?([,.;:]?)$/

function chem(tok) {
  const m = tok.match(FORMULA)
  if (!m || !/\d/.test(m[2]) || !/[A-Z]/.test(m[2])) return tok
  // Skip things like "V2", "Q1", "A1" that are labels, not formulas
  if (/^[A-Z]\d$/.test(m[2]) && !/^(H2|O2|N2|O3|I2|F2)$/.test(m[2])) return tok
  return m[1] + m[2].replace(/\d/g, d => SUB[d]) + (m[3] || '') + (m[4] || '')
}

const FRAC = /(\(?[\w²³⁻¹√π.+−-]{1,9}\)?)\/(\(?[\w²³⁻¹√π.+−-]{1,9}\)?)/

function fracSide(s) {
  return s.startsWith('(') && s.endsWith(')') && !/[()]/.test(s.slice(1, -1)) ? s.slice(1, -1) : s
}

function Frac({ n, d }) {
  return (
    <span className="inline-flex flex-col items-center align-middle mx-[2px] leading-none text-[0.88em]">
      <span className="px-[2px] pb-[2px]">{n}</span>
      <span className="px-[2px] pt-[2px] border-t border-current">{d}</span>
    </span>
  )
}

// Inline formatter: underline → superscript → fraction → chemical subscripts
export function Inline({ text = '' }) {
  const out = []
  let k = 0
  String(text).split(/(\[[a-z][a-z' -]{4,}\])/).forEach((seg, si) => {
    if (si % 2) { out.push(<u key={k++}>{seg.slice(1, -1)}</u>); return }
    seg.split(/(\^\([^)]{1,20}\)|\^-?[\w]{1,4})/).forEach((p, pi) => {
      if (pi % 2) { out.push(<sup key={k++}>{p.replace(/^\^\(?|\)$/g, '')}</sup>); return }
      p.split(/(\s+)/).forEach(tok => {
        const fm = tok.match(new RegExp('^(.*?)' + FRAC.source + '(.*)$'))
        if (fm && !/^[a-z]{2,}$/.test(fm[2]) && !/^[a-z]{2,}$/.test(fm[3]) && !/^https?:/.test(tok)) {
          let n = fm[2], d = fm[3], wrap = false
          if (n.startsWith('(') && !n.includes(')') && d.endsWith(')') && !d.includes('(')) { n = n.slice(1); d = d.slice(0, -1); wrap = /√$/.test(fm[1]) }
          if (fm[1]) out.push(chem(fm[1]))
          if (wrap) out.push('(')
          out.push(<Frac key={k++} n={fracSide(n)} d={fracSide(d)} />)
          if (wrap) out.push(')')
          if (fm[4]) out.push(fm[4])
        } else out.push(chem(tok))
      })
    })
  })
  return <>{out}</>
}

// ─── Parsing ────────────────────────────────────────────────────────────────
const LEFT_SETS = [['a', 'b', 'c', 'd', 'e'], ['A', 'B', 'C', 'D', 'E']]
const RIGHT_SETS = [['i', 'ii', 'iii', 'iv', 'v'], ['I', 'II', 'III', 'IV', 'V'], ['P', 'Q', 'R', 'S', 'T'], ['p', 'q', 'r', 's', 't'], ['1', '2', '3', '4', '5']]
const LABEL = /\(([a-eA-E]|[ivIV]{1,3}|V|v|[P-Tp-t]|[1-5])\)|(?:^|\s)([A-Ea-e]|I{1,3}|IV|V)\.\s/g

function labelsIn(text) {
  const res = []
  for (const m of text.matchAll(LABEL)) {
    const lab = m[1] || m[2]
    const start = m.index + (/^\s/.test(m[0]) ? 1 : 0)
    res.push({ lab, start, end: m.index + m[0].length })
  }
  return res
}

function takeRun(labels, from, set) {
  const run = []
  let want = 0
  for (let i = from; i < labels.length && want < set.length; i++) {
    if (labels[i].lab === set[want]) { run.push({ ...labels[i], idx: i }); want++ }
  }
  return run.length >= 2 ? run : null
}

const TAIL = /\s*((?:Choose|Select|Identify|Pick|Mark)\b.*|Codes?\s*:.*)$/is
const HEAD = /\s*(?:List|Column)\s*[-–]?\s*(?:I{1,2}|1|2)\s*[:.]?/gi

function clean(s) { return s.replace(HEAD, ' ').replace(/\s+/g, ' ').trim() }
const TRAIL_HEAD = /([.:?])(?:\s*(?:List|Column)\s*[-–]?\s*(?:I{1,2}|1|2)\s*[:.]?)+\s*$/i

function parseMatch(text) {
  if (!/(match|list\s*[-–]?\s*i|column\s*[-–]?\s*i)/i.test(text)) return null
  const labels = labelsIn(text)
  for (const L of LEFT_SETS) {
    const left = takeRun(labels, 0, L)
    if (!left) continue
    for (const R of RIGHT_SETS) {
      const right = takeRun(labels, left[0].idx + 1, R)
      if (!right || right.length < left.length - 1) continue
      const all = [...left.map(x => ({ ...x, side: 'L' })), ...right.map(x => ({ ...x, side: 'R' }))].sort((a, b) => a.start - b.start)
      let tail = ''
      let stop = text.length
      const tm = text.slice(all[all.length - 1].end).match(TAIL)
      if (tm) { tail = tm[1].trim(); stop = all[all.length - 1].end + tm.index }
      all.forEach((x, i) => { x.text = clean(text.slice(x.end, i + 1 < all.length ? all[i + 1].start : stop)) })
      const rows = Math.max(left.length, right.length)
      const L2 = all.filter(x => x.side === 'L')
      const R2 = all.filter(x => x.side === 'R')
      const intro = text.slice(0, left[0].start).replace(TRAIL_HEAD, '$1').replace(/\s+/g, ' ').trim()
      const heads = /column/i.test(text) ? ['Column-I', 'Column-II'] : ['List-I', 'List-II']
      return { intro, rows, L: L2, R: R2, tail, heads }
    }
  }
  return null
}

function parseStatements(text) {
  const labels = labelsIn(text)
  for (const set of [['A', 'B', 'C', 'D', 'E'], ['a', 'b', 'c', 'd', 'e'], ['I', 'II', 'III', 'IV', 'V'], ['i', 'ii', 'iii', 'iv', 'v']]) {
    // the intro may mention "(A) and (B)" — start from the last occurrence of the first label
    const firsts = labels.map((l, i) => (l.lab === set[0] ? i : -1)).filter(i => i >= 0)
    for (const f of firsts.reverse()) {
      const run = takeRun(labels, f, set)
      if (!run || run.length < 2) continue
      let last = text.slice(run[run.length - 1].end)
      let tail = ''
      const tm = last.match(/\s*((?:Choose|Select|Identify|Which|How many|In the light|Pick)\b.*)$/is)
      if (tm) { tail = tm[1].trim(); last = last.slice(0, tm.index) }
      const items = run.map((x, i) => ({ lab: x.lab, text: (i === run.length - 1 ? last : text.slice(x.end, run[i + 1].start)).replace(/\s+/g, ' ').trim() }))
      if (items.some(it => !it.text)) continue
      return { intro: text.slice(0, run[0].start).replace(/\s+/g, ' ').trim(), items, tail }
    }
  }
  return null
}

// ─── Component ──────────────────────────────────────────────────────────────
export default function PaperQuestion({ text = '', number }) {
  const match = parseMatch(text)
  const stmts = !match && parseStatements(text)

  const Num = number != null ? <span className="font-bold mr-2 select-none">{number}.</span> : null

  if (match) {
    return (
      <div className="space-y-3">
        <p>{Num}<Inline text={match.intro} /></p>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[0.95em]">
            <thead>
              <tr className="bg-cream-100">
                <th colSpan={2} className="border border-forest-900/30 px-2 py-1.5 text-left font-bold">{match.heads[0]}</th>
                <th colSpan={2} className="border border-forest-900/30 px-2 py-1.5 text-left font-bold">{match.heads[1]}</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: match.rows }).map((_, i) => (
                <tr key={i} className="align-top">
                  <td className="border border-forest-900/30 px-2 py-1.5 w-9 font-semibold">{match.L[i] && `${match.L[i].lab}.`}</td>
                  <td className="border border-forest-900/30 px-2 py-1.5">{match.L[i] && <Inline text={match.L[i].text} />}</td>
                  <td className="border border-forest-900/30 px-2 py-1.5 w-10 font-semibold">{match.R[i] && `${match.R[i].lab}.`}</td>
                  <td className="border border-forest-900/30 px-2 py-1.5">{match.R[i] && <Inline text={match.R[i].text} />}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {match.tail && <p><Inline text={match.tail} /></p>}
      </div>
    )
  }

  if (stmts) {
    return (
      <div className="space-y-2.5">
        {stmts.intro && <p>{Num}<Inline text={stmts.intro} /></p>}
        <ol className="space-y-1.5">
          {stmts.items.map((it, i) => (
            <li key={i} className="flex gap-2.5">
              <span className="font-semibold w-8 flex-shrink-0">{it.lab}.</span>
              <span className="min-w-0"><Inline text={it.text} /></span>
            </li>
          ))}
        </ol>
        {stmts.tail && <p><Inline text={stmts.tail} /></p>}
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {String(text).split(/\n+/).map((line, i) => (
        <p key={i}>{i === 0 && Num}<Inline text={line} /></p>
      ))}
    </div>
  )
}
