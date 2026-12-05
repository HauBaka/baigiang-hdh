import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { SlideDef } from '@/slides/types'
import { useNotesStore } from '@/notes/notesStore'
import { useDeckStore } from './deckStore'
import { STAGE_H, STAGE_W } from './Stage'
import { Timer } from './Timer'
import { useHashAndChannelSync } from './useHashSync'
import { useDeckKeyboard } from './keyboard'

interface PresenterProps {
  slides: SlideDef[]
}

function ScaledPreview({ slide, step, maxW }: { slide: SlideDef | undefined; step: number; maxW: number }) {
  if (!slide) {
    return (
      <div className="flex h-full items-center justify-center rounded-[6px] border border-[var(--rule)] bg-[var(--paper-3)] text-sm text-[var(--soft)]">
        Hết bài giảng
      </div>
    )
  }
  const scale = maxW / STAGE_W
  const Comp = slide.Component
  return (
    <div
      className="relative overflow-hidden rounded-[6px] border border-[var(--rule-solid)] bg-[var(--paper)]"
      style={{ width: maxW, height: Math.round(STAGE_H * scale) }}
    >
      <div
        className="pointer-events-none"
        style={{
          width: STAGE_W,
          height: STAGE_H,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }}
      >
        <Comp step={step} />
      </div>
    </div>
  )
}

export function Presenter({ slides }: PresenterProps) {
  useHashAndChannelSync(slides, true)
  useDeckKeyboard({ slides, isPresenter: true })

  const slideIndex = useDeckStore((s) => s.slideIndex)
  const step = useDeckStore((s) => s.step)
  const next = useDeckStore((s) => s.next)
  const prev = useDeckStore((s) => s.prev)
  const userNotes = useNotesStore((s) => s.userNotes)
  const setUserNote = useNotesStore((s) => s.setUserNote)

  const [winW, setWinW] = useState(() => window.innerWidth)
  useEffect(() => {
    const onResize = () => setWinW(window.innerWidth)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const current = slides[slideIndex]
  const nextSlide = slides[slideIndex + 1]
  const getSteps = (i: number) => slides[i]?.steps ?? 1
  const mainW = Math.max(360, Math.min(780, Math.floor(winW * 0.52)))
  const nextW = Math.max(240, Math.min(440, Math.floor(winW * 0.3)))

  if (!current) return null

  return (
    <div className="flex h-screen flex-col bg-[#1b1e2b] text-[var(--ink)]">
      <header className="flex items-center justify-between border-b border-[var(--rule)] bg-[var(--paper-3)] px-5 py-3">
        <div className="flex items-center gap-4">
          <span className="mono text-xs uppercase tracking-widest text-[var(--accent)]">
            Presenter
          </span>
          <span className="text-sm font-medium">
            Slide {slideIndex + 1}/{slides.length}: {current.title}
          </span>
          <span className="mono text-xs text-[var(--soft)]">
            Bước {step + 1}/{current.steps}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Timer />
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => prev(getSteps)}
              className="inline-flex items-center gap-1 rounded-[6px] border border-[var(--rule)] bg-[var(--paper-2)] px-2.5 py-1 text-xs hover:border-[var(--accent)]"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Trước
            </button>
            <button
              type="button"
              onClick={() => next(slides.length, getSteps)}
              className="inline-flex items-center gap-1 rounded-[6px] border border-[var(--rule)] bg-[var(--paper-2)] px-2.5 py-1 text-xs hover:border-[var(--accent)]"
            >
              Tiếp <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-12 gap-5 p-5">
        <div className="col-span-7 flex flex-col gap-4 overflow-hidden">
          <div>
            <div className="mono mb-2 text-[11px] uppercase tracking-widest text-[var(--soft)]">
              Đang chiếu
            </div>
            <ScaledPreview slide={current} step={step} maxW={mainW} />
          </div>

          <div className="thin-scroll min-h-0 flex-1 overflow-y-auto rounded-[6px] border border-[var(--rule)] bg-[var(--paper)] p-4">
            <div className="mono mb-2 text-[11px] uppercase tracking-widest text-[var(--accent)]">
              Lời giảng từng bước
            </div>
            <div className="space-y-2">
              {current.notes.map((n, i) => (
                <div
                  key={i}
                  className={`rounded-[6px] border px-3 py-2 text-sm leading-relaxed ${
                    i === step
                      ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--ink)]'
                      : 'border-[var(--rule)] bg-[var(--paper-2)]/50 text-[var(--soft)]'
                  }`}
                >
                  <span className="mono mr-2 text-xs text-[var(--accent)]">[{i + 1}]</span>
                  {n}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-span-5 flex min-h-0 flex-col gap-4">
          <div>
            <div className="mono mb-2 text-[11px] uppercase tracking-widest text-[var(--soft)]">
              Slide kế tiếp {nextSlide ? `(${slideIndex + 2}. ${nextSlide.title})` : ''}
            </div>
            <ScaledPreview slide={nextSlide} step={0} maxW={nextW} />
          </div>

          <div className="flex min-h-0 flex-1 flex-col rounded-[6px] border border-[var(--rule)] bg-[var(--paper)] p-4">
            <div className="mono mb-2 text-[11px] uppercase tracking-widest text-[var(--soft)]">
              Ghi chú cá nhân (tự lưu)
            </div>
            <textarea
              value={userNotes[current.id] ?? ''}
              onChange={(e) => setUserNote(current.id, e.target.value)}
              placeholder="Ghi thêm ý riêng cho slide này..."
              className="thin-scroll mb-3 min-h-[84px] w-full resize-none rounded-[6px] border border-[var(--rule)] bg-[var(--paper-3)] p-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
            {current.qa && current.qa.length > 0 && (
              <div className="thin-scroll flex-1 space-y-2 overflow-y-auto">
                <div className="mono text-[11px] uppercase tracking-widest text-[var(--link)]">
                  Câu hỏi vấn đáp
                </div>
                {current.qa.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-[6px] border border-[var(--rule)] bg-[var(--paper-2)] p-2.5 text-xs"
                  >
                    <div className="font-semibold text-[var(--ink)]">{item.q}</div>
                    <div className="mt-1 leading-relaxed text-[var(--muted)]">{item.a}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
