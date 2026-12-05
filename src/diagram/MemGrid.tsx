import { motion } from 'motion/react'
import { T } from './tokens'

export interface PageCellState {
  index: number
  accessed?: boolean
  scanning?: boolean
  cleared?: boolean
  unmapped?: boolean
  label?: string
}

interface MemGridProps {
  pages: PageCellState[]
  columns?: number
  caption?: string
}

export function MemGrid({ pages, columns = 8, caption }: MemGridProps) {
  return (
    <div className="flex flex-col gap-2.5">
      {caption && (
        <div className="mono text-xs uppercase tracking-widest text-[var(--soft)]">
          {caption}
        </div>
      )}
      <div
        className="grid gap-2"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {pages.map((p) => {
          const border = p.scanning
            ? T.link
            : p.accessed
              ? T.accent
              : p.cleared
                ? T.sage
                : p.unmapped
                  ? T.rule
                  : T.ruleSolid
          const bg = p.scanning
            ? T.linkTint
            : p.accessed
              ? T.accentTint
              : p.cleared
                ? T.sageTint
                : p.unmapped
                  ? 'transparent'
                  : T.paper2

          return (
            <motion.div
              key={p.index}
              animate={{
                scale: p.scanning ? 1.06 : p.accessed ? 1.03 : 1,
                borderColor: border,
                backgroundColor: bg,
                opacity: p.unmapped ? 0.35 : 1,
              }}
              transition={{ duration: 0.22 }}
              className="relative flex flex-col items-center justify-between rounded-[6px] border px-2 py-2.5"
              style={{ borderStyle: p.unmapped ? 'dashed' : 'solid' }}
            >
              <span className="mono text-[11px] text-[var(--soft)]">P{p.index}</span>
              <span
                className="mono mt-1 text-xs font-bold"
                style={{
                  color: p.accessed
                    ? T.accent
                    : p.cleared
                      ? T.sage
                      : p.unmapped
                        ? T.soft
                        : T.muted,
                }}
              >
                {p.unmapped ? '---' : p.accessed ? 'A=1' : p.cleared ? 'A=0' : 'A=0'}
              </span>
              {p.label && (
                <span className="mono mt-0.5 text-[9px] text-[var(--muted)]">
                  {p.label}
                </span>
              )}
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
