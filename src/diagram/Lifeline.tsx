import { motion, useReducedMotion } from 'motion/react'
import { useDeckStore } from '@/deck/deckStore'
import { FONT, T, toneColor, type ArrowTone } from './tokens'

export interface LifelineActor {
  id: string
  x: number
  title: string
  sub?: string
  focal?: boolean
}

interface LifelineColumnsProps {
  actors: LifelineActor[]
  topY: number
  bottomY: number
  boxW?: number
  boxH?: number
  activeActor?: string
}

export function LifelineColumns({
  actors,
  topY,
  bottomY,
  boxW = 160,
  boxH = 58,
  activeActor,
}: LifelineColumnsProps) {
  return (
    <g>
      {actors.map((a) => {
        const isFocus = a.focal || activeActor === a.id
        return (
          <g key={a.id}>
            <line
              x1={a.x}
              y1={topY + boxH}
              x2={a.x}
              y2={bottomY}
              stroke={isFocus ? T.accent : T.ink}
              strokeOpacity={isFocus ? 0.55 : 0.2}
              strokeWidth={isFocus ? 1.8 : 1.2}
              strokeDasharray="4 4"
            />
            <rect
              x={a.x - boxW / 2}
              y={topY}
              width={boxW}
              height={boxH}
              rx={6}
              fill={T.paper}
            />
            <rect
              x={a.x - boxW / 2}
              y={topY}
              width={boxW}
              height={boxH}
              rx={6}
              fill={isFocus ? T.accentTint : T.paper2}
              stroke={isFocus ? T.accent : T.ruleSolid}
              strokeWidth={isFocus ? 2 : 1.2}
            />
            <text
              x={a.x}
              y={topY + (a.sub ? 25 : 34)}
              fill={T.ink}
              fontSize={16}
              fontWeight={600}
              fontFamily={FONT.sans}
              textAnchor="middle"
            >
              {a.title}
            </text>
            {a.sub && (
              <text
                x={a.x}
                y={topY + 46}
                fill={T.muted}
                fontSize={12.5}
                fontFamily={FONT.mono}
                textAnchor="middle"
              >
                {a.sub}
              </text>
            )}
          </g>
        )
      })}
    </g>
  )
}

interface SeqMessageProps {
  fromX: number
  toX: number
  y: number
  label: string
  tone?: ArrowTone
  dashed?: boolean
  visible?: boolean
  active?: boolean
  prefix?: string
}

/**
 * Calm sequence message: draws once and moves a one-shot indicator dot cleanly to the receiver.
 */
export function SeqMessage({
  fromX,
  toX,
  y,
  label,
  tone = 'muted',
  dashed = false,
  visible = true,
  active = false,
  prefix = 'dg',
}: SeqMessageProps) {
  const reduced = useReducedMotion()
  const replayNonce = useDeckStore((s) => s.replayNonce)
  const color = toneColor(tone)
  const midX = (fromX + toX) / 2
  const upper = label.toUpperCase()
  const maskW = Math.max(52, upper.length * 8.6 + 18)
  const dir = toX >= fromX ? 1 : -1
  const endDotX = toX - dir * 16

  return (
    <motion.g
      initial={{ opacity: 0 }}
      animate={{ opacity: visible ? 1 : 0.14 }}
      transition={{ duration: 0.24 }}
    >
      <motion.line
        key={active ? `msg-${replayNonce}` : 'static'}
        x1={fromX}
        y1={y}
        x2={toX}
        y2={y}
        stroke={color}
        strokeWidth={active ? 2.5 : 1.8}
        strokeDasharray={dashed ? '6 4' : undefined}
        markerEnd={`url(#${prefix}-arrow-${tone})`}
      />
      <rect x={midX - maskW / 2} y={y - 29} width={maskW} height={20} rx={3} fill={T.paper} />
      <text
        x={midX}
        y={y - 14}
        fill={active ? color : T.soft}
        fontSize={13}
        fontWeight={600}
        fontFamily={FONT.mono}
        textAnchor="middle"
        letterSpacing="0.06em"
      >
        {upper}
      </text>

      {active && visible && (
        <motion.circle
          key={`dot-${replayNonce}`}
          r={6}
          cy={y}
          fill={color}
          stroke={T.paper}
          strokeWidth={1.6}
          initial={{ cx: reduced ? endDotX : fromX, opacity: 0.3 }}
          animate={{ cx: endDotX, opacity: 1 }}
          transition={{ duration: reduced ? 0.05 : 0.65, ease: [0.22, 1, 0.36, 1] }}
        />
      )}
    </motion.g>
  )
}

export function ActivationBar({
  x,
  y,
  h,
  tone = 'muted',
  visible = true,
}: {
  x: number
  y: number
  h: number
  tone?: ArrowTone
  visible?: boolean
}) {
  const color = toneColor(tone)
  return (
    <motion.rect
      x={x - 5}
      y={y}
      width={10}
      height={h}
      rx={2}
      fill={tone === 'accent' ? T.accentTint : T.paper2}
      stroke={color}
      strokeWidth={1.2}
      initial={{ scaleY: 0, opacity: 0 }}
      animate={{ scaleY: visible ? 1 : 0.14, opacity: visible ? 1 : 0.14 }}
      style={{ transformOrigin: `${x}px ${y}px` }}
      transition={{ duration: 0.25 }}
    />
  )
}
