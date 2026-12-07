import { useEffect, useRef, useState, type RefObject } from 'react'
import { lookupTip, type Tip } from './tips'

const WORD = /[\w.]/

/** Từ dưới con trỏ, hoặc null nếu con trỏ không nằm đúng trên chữ. */
function wordAt(x: number, y: number): { word: string; rect: DOMRect } | null {
  const doc = document as Document & {
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null
    caretRangeFromPoint?: (x: number, y: number) => Range | null
  }
  let node: Node | null = null
  let off = 0
  const pos = doc.caretPositionFromPoint?.(x, y)
  if (pos) {
    node = pos.offsetNode
    off = pos.offset
  } else {
    const r = doc.caretRangeFromPoint?.(x, y)
    if (r) {
      node = r.startContainer
      off = r.startOffset
    }
  }
  if (!node || node.nodeType !== Node.TEXT_NODE) return null
  const text = node.textContent ?? ''
  let a = off
  let b = off
  while (a > 0 && WORD.test(text[a - 1])) a--
  while (b < text.length && WORD.test(text[b])) b++
  if (a === b) return null
  const range = document.createRange()
  range.setStart(node, a)
  range.setEnd(node, b)
  const rect = Array.from(range.getClientRects()).find(
    (r) => x >= r.left - 1 && x <= r.right + 1 && y >= r.top - 1 && y <= r.bottom + 1,
  )
  return rect ? { word: text.slice(a, b), rect } : null
}

export function TipLayer({ stageRef }: { stageRef: RefObject<HTMLDivElement | null> }) {
  const [tip, setTip] = useState<{ tip: Tip; x: number; y: number } | null>(null)
  const lastKey = useRef('')

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    let raf = 0
    const onMove = (e: MouseEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const hit = wordAt(e.clientX, e.clientY)
        const found = hit && lookupTip(hit.word)
        if (!hit || !found) {
          lastKey.current = ''
          setTip(null)
          return
        }
        const key = `${found.name}@${Math.round(hit.rect.left)},${Math.round(hit.rect.top)}`
        if (key === lastKey.current) return
        lastKey.current = key
        setTip({ tip: found, x: hit.rect.left, y: hit.rect.bottom })
      })
    }
    const hide = () => {
      lastKey.current = ''
      setTip(null)
    }
    stage.addEventListener('mousemove', onMove)
    stage.addEventListener('mouseleave', hide)
    window.addEventListener('keydown', hide)
    return () => {
      cancelAnimationFrame(raf)
      stage.removeEventListener('mousemove', onMove)
      stage.removeEventListener('mouseleave', hide)
      window.removeEventListener('keydown', hide)
    }
  }, [stageRef])

  if (!tip) return null
  const W = 380
  const left = Math.max(8, Math.min(tip.x, window.innerWidth - W - 8))
  const flip = tip.y + 130 > window.innerHeight
  return (
    <div
      role="tooltip"
      className="pointer-events-none fixed z-50 rounded-[8px] border px-3 py-2 shadow-lg"
      style={{
        left,
        width: W,
        ...(flip ? { bottom: window.innerHeight - tip.y + 28 } : { top: tip.y + 6 }),
        background: '#232736',
        borderColor: 'rgba(240,138,89,0.55)',
        color: '#f5f5f5',
      }}
    >
      <div className="mono text-[15px] font-bold" style={{ color: '#f08a59' }}>
        {tip.tip.name}
      </div>
      <div className="text-[14px] font-semibold">{tip.tip.full}</div>
      <div className="text-[14px] leading-snug" style={{ color: '#bfc0c0' }}>
        {tip.tip.vi}
      </div>
      {tip.tip.src && (
        <div className="mono mt-1 text-[12px]" style={{ color: '#739fdf' }}>
          {tip.tip.src}
        </div>
      )}
    </div>
  )
}
