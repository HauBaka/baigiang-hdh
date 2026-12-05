import { motion, useReducedMotion } from 'motion/react'
import { useDeckStore } from '@/deck/deckStore'
import type { Pt } from './Elbow'
import { FONT, T, toneColor, type ArrowTone } from './tokens'

interface PacketProps {
  points: Pt[]
  tone?: ArrowTone
  duration?: number
  delay?: number
  r?: number
  label?: string
  active?: boolean
}

function pullBackEnd(points: Pt[], offset = 16): Pt[] {
  if (points.length < 2) return points
  const out = points.map((p) => ({ ...p }))
  const last = out[out.length - 1]
  const prev = out[out.length - 2]
  const dx = last.x - prev.x
  const dy = last.y - prev.y
  const len = Math.hypot(dx, dy)
  if (len > 20) {
    const eff = len > offset + 8 ? offset : Math.max(12, len * 0.5)
    out[out.length - 1] = {
      x: last.x - (dx / len) * eff,
      y: last.y - (dy / len) * eff,
    }
  }
  return out
}

/**
 * Calm one-shot token traveling along orthogonal waypoints and parking cleanly at the checkpoint.
 * Replays smoothly whenever the user advances a step or presses Replay (R).
 */
export function Packet({
  points,
  tone = 'accent',
  duration = 0.78,
  delay = 0,
  r = 6.5,
  label,
  active = true,
}: PacketProps) {
  const reduced = useReducedMotion()
  const replayNonce = useDeckStore((s) => s.replayNonce)
  if (!active || points.length < 2) return null

  const color = toneColor(tone)
  const last = points[points.length - 1]
  const prev = points[points.length - 2]
  const dx = last.x - prev.x
  const dy = last.y - prev.y
  const halfPillW = label ? label.length * 4.3 + 12 : 0
  const pullback = !label
    ? 16
    : Math.abs(dx) >= Math.abs(dy)
      ? Math.max(20, halfPillW + 8)
      : dy < 0
        ? 40
        : 18
  const pathPts = pullBackEnd(points, pullback)
  const endPt = pathPts[pathPts.length - 1]

  if (reduced) {
    return (
      <g aria-hidden="true">
        <circle cx={endPt.x} cy={endPt.y} r={r} fill={color} stroke={T.paper} strokeWidth={1.6} />
      </g>
    )
  }

  // Distance-proportional keyframe timing for smooth constant travel speed
  const dists: number[] = [0]
  let total = 0
  for (let i = 1; i < pathPts.length; i++) {
    total += Math.hypot(pathPts[i].x - pathPts[i - 1].x, pathPts[i].y - pathPts[i - 1].y)
    dists.push(total)
  }
  const times = dists.map((d) => (total === 0 ? 0 : d / total))
  const xs = pathPts.map((p) => p.x)
  const ys = pathPts.map((p) => p.y)
  const travelDur = Math.min(1.05, Math.max(0.55, duration > 1.2 ? 0.8 : duration))
  const ptsKey = `${xs[0]},${ys[0]}->${endPt.x.toFixed(0)},${endPt.y.toFixed(0)}`

  return (
    <motion.g
      key={`${ptsKey}-${replayNonce}`}
      initial={{ x: xs[0], y: ys[0], opacity: 0.25 }}
      animate={{ x: xs, y: ys, opacity: 1 }}
      transition={{
        duration: travelDur,
        delay,
        times,
        ease: [0.22, 1, 0.36, 1],
      }}
      aria-hidden="true"
    >
      <circle cx={0} cy={0} r={r + 4} fill={color} opacity={0.22} />
      <circle cx={0} cy={0} r={r} fill={color} stroke={T.paper} strokeWidth={1.8} />
      {label && (
        <g transform={`translate(0, ${-r - 15})`}>
          <rect
            x={-(label.length * 4.3 + 8)}
            y={-11}
            width={label.length * 8.6 + 16}
            height={20}
            rx={4}
            fill={T.paper3}
            stroke={color}
            strokeWidth={1.1}
          />
          <text
            x={0}
            y={3}
            fill={T.ink}
            fontSize={12}
            fontWeight={600}
            fontFamily={FONT.mono}
            textAnchor="middle"
          >
            {label}
          </text>
        </g>
      )}
    </motion.g>
  )
}
