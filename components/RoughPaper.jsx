'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Pencil, Eraser, Trash2, X, Plus, ChevronLeft, ChevronRight, Undo2 } from 'lucide-react'

// Rough sheet for a test: draw/write with mouse, finger or stylus.
// Pages are kept for the whole test (like the rough sheet in the exam hall).
export default function RoughPaper({ open, onClose }) {
  const canvasRef = useRef(null)
  const wrapRef = useRef(null)
  const pagesRef = useRef([null])      // dataURL per page
  const historyRef = useRef([])        // undo stack for current page
  const drawing = useRef(false)
  const last = useRef(null)
  const [page, setPage] = useState(0)
  const [count, setCount] = useState(1)
  const [tool, setTool] = useState('pen')
  const [size, setSize] = useState(2)

  // size canvas to its box, redraw saved page
  const fit = () => {
    const c = canvasRef.current, w = wrapRef.current
    if (!c || !w) return
    const dpr = window.devicePixelRatio || 1
    const r = w.getBoundingClientRect()
    c.width = r.width * dpr; c.height = r.height * dpr
    c.style.width = r.width + 'px'; c.style.height = r.height + 'px'
    const ctx = c.getContext('2d'); ctx.scale(dpr, dpr)
    restore(pagesRef.current[page])
  }
  const restore = (url) => {
    const c = canvasRef.current; if (!c) return
    const ctx = c.getContext('2d')
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, c.width, c.height); ctx.restore()
    if (url) { const img = new Image(); img.onload = () => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(img, 0, 0, c.width, c.height); ctx.restore() }; img.src = url }
  }
  const save = () => { if (canvasRef.current) pagesRef.current[page] = canvasRef.current.toDataURL() }

  useEffect(() => {
    if (!open) return
    const t = setTimeout(fit, 30)
    window.addEventListener('resize', fit)
    const esc = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => { clearTimeout(t); window.removeEventListener('resize', fit); window.removeEventListener('keydown', esc) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, page])

  const pt = (e) => { const r = canvasRef.current.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }
  const down = (e) => {
    e.preventDefault()
    canvasRef.current.setPointerCapture(e.pointerId)
    historyRef.current.push(canvasRef.current.toDataURL()); historyRef.current = historyRef.current.slice(-20)
    drawing.current = true; last.current = pt(e)
    move(e)
  }
  const move = (e) => {
    if (!drawing.current) return
    const ctx = canvasRef.current.getContext('2d'), p = pt(e)
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    ctx.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over'
    ctx.strokeStyle = '#123524'
    ctx.lineWidth = tool === 'eraser' ? 22 : size * (e.pressure && e.pointerType === 'pen' ? 0.5 + e.pressure : 1)
    ctx.beginPath(); ctx.moveTo(last.current.x, last.current.y); ctx.lineTo(p.x, p.y); ctx.stroke()
    last.current = p
  }
  const up = () => { if (drawing.current) { drawing.current = false; save() } }

  const undo = () => { const u = historyRef.current.pop(); if (u !== undefined) { restore(u); pagesRef.current[page] = u } }
  const clear = () => { if (!confirm('Clear this rough page?')) return; historyRef.current.push(canvasRef.current.toDataURL()); restore(null); pagesRef.current[page] = null }
  const go = (i) => { save(); historyRef.current = []; setPage(i) }
  const addPage = () => { save(); pagesRef.current.push(null); historyRef.current = []; setCount(c => c + 1); setPage(pagesRef.current.length - 1) }

  if (!open || typeof document === 'undefined') return null
  const btn = (active) => `h-9 px-3 rounded-lg text-sm font-semibold inline-flex items-center gap-1.5 border transition ${active ? 'bg-forest-800 text-white border-forest-800' : 'bg-white border-cream-300 text-forest-800 hover:border-forest-500'}`

  return createPortal(
    <div className="fixed inset-0 z-[100] bg-black/40 flex items-end sm:items-center justify-center sm:p-4" onClick={onClose}>
      <div className="w-full sm:max-w-3xl h-[88dvh] sm:h-[80vh] bg-cream-50 rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-2 px-3 py-2.5 border-b border-cream-300 flex-wrap">
          <p className="font-bold text-forest-950 mr-auto">Rough Paper</p>
          <button className={btn(tool === 'pen')} onClick={() => setTool('pen')}><Pencil className="w-4 h-4" /><span className="hidden sm:inline">Pen</span></button>
          {tool === 'pen' && (
            <select value={size} onChange={e => setSize(Number(e.target.value))} className="h-9 px-2 rounded-lg border border-cream-300 bg-white text-sm" aria-label="Pen size">
              <option value={1.5}>Thin</option><option value={2}>Normal</option><option value={3.5}>Thick</option>
            </select>
          )}
          <button className={btn(tool === 'eraser')} onClick={() => setTool('eraser')}><Eraser className="w-4 h-4" /><span className="hidden sm:inline">Eraser</span></button>
          <button className={btn(false)} onClick={undo} title="Undo"><Undo2 className="w-4 h-4" /></button>
          <button className={btn(false)} onClick={clear} title="Clear page"><Trash2 className="w-4 h-4" /></button>
          <button className="h-9 w-9 rounded-lg inline-flex items-center justify-center hover:bg-cream-200" onClick={onClose} aria-label="Close rough paper"><X className="w-5 h-5" /></button>
        </div>
        <div ref={wrapRef} className="flex-1 relative bg-white touch-none"
          style={{ backgroundImage: 'linear-gradient(#e8eef0 1px, transparent 1px)', backgroundSize: '100% 28px' }}>
          <canvas ref={canvasRef} className={`absolute inset-0 ${tool === 'eraser' ? 'cursor-cell' : 'cursor-crosshair'}`}
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} onPointerCancel={up} />
        </div>
        <div className="flex items-center justify-between px-3 py-2 border-t border-cream-300 text-sm">
          <div className="flex items-center gap-1">
            <button className={btn(false)} disabled={page === 0} onClick={() => go(page - 1)} aria-label="Previous page"><ChevronLeft className="w-4 h-4" /></button>
            <span className="px-2 font-semibold text-forest-800">Page {page + 1} / {count}</span>
            <button className={btn(false)} disabled={page >= count - 1} onClick={() => go(page + 1)} aria-label="Next page"><ChevronRight className="w-4 h-4" /></button>
          </div>
          <button className={btn(false)} onClick={addPage}><Plus className="w-4 h-4" />New page</button>
        </div>
      </div>
    </div>,
    document.body
  )
}
