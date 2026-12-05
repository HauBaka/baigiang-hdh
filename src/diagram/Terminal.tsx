import { motion } from 'motion/react'
import TextType from '@/components/reactbits/TextType'

interface TerminalProps {
  title?: string
  command?: string
  lines: string[]
  visibleCount?: number
  highlightLine?: (line: string, index: number) => 'accent' | 'sage' | 'link' | 'red' | null
  typingKey?: string | number
  className?: string
}

export function Terminal({
  title = 'xv6-riscv :: qemu-system-riscv64',
  command,
  lines,
  visibleCount,
  highlightLine,
  typingKey,
  className = '',
}: TerminalProps) {
  const shown = visibleCount === undefined ? lines : lines.slice(0, visibleCount)

  return (
    <div
      className={`flex h-full flex-col overflow-hidden rounded-[6px] border border-[var(--rule-solid)] bg-[#191d2a] ${className}`}
    >
      <div className="flex items-center justify-between border-b border-[var(--rule)] bg-[var(--paper-2)]/80 px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--red)]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--yellow)]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--sage)]/80" />
          <span className="mono ml-2 text-xs text-[var(--muted)]">{title}</span>
        </div>
        <span className="mono text-[11px] uppercase tracking-widest text-[var(--soft)]">
          QEMU OUTPUT
        </span>
      </div>

      <div className="mono thin-scroll flex-1 overflow-auto p-5 text-[16px] leading-[1.6]">
        {command && (
          <div className="mb-3 flex items-baseline gap-2 text-[var(--ink)]">
            <span className="text-[var(--accent)]">$</span>
            <TextType
              key={typingKey ?? command}
              text={command}
              typingSpeed={34}
              loop={false}
              showCursor
              cursorStyle="block"
              cursorColor="#f08a59"
              className="text-[var(--ink)]"
            />
          </div>
        )}

        <div className="space-y-0.5">
          {shown.map((line, i) => {
            const hl = highlightLine?.(line, i) ?? null
            const color =
              hl === 'accent'
                ? 'var(--accent)'
                : hl === 'sage'
                  ? 'var(--sage)'
                  : hl === 'link'
                    ? 'var(--link)'
                    : hl === 'red'
                      ? 'var(--red)'
                      : 'var(--muted)'
            return (
              <motion.div
                key={`${i}-${line.slice(0, 12)}`}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.18, delay: Math.min(i * 0.025, 0.35) }}
                className="whitespace-pre rounded-[3px] px-1.5"
                style={{
                  color,
                  backgroundColor:
                    hl === 'accent'
                      ? 'rgba(240, 138, 89, 0.12)'
                      : hl === 'sage'
                        ? 'rgba(156, 175, 143, 0.1)'
                        : 'transparent',
                }}
              >
                {line || ' '}
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
