import { motion } from 'motion/react'
import { FONT, T, toneColor, type ArrowTone } from './tokens'

interface ArrowLabelProps {
  x: number
  y: number
  text: string
  tone?: ArrowTone
  visible?: boolean
  align?: 'center' | 'left' | 'right'
}

export function ArrowLabel({
  x,
  y,
  text,
  tone = 'muted',
  visible = true,
  align = 'center',
}: ArrowLabelProps) {
  const upper = text.toUpperCase()
  const charW = 9
  const padX = 10
  const w = Math.max(42, Math.round(upper.length * charW + padX * 2))
  const h = 22
  const rx = align === 'center' ? x - w / 2 : align === 'left' ? x : x - w
  const tx = rx + w / 2
  const fill = tone === 'muted' ? T.soft : toneColor(tone)

  return (
    <motion.g
      initial={{ opacity: 0 }}
      animate={{ opacity: visible ? 1 : 0.16 }}
      transition={{ duration: 0.22 }}
    >
      <rect x={rx} y={y - h / 2} width={w} height={h} rx={3} fill={T.paper} />
      <text
        x={tx}
        y={y + 4.5}
        fill={fill}
        fontSize={13}
        fontWeight={600}
        fontFamily={FONT.mono}
        textAnchor="middle"
        letterSpacing="0.06em"
      >
        {upper}
      </text>
    </motion.g>
  )
}
