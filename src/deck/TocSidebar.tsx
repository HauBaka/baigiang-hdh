import { X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { SECTION_LABELS, SECTION_ORDER, type SlideDef } from '@/slides/types'
import { useDeckStore } from './deckStore'

interface TocSidebarProps {
  slides: SlideDef[]
}

export function TocSidebar({ slides }: TocSidebarProps) {
  const open = useDeckStore((s) => s.tocOpen)
  const slideIndex = useDeckStore((s) => s.slideIndex)
  const toggleToc = useDeckStore((s) => s.toggleToc)
  const goToSlide = useDeckStore((s) => s.goToSlide)

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => toggleToc(false)}
            className="fixed inset-0 z-40 bg-black/45"
          />
          <motion.aside
            initial={{ x: -340 }}
            animate={{ x: 0 }}
            exit={{ x: -340 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 bottom-0 left-0 z-50 flex w-[340px] flex-col border-r border-[var(--rule-solid)] bg-[var(--paper-3)] text-[var(--ink)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--rule)] px-4 py-3">
              <div>
                <div className="mono text-[11px] uppercase tracking-widest text-[var(--accent)]">
                  Mục lục
                </div>
                <div className="text-sm text-[var(--muted)]">{slides.length} slide</div>
              </div>
              <button
                type="button"
                onClick={() => toggleToc(false)}
                className="rounded-[6px] border border-[var(--rule)] p-1 text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="thin-scroll flex-1 overflow-y-auto px-3 py-3">
              {SECTION_ORDER.map((sec) => {
                const items = slides
                  .map((sl, idx) => ({ sl, idx }))
                  .filter((x) => x.sl.section === sec)
                if (items.length === 0) return null
                return (
                  <div key={sec} className="mb-4">
                    <div className="mono mb-1.5 px-2 text-[10px] uppercase tracking-[0.14em] text-[var(--soft)]">
                      {SECTION_LABELS[sec]}
                    </div>
                    <div className="space-y-0.5">
                      {items.map(({ sl, idx }) => {
                        const active = idx === slideIndex
                        return (
                          <button
                            key={sl.id}
                            type="button"
                            onClick={() => {
                              goToSlide(idx, slides.length, 0)
                              toggleToc(false)
                            }}
                            className={`flex w-full items-center gap-2.5 rounded-[6px] border px-2.5 py-1.5 text-left text-xs transition-colors ${
                              active
                                ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--ink)]'
                                : 'border-transparent text-[var(--muted)] hover:border-[var(--rule)] hover:bg-[var(--paper-2)] hover:text-[var(--ink)]'
                            }`}
                          >
                            <span className="mono w-5 shrink-0 text-right text-[11px] text-[var(--soft)]">
                              {idx + 1}
                            </span>
                            <span className="truncate">{sl.title}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
