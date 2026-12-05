import { X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { SECTION_LABELS, SECTION_ORDER, type SlideDef } from '@/slides/types'
import { useDeckStore } from './deckStore'
import { STAGE_H, STAGE_W } from './Stage'

interface OverviewProps {
  slides: SlideDef[]
}

const THUMB_W = 288
const THUMB_SCALE = THUMB_W / STAGE_W
const THUMB_H = Math.round(STAGE_H * THUMB_SCALE)

export function Overview({ slides }: OverviewProps) {
  const open = useDeckStore((s) => s.overviewOpen)
  const slideIndex = useDeckStore((s) => s.slideIndex)
  const toggleOverview = useDeckStore((s) => s.toggleOverview)
  const goToSlide = useDeckStore((s) => s.goToSlide)

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex flex-col bg-[#161925]/96 text-[var(--ink)]"
        >
          <div className="flex items-center justify-between border-b border-[var(--rule)] px-6 py-4">
            <div>
              <div className="mono text-xs uppercase tracking-widest text-[var(--accent)]">
                Tổng quan (O)
              </div>
              <div className="text-sm text-[var(--muted)]">
                Chọn slide để nhảy tới. Bấm Esc hoặc O để đóng.
              </div>
            </div>
            <button
              type="button"
              onClick={() => toggleOverview(false)}
              className="rounded-[6px] border border-[var(--rule)] p-2 text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="thin-scroll flex-1 overflow-y-auto px-8 py-6">
            {SECTION_ORDER.map((sec) => {
              const items = slides
                .map((sl, idx) => ({ sl, idx }))
                .filter((x) => x.sl.section === sec)
              if (items.length === 0) return null
              return (
                <section key={sec} className="mb-8">
                  <div className="mono mb-3 flex items-center gap-3 text-xs uppercase tracking-[0.14em] text-[var(--soft)]">
                    <span>{SECTION_LABELS[sec]}</span>
                    <span className="h-px flex-1 bg-[var(--rule)]" />
                  </div>
                  <div className="flex flex-wrap gap-5">
                    {items.map(({ sl, idx }) => {
                      const active = idx === slideIndex
                      const Comp = sl.Component
                      return (
                        <button
                          key={sl.id}
                          type="button"
                          onClick={() => goToSlide(idx, slides.length, 0)}
                          className={`group flex flex-col overflow-hidden rounded-[6px] border text-left transition-colors ${
                            active
                              ? 'border-[var(--accent)] bg-[var(--accent-tint)]'
                              : 'border-[var(--rule)] bg-[var(--paper-2)] hover:border-[var(--link)]'
                          }`}
                          style={{ width: THUMB_W + 2 }}
                        >
                          <div
                            className="pointer-events-none relative overflow-hidden bg-[var(--paper)]"
                            style={{ width: THUMB_W, height: THUMB_H }}
                          >
                            <div
                              style={{
                                width: STAGE_W,
                                height: STAGE_H,
                                transform: `scale(${THUMB_SCALE})`,
                                transformOrigin: 'top left',
                              }}
                            >
                              <Comp step={Math.max(0, sl.steps - 1)} />
                            </div>
                          </div>
                          <div className="flex items-center justify-between gap-2 border-t border-[var(--rule)] px-2.5 py-2">
                            <span className="truncate text-xs font-medium text-[var(--ink)]">
                              {idx + 1}. {sl.title}
                            </span>
                            <span className="mono shrink-0 text-[10px] text-[var(--soft)]">
                              {sl.steps}b
                            </span>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </section>
              )
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
