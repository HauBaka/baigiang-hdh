import { ArrowRight, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useDeckStore } from './deckStore'

interface StepPlayerProps {
  step: number
  steps: number
  stepLabels?: string[]
}

/**
 * Interactive checkpoint bar inside SlideFrame:
 * - Click any checkpoint pill to jump directly there and run its transition.
 * - Click "Chạy tiếp" to animate to the next checkpoint and pause there.
 * - Click "Chạy lại" (R) to replay the current step transition.
 * - Optional "Tự chạy" auto-steps through remaining checkpoints of this slide, pausing cleanly at each.
 */
export function StepPlayer({ step, steps, stepLabels }: StepPlayerProps) {
  const slideIndex = useDeckStore((s) => s.slideIndex)
  const slideCount = useDeckStore((s) => s.slideCount)
  const setStep = useDeckStore((s) => s.setStep)
  const replayStep = useDeckStore((s) => s.replayStep)
  const nextSlide = useDeckStore((s) => s.nextSlide)

  const [autoPlay, setAutoPlay] = useState(false)

  // Reset autoplay whenever slide changes or reaches last step
  useEffect(() => {
    setAutoPlay(false)
  }, [slideIndex])

  useEffect(() => {
    if (!autoPlay) return
    if (step >= steps - 1) {
      setAutoPlay(false)
      return
    }
    const id = window.setTimeout(() => {
      useDeckStore.getState().setStep(step + 1)
    }, 2200)
    return () => window.clearTimeout(id)
  }, [autoPlay, step, steps])

  if (steps <= 1) return null

  const labels =
    stepLabels && stepLabels.length === steps
      ? stepLabels
      : Array.from({ length: steps }, (_, i) => `Bước ${i + 1}`)

  const isLastStep = step >= steps - 1
  const isLastSlide = slideIndex >= slideCount - 1

  return (
    <div
      data-step-player="true"
      className="mt-5 flex shrink-0 items-center justify-between gap-4 rounded-[8px] border border-[var(--rule-solid)] bg-[var(--paper-3)] px-4 py-2.5"
    >
      {/* Left: Replay + Auto-play */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          data-step-replay="true"
          onClick={() => {
            setAutoPlay(false)
            replayStep()
          }}
          title="Chạy lại hiệu ứng của chặng hiện tại (phím R)"
          className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--rule-solid)] bg-[var(--paper-2)] px-3 py-1.5 text-[14px] font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)]"
        >
          <RotateCcw className="h-4 w-4 text-[var(--muted)]" />
          <span>Chạy lại</span>
        </button>

        <button
          type="button"
          data-step-autoplay="true"
          onClick={() => {
            if (!autoPlay && isLastStep) {
              setStep(0)
              setAutoPlay(true)
            } else {
              setAutoPlay((v) => !v)
            }
          }}
          title="Tự động chạy lần lượt từng chặng trên slide này"
          className={`inline-flex items-center gap-1.5 rounded-[6px] border px-3 py-1.5 text-[14px] font-medium transition-colors ${
            autoPlay
              ? 'border-[var(--link)] bg-[rgba(115,159,223,0.16)] text-[var(--link)]'
              : 'border-[var(--rule)] bg-[var(--paper-2)]/70 text-[var(--muted)] hover:border-[var(--link)] hover:text-[var(--ink)]'
          }`}
        >
          {autoPlay ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          <span>{autoPlay ? 'Dừng' : 'Tự chạy'}</span>
        </button>
      </div>

      {/* Center: Clickable named checkpoint buttons */}
      <div className="flex min-w-0 flex-1 items-center justify-center gap-2 overflow-x-auto">
        {labels.map((label, idx) => {
          const active = idx === step
          const done = idx < step
          return (
            <button
              key={idx}
              type="button"
              data-step-btn={idx}
              onClick={() => {
                setAutoPlay(false)
                setStep(idx)
              }}
              className="inline-flex shrink-0 items-center gap-2 rounded-[6px] border px-3.5 py-1.5 text-[14px] font-medium transition-colors"
              style={{
                borderColor: active
                  ? 'var(--accent)'
                  : done
                    ? 'rgba(115, 159, 223, 0.4)'
                    : 'var(--rule)',
                backgroundColor: active
                  ? 'rgba(240, 138, 89, 0.16)'
                  : done
                    ? 'rgba(115, 159, 223, 0.08)'
                    : 'transparent',
                color: active ? 'var(--ink)' : done ? 'var(--muted)' : 'var(--soft)',
              }}
            >
              <span
                className="mono inline-flex h-5 w-5 items-center justify-center rounded-[4px] text-[12px] font-bold"
                style={{
                  backgroundColor: active
                    ? 'var(--accent)'
                    : done
                      ? 'rgba(115, 159, 223, 0.25)'
                      : 'var(--paper-2)',
                  color: active ? '#111111' : done ? 'var(--link)' : 'var(--soft)',
                }}
              >
                {idx + 1}
              </span>
              <span>{label}</span>
            </button>
          )
        })}
      </div>

      {/* Right: Primary "Chạy tiếp ->" checkpoint advance button */}
      <div className="flex shrink-0 items-center">
        {!isLastStep ? (
          <button
            type="button"
            data-step-next="true"
            onClick={() => {
              setAutoPlay(false)
              setStep(step + 1)
            }}
            className="inline-flex items-center gap-2 rounded-[6px] border border-[var(--accent)] bg-[var(--accent)] px-4 py-1.5 text-[15px] font-semibold text-[#111111] transition-opacity hover:opacity-90"
          >
            <span>Chạy tiếp</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            data-step-next="true"
            disabled={isLastSlide}
            onClick={() => {
              setAutoPlay(false)
              if (!isLastSlide) nextSlide(slideCount)
            }}
            className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--sage)] bg-[rgba(156,175,143,0.14)] px-4 py-1.5 text-[15px] font-semibold text-[var(--sage)] transition-opacity hover:opacity-90 disabled:opacity-35"
          >
            <span>{isLastSlide ? 'Hết bài' : 'Slide kế'}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  )
}
