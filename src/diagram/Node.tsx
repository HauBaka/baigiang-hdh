import { motion } from 'motion/react'
import { FONT, T } from './tokens'

export type NodeKind = 'default' | 'focal' | 'store' | 'link' | 'sage' | 'red' | 'dim'

interface NodeProps {
  x: number
  y: number
  w: number
  h: number
  tag?: string
  title: string
  sub?: string
  kind?: NodeKind
  active?: boolean
  pulse?: boolean
  dim?: boolean
}

function resolveStyle(kind: NodeKind) {
  switch (kind) {
    case 'focal':
      return { fill: T.accentTint, stroke: T.accent, tagStroke: T.accent, tagFill: T.accent }
    case 'link':
      return { fill: T.linkTint, stroke: T.link, tagStroke: T.link, tagFill: T.link }
    case 'sage':
      return { fill: T.sageTint, stroke: T.sage, tagStroke: T.sage, tagFill: T.sage }
    case 'red':
      return { fill: T.redTint, stroke: T.red, tagStroke: T.red, tagFill: T.red }
    case 'store':
      return { fill: T.paper3, stroke: T.ruleSolid, tagStroke: T.muted, tagFill: T.muted }
    case 'dim':
      return { fill: T.paper2, stroke: T.rule, tagStroke: T.soft, tagFill: T.soft }
    default:
      return { fill: T.paper2, stroke: T.ruleSolid, tagStroke: T.soft, tagFill: T.soft }
  }
}

export function Node({
  x,
  y,
  w,
  h,
  tag,
  title,
  sub,
  kind = 'default',
  active = false,
  pulse = false,
  dim = false,
}: NodeProps) {
  const isFocal = active || pulse || kind === 'focal'
  const st = resolveStyle(active && kind === 'default' ? 'focal' : kind)
  const cx = x + w / 2
  const tagW = tag ? Math.max(42, tag.length * 8 + 16) : 0
  const titleY = tag ? (sub ? y + h * 0.56 : y + h * 0.65) : sub ? y + h * 0.44 : y + h * 0.55
  const subY = titleY + 23

  return (
    <motion.g
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: dim ? 0.28 : 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Steady subtle focus frame (no infinite flashing) */}
      {isFocal && !dim && (
        <rect
          x={x - 4}
          y={y - 4}
          width={w + 8}
          height={h + 8}
          rx={9}
          fill="none"
          stroke={st.stroke}
          strokeOpacity={0.32}
          strokeWidth={1.5}
        />
      )}

      {/* 1. Opaque paper mask */}
      <rect x={x} y={y} width={w} height={h} rx={6} fill={T.paper} />

      {/* 2. Styled box */}
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={6}
        fill={st.fill}
        stroke={st.stroke}
        strokeWidth={isFocal ? 2 : 1.2}
      />

      {/* 3. Rectangular type tag (rx=2) */}
      {tag && (
        <g>
          <rect
            x={x + 12}
            y={y + 9}
            width={tagW}
            height={19}
            rx={2}
            fill="transparent"
            stroke={st.tagStroke}
            strokeOpacity={0.6}
            strokeWidth={1}
          />
          <text
            x={x + 12 + tagW / 2}
            y={y + 22}
            fill={st.tagFill}
            fontSize={11}
            fontWeight={600}
            fontFamily={FONT.mono}
            textAnchor="middle"
            letterSpacing="0.08em"
          >
            {tag.toUpperCase()}
          </text>
        </g>
      )}

      {/* 4. Node name (sans 600, larger & clearer) */}
      <text
        x={cx}
        y={titleY}
        fill={T.ink}
        fontSize={18.5}
        fontWeight={600}
        fontFamily={FONT.sans}
        textAnchor="middle"
      >
        {title}
      </text>

      {/* 5. Technical sublabel (mono) */}
      {sub && (
        <text
          x={cx}
          y={subY}
          fill={T.muted}
          fontSize={14}
          fontFamily={FONT.mono}
          textAnchor="middle"
        >
          {sub}
        </text>
      )}
    </motion.g>
  )
}
