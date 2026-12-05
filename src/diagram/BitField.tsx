import { motion } from 'motion/react'
import { T } from './tokens'

export interface BitCell {
  bit: number
  value: 0 | 1
  label?: string
  tone?: 'default' | 'accent' | 'link' | 'sage' | 'red'
}

interface BitFieldProps {
  cells: BitCell[]
  caption?: string
  activeBits?: number[]
  showIndices?: boolean
  columns?: number
}

function cellColors(tone: BitCell['tone'], isOne: boolean, isActive: boolean) {
  if (isActive || tone === 'accent') {
    return {
      bg: isOne ? 'rgba(240,138,89,0.22)' : 'rgba(240,138,89,0.08)',
      border: T.accent,
      text: isOne ? T.accent : T.ink,
    }
  }
  if (tone === 'link') {
    return {
      bg: isOne ? T.linkTint : T.paper3,
      border: T.link,
      text: isOne ? T.link : T.muted,
    }
  }
  if (tone === 'sage') {
    return {
      bg: isOne ? T.sageTint : T.paper3,
      border: T.sage,
      text: isOne ? T.sage : T.muted,
    }
  }
  if (tone === 'red') {
    return {
      bg: isOne ? T.redTint : T.paper3,
      border: T.red,
      text: isOne ? T.red : T.muted,
    }
  }
  return {
    bg: isOne ? 'rgba(245,245,245,0.09)' : T.paper3,
    border: isOne ? T.ruleSolid : T.rule,
    text: isOne ? T.ink : T.soft,
  }
}

export function BitField({
  cells,
  caption,
  activeBits = [],
  showIndices = true,
  columns,
}: BitFieldProps) {
  const activeSet = new Set(activeBits)
  return (
    <div className="flex flex-col gap-2">
      {caption && (
        <div className="mono text-xs uppercase tracking-widest text-[var(--soft)]">
          {caption}
        </div>
      )}
      <div
        className="grid gap-1.5"
        style={{
          gridTemplateColumns: `repeat(${columns ?? cells.length}, minmax(0, 1fr))`,
        }}
      >
        {cells.map((c) => {
          const isActive = activeSet.has(c.bit)
          const st = cellColors(c.tone, c.value === 1, isActive)
          return (
            <motion.div
              key={c.bit}
              animate={{
                scale: isActive ? 1.07 : 1,
                borderColor: st.border,
                backgroundColor: st.bg,
              }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              className="flex flex-col items-center justify-center rounded-[4px] border py-1.5"
            >
              {showIndices && (
                <span className="mono text-[10px] leading-none text-[var(--soft)]">
                  {c.bit}
                </span>
              )}
              <motion.span
                key={`${c.bit}-${c.value}`}
                initial={{ rotateX: 90, opacity: 0.4 }}
                animate={{ rotateX: 0, opacity: 1 }}
                transition={{ duration: 0.24 }}
                className="mono mt-1 text-base font-bold leading-none"
                style={{ color: st.text }}
              >
                {c.value}
              </motion.span>
              {c.label && (
                <span className="mono mt-1 text-[9px] uppercase text-[var(--muted)]">
                  {c.label}
                </span>
              )}
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
