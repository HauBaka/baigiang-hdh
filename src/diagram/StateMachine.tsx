import { motion } from 'motion/react'
import { FONT, T, toneColor, type ArrowTone } from './tokens'

interface StateBoxProps {
  x: number
  y: number
  w?: number
  h?: number
  name: string
  sub?: string
  active?: boolean
  tone?: ArrowTone
  dim?: boolean
}

export function StateBox({
  x,
  y,
  w = 172,
  h = 68,
  name,
  sub,
  active = false,
  tone = 'muted',
  dim = false,
}: StateBoxProps) {
  const stroke = active ? toneColor(tone === 'muted' ? 'accent' : tone) : T.ruleSolid
  const fill = active
    ? tone === 'sage'
      ? T.sageTint
      : tone === 'link'
        ? T.linkTint
        : tone === 'red'
          ? T.redTint
          : T.accentTint
    : T.paper2

  return (
    <motion.g animate={{ opacity: dim ? 0.28 : 1 }} transition={{ duration: 0.24 }}>
      {active && !dim && (
        <rect
          x={x - 4}
          y={y - 4}
          width={w + 8}
          height={h + 8}
          rx={10}
          fill="none"
          stroke={stroke}
          strokeOpacity={0.35}
          strokeWidth={1.6}
        />
      )}
      <rect x={x} y={y} width={w} height={h} rx={8} fill={T.paper} />
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={8}
        fill={fill}
        stroke={stroke}
        strokeWidth={active ? 2.2 : 1.2}
      />
      <text
        x={x + w / 2}
        y={y + (sub ? 29 : h / 2 + 6)}
        fill={T.ink}
        fontSize={17}
        fontWeight={600}
        fontFamily={FONT.mono}
        textAnchor="middle"
      >
        {name}
      </text>
      {sub && (
        <text
          x={x + w / 2}
          y={y + 52}
          fill={T.muted}
          fontSize={13.5}
          fontFamily={FONT.sans}
          textAnchor="middle"
        >
          {sub}
        </text>
      )}
    </motion.g>
  )
}
