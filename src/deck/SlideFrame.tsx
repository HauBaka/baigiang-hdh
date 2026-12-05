import type { ReactNode } from 'react'
import {
  PHASE_META,
  SECTION_LABELS,
  type SlidePhase,
  type SlideSection,
} from '@/slides/types'
import { StepPlayer } from './StepPlayer'

interface SlideFrameProps {
  section: SlideSection
  phase?: SlidePhase
  title: string
  subtitle?: string
  step: number
  steps: number
  stepLabels?: string[]
  children: ReactNode
}

export function SlideFrame({
  section,
  phase,
  title,
  subtitle,
  step,
  steps,
  stepLabels,
  children,
}: SlideFrameProps) {
  const phaseInfo = phase ? PHASE_META[phase] : null

  return (
    <div className="relative flex h-full w-full flex-col bg-[var(--paper)] px-14 pt-9 pb-9 text-[var(--ink)]">
      <header className="mb-6 flex shrink-0 items-end justify-between border-b border-[var(--rule)] pb-4">
        <div className="min-w-0">
          <div className="mono mb-2 flex items-center gap-3 text-[13px] uppercase tracking-[0.14em]">
            <span className="text-[var(--soft)]">{SECTION_LABELS[section]}</span>
            {phaseInfo && (
              <span
                className="rounded-[4px] border px-2.5 py-0.5 text-[12px] font-bold tracking-[0.12em]"
                style={{
                  color: phaseInfo.color,
                  backgroundColor: phaseInfo.bg,
                  borderColor: phaseInfo.border,
                }}
              >
                {phaseInfo.label}
              </span>
            )}
            {subtitle && (
              <>
                <span className="text-[var(--rule-solid)]">/</span>
                <span className="text-[14px] normal-case tracking-normal text-[var(--muted)]">
                  {subtitle}
                </span>
              </>
            )}
          </div>
          <h1 className="serif text-[44px] leading-[1.12] font-normal tracking-[-0.01em] text-[var(--ink)]">
            {title}
          </h1>
        </div>

        <div className="mono shrink-0 pb-1 text-[14px] text-[var(--soft)]">
          Chặng {step + 1}/{steps}
        </div>
      </header>

      <main className="relative min-h-0 flex-1">{children}</main>

      <StepPlayer step={step} steps={steps} stepLabels={stepLabels} />
    </div>
  )
}
