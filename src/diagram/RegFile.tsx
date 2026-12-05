import { motion } from 'motion/react'
import { T } from './tokens'

export interface RegEntry {
  name: string
  offset?: string
  value: string
  role?: string
  tone?: 'default' | 'accent' | 'link' | 'sage'
  active?: boolean
}

interface RegFileProps {
  title: string
  registers: RegEntry[]
  columns?: 1 | 2
}

export function RegFile({ title, registers, columns = 2 }: RegFileProps) {
  return (
    <div className="flex flex-col overflow-hidden rounded-[6px] border border-[var(--rule-solid)] bg-[var(--paper-3)]">
      <div className="flex items-center justify-between border-b border-[var(--rule)] bg-[var(--paper-2)]/80 px-4 py-2">
        <span className="mono text-xs font-semibold uppercase tracking-widest text-[var(--ink)]">
          {title}
        </span>
        <span className="mono text-[11px] text-[var(--soft)]">RISC-V 64-bit</span>
      </div>
      <div
        className="grid gap-2 p-3"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {registers.map((reg) => {
          const accent =
            reg.tone === 'accent' || reg.active
              ? T.accent
              : reg.tone === 'link'
                ? T.link
                : reg.tone === 'sage'
                  ? T.sage
                  : T.rule
          const bg =
            reg.tone === 'accent' || reg.active
              ? T.accentTint
              : reg.tone === 'link'
                ? T.linkTint
                : reg.tone === 'sage'
                  ? T.sageTint
                  : T.paper2

          return (
            <motion.div
              key={reg.name}
              animate={{
                borderColor: accent,
                backgroundColor: bg,
                scale: reg.active ? 1.02 : 1,
              }}
              transition={{ duration: 0.22 }}
              className="flex items-center justify-between gap-2 rounded-[5px] border px-3 py-2"
            >
              <div className="flex items-baseline gap-2">
                <span className="mono text-sm font-bold text-[var(--ink)]">{reg.name}</span>
                {reg.offset && (
                  <span className="mono text-[11px] text-[var(--soft)]">{reg.offset}</span>
                )}
              </div>
              <div className="text-right">
                <div
                  className="mono text-sm font-semibold"
                  style={{
                    color:
                      reg.tone === 'accent' || reg.active
                        ? T.accent
                        : reg.tone === 'link'
                          ? T.link
                          : reg.tone === 'sage'
                            ? T.sage
                            : T.ink,
                  }}
                >
                  {reg.value}
                </div>
                {reg.role && (
                  <div className="mono text-[10px] text-[var(--soft)]">{reg.role}</div>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
