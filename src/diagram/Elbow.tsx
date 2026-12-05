import { motion, useReducedMotion } from 'motion/react'
import { useDeckStore } from '@/deck/deckStore'
import { toneColor, type ArrowTone } from './tokens'

export interface Pt {
  x: number
  y: number
}

/**
 * Generates an orthogonal SVG path with rounded right-angle elbows (r=8 by default).
 */
export function elbowPath(pts: Pt[], radius = 8): string {
  if (pts.length === 0) return ''
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`
  let d = `M ${pts[0].x} ${pts[0].y}`
  for (let i = 1; i < pts.length - 1; i++) {
    const prev = pts[i - 1]
    const curr = pts[i]
    const next = pts[i + 1]
    const dx1 = curr.x - prev.x
    const dy1 = curr.y - prev.y
    const len1 = Math.hypot(dx1, dy1)
    const dx2 = next.x - curr.x
    const dy2 = next.y - curr.y
    const len2 = Math.hypot(dx2, dy2)
    if (len1 === 0 || len2 === 0) continue
    const r = Math.min(radius, len1 / 2, len2 / 2)
    const p1x = curr.x - (dx1 / len1) * r
    const p1y = curr.y - (dy1 / len1) * r
    const p2x = curr.x + (dx2 / len2) * r
    const p2y = curr.y + (dy2 / len2) * r
    d += ` L ${p1x.toFixed(1)} ${p1y.toFixed(1)} Q ${curr.x} ${curr.y} ${p2x.toFixed(1)} ${p2y.toFixed(1)}`
  }
  const last = pts[pts.length - 1]
  d += ` L ${last.x} ${last.y}`
  return d
}

interface ElbowProps {
  points: Pt[]
  tone?: ArrowTone
  dashed?: boolean
  openHead?: boolean
  noHead?: boolean
  prefix?: string
  visible?: boolean
  flow?: boolean
  strokeWidth?: number
  radius?: number
  delay?: number
}

/**
 * Calm orthogonal connector. Draws smoothly once on reveal / replay (when active via `flow`),
 * then settles cleanly with zero distracting infinite dash loops.
 */
export function Elbow({
  points,
  tone = 'muted',
  dashed = false,
  openHead = false,
  noHead = false,
  prefix = 'dg',
  visible = true,
  flow = false,
  strokeWidth = 2.2,
  radius = 8,
  delay = 0,
}: ElbowProps) {
  const reduced = useReducedMotion()
  const replayNonce = useDeckStore((s) => s.replayNonce)
  const d = elbowPath(points, radius)
  const color = toneColor(tone)
  const marker = noHead
    ? undefined
    : openHead
      ? `url(#${prefix}-arrow-open)`
      : `url(#${prefix}-arrow-${tone})`

  return (
    <g>
      <motion.path
        key={flow ? `active-${replayNonce}` : 'static'}
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={flow ? strokeWidth + 0.5 : strokeWidth}
        strokeDasharray={dashed ? '6 5' : undefined}
        markerEnd={visible ? marker : undefined}
        initial={{ pathLength: reduced ? (visible ? 1 : 0.2) : 0, opacity: visible ? 1 : 0.14 }}
        animate={{
          pathLength: visible ? 1 : 0.25,
          opacity: visible ? 1 : 0.14,
        }}
        transition={{ duration: reduced ? 0.05 : 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      />
    </g>
  )
}
