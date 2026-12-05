import { ChevronDown } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { useDeckStore } from '@/deck/deckStore'
import { SlideFrame } from '@/deck/SlideFrame'
import type { SlideQA, SlideSection } from '@/slides/types'

interface QASlideProps {
  section: SlideSection
  title: string
  subtitle: string
  items: SlideQA[]
  step: number
  stepLabels?: string[]
}

export function QASlide({ section, title, subtitle, items, step, stepLabels }: QASlideProps) {
  const setStep = useDeckStore((s) => s.setStep)
  const [manualOpen, setManualOpen] = useState<Record<number, boolean>>({})

  useEffect(() => {
    setManualOpen({})
  }, [step])

  const basicIndices = useMemo(
    () => items.map((it, idx) => (it.tier === 'basic' ? idx : -1)).filter((i) => i >= 0),
    [items],
  )
  const oralIndices = useMemo(
    () => items.map((it, idx) => (it.tier !== 'basic' ? idx : -1)).filter((i) => i >= 0),
    [items],
  )
  const hasTiers = basicIndices.length > 0 && oralIndices.length > 0

  const activeTier: 'basic' | 'oral' = hasTiers
    ? items[step]?.tier === 'basic'
      ? 'basic'
      : 'oral'
    : 'oral'

  const visibleIndices = hasTiers
    ? activeTier === 'basic'
      ? basicIndices
      : oralIndices
    : items.map((_, i) => i)

  const labels =
    stepLabels && stepLabels.length === items.length
      ? stepLabels
      : items.map((it, i) =>
          it.tier === 'basic' ? `Gốc ${i + 1}` : `Vấn đáp ${hasTiers ? i + 1 - basicIndices.length : i + 1}`,
        )

  return (
    <SlideFrame
      section={section}
      phase="qa"
      title={title}
      subtitle={subtitle}
      step={step}
      steps={items.length}
      stepLabels={labels}
    >
      <div className="flex h-full flex-col gap-4 py-1">
        {hasTiers && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-qa-tier="basic"
                onClick={() => setStep(basicIndices[0])}
                className={`mono rounded-[5px] border px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                  activeTier === 'basic'
                    ? 'border-[var(--link)] bg-[var(--link-tint)] text-[var(--link)]'
                    : 'border-[var(--rule-solid)] bg-[var(--paper-2)] text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                Củng cố khái niệm gốc ({basicIndices.length})
              </button>
              <button
                type="button"
                data-qa-tier="oral"
                onClick={() => setStep(oralIndices[0])}
                className={`mono rounded-[5px] border px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                  activeTier === 'oral'
                    ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent)]'
                    : 'border-[var(--rule-solid)] bg-[var(--paper-2)] text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                Câu hỏi xoáy Vấn đáp ({oralIndices.length})
              </button>
            </div>
            <span className="mono text-xs text-[var(--soft)]">
              Bấm thẻ câu hỏi để mở/đóng đáp án độc lập
            </span>
          </div>
        )}

        <div className="grid min-h-0 flex-1 grid-cols-2 gap-5">
          {visibleIndices.map((idx, localPos) => {
            const item = items[idx]
            const isStepFocused = idx === step
            const isRevealed = idx === step || !!manualOpen[idx]
            const isLastOdd = visibleIndices.length % 2 === 1 && localPos === visibleIndices.length - 1
            const isBasic = item.tier === 'basic'

            return (
              <motion.div
                key={item.q}
                animate={{ opacity: isRevealed ? 1 : 0.65 }}
                transition={{ duration: 0.2 }}
                onClick={() =>
                  setManualOpen((m) => ({ ...m, [idx]: !(m[idx] ?? idx === step) }))
                }
                className={`flex cursor-pointer flex-col justify-start rounded-[8px] border bg-[var(--paper-2)] p-6 transition-colors ${
                  isLastOdd ? 'col-span-2' : ''
                } ${
                  isStepFocused
                    ? isBasic
                      ? 'border-[var(--link)] bg-[var(--link-tint)]'
                      : 'border-[var(--accent)] bg-[var(--accent-tint)]'
                    : 'border-[var(--rule-solid)] hover:border-[var(--link)]'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-baseline gap-3">
                    <span
                      className="mono shrink-0 rounded-[4px] border px-2 py-0.5 text-xs font-bold"
                      style={{
                        borderColor: isStepFocused
                          ? isBasic
                            ? 'var(--link)'
                            : 'var(--accent)'
                          : 'var(--rule-solid)',
                        color: isStepFocused
                          ? isBasic
                            ? 'var(--link)'
                            : 'var(--accent)'
                          : 'var(--soft)',
                      }}
                    >
                      {isBasic ? `B${localPos + 1}` : `Q${localPos + 1}`}
                    </span>
                    <h3 className="text-[20.5px] leading-snug font-semibold text-[var(--ink)]">
                      {item.q}
                    </h3>
                  </div>
                  <ChevronDown
                    className={`mt-1 h-5 w-5 shrink-0 text-[var(--soft)] transition-transform ${
                      isRevealed
                        ? isBasic
                          ? 'rotate-180 text-[var(--link)]'
                          : 'rotate-180 text-[var(--accent)]'
                        : ''
                    }`}
                  />
                </div>

                <AnimatePresence initial={false}>
                  {isRevealed && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <p className="mt-3.5 border-t border-[var(--rule)] pt-3.5 text-[18px] leading-relaxed text-[var(--muted)]">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </div>
      </div>
    </SlideFrame>
  )
}
