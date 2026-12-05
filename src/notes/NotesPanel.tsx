import { ChevronDown, ChevronUp, MessageSquareText, StickyNote } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { SlideDef } from '@/slides/types'
import { useNotesStore } from './notesStore'

interface NotesPanelProps {
  slide: SlideDef
  step: number
}

export function NotesPanel({ slide, step }: NotesPanelProps) {
  const open = useNotesStore((s) => s.open)
  const height = useNotesStore((s) => s.height)
  const userNotes = useNotesStore((s) => s.userNotes)
  const hydrated = useNotesStore((s) => s.hydrated)
  const toggleOpen = useNotesStore((s) => s.toggleOpen)
  const setHeight = useNotesStore((s) => s.setHeight)
  const setUserNote = useNotesStore((s) => s.setUserNote)

  const [openQaIdx, setOpenQaIdx] = useState<number | null>(null)
  const draggingRef = useRef(false)

  useEffect(() => {
    setOpenQaIdx(null)
  }, [slide.id])

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!draggingRef.current) return
      const nextH = window.innerHeight - e.clientY
      setHeight(nextH)
    }
    const onUp = () => {
      draggingRef.current = false
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
  }, [setHeight])

  const personalText = userNotes[slide.id] ?? ''
  const qaList = slide.qa ?? []

  if (!open) {
    return (
      <button
        type="button"
        data-notes-toggle="true"
        onClick={() => toggleOpen(true)}
        className="fixed right-4 bottom-4 z-30 inline-flex items-center gap-2 rounded-[6px] border border-[var(--rule-solid)] bg-[var(--paper-3)] px-3 py-1.5 text-xs text-[var(--ink)] transition-colors hover:border-[var(--accent)]"
        title="Mở ghi chú và câu hỏi vấn đáp (N)"
      >
        <StickyNote className="h-3.5 w-3.5 text-[var(--accent)]" />
        <span className="mono">
          Ghi chú {step + 1}/{slide.steps}
        </span>
        {personalText.trim().length > 0 && (
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--sage)]" />
        )}
        <ChevronUp className="h-3.5 w-3.5 text-[var(--soft)]" />
      </button>
    )
  }

  return (
    <AnimatePresence>
      <motion.section
        data-notes-drawer="true"
        initial={{ y: height }}
        animate={{ y: 0 }}
        exit={{ y: height }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        style={{ height }}
        className="fixed right-0 bottom-0 left-0 z-30 flex flex-col border-t border-[var(--rule-solid)] bg-[var(--paper-3)] text-[var(--ink)]"
      >
        {/* Drag handle */}
        <div
          onMouseDown={() => {
            draggingRef.current = true
          }}
          className="flex h-3 cursor-ns-resize items-center justify-center border-b border-[var(--rule)] bg-[var(--paper-2)]/60 hover:bg-[var(--accent-tint)]"
          title="Kéo để đổi chiều cao ngăn ghi chú"
        >
          <span className="h-[3px] w-10 rounded-full bg-[var(--rule-solid)]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--rule)] px-4 py-1.5">
          <div className="flex items-center gap-3">
            <span className="mono text-[11px] uppercase tracking-widest text-[var(--accent)]">
              Ghi chú bước {step + 1}/{slide.steps}
            </span>
            <span className="text-xs text-[var(--soft)]">{slide.title}</span>
          </div>
          <button
            type="button"
            data-notes-toggle="true"
            onClick={() => toggleOpen(false)}
            className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--rule)] px-2 py-0.5 text-xs text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]"
          >
            Thu gọn (N)
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Content grid */}
        <div className="grid min-h-0 flex-1 grid-cols-12 gap-4 px-4 py-2.5">
          {/* Step speaker notes */}
          <div className="thin-scroll col-span-6 overflow-y-auto pr-1">
            <div className="space-y-1.5">
              {slide.notes.map((n, idx) => (
                <div
                  key={idx}
                  className={`rounded-[6px] border px-3 py-1.5 text-xs leading-relaxed transition-colors ${
                    idx === step
                      ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--ink)]'
                      : 'border-transparent text-[var(--soft)] opacity-75'
                  }`}
                >
                  <span className="mono mr-2 text-[11px] text-[var(--accent)]">
                    [{idx + 1}]
                  </span>
                  {n}
                </div>
              ))}
            </div>
          </div>

          {/* Personal editable note */}
          <div className="col-span-3 flex min-h-0 flex-col">
            <label
              htmlFor="personal-note-input"
              className="mono mb-1 text-[10px] uppercase tracking-widest text-[var(--soft)]"
            >
              Ghi chú riêng (tự lưu)
            </label>
            <textarea
              id="personal-note-input"
              data-personal-note="true"
              disabled={!hydrated}
              value={personalText}
              onChange={(e) => setUserNote(slide.id, e.target.value)}
              placeholder="Ghi chú thêm cho slide này..."
              className="thin-scroll min-h-0 flex-1 resize-none rounded-[6px] border border-[var(--rule)] bg-[var(--paper)] p-2 text-xs leading-relaxed text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </div>

          {/* Collapsible QA list */}
          <div className="thin-scroll col-span-3 overflow-y-auto pr-1">
            <div className="mono mb-1 flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[var(--link)]">
              <MessageSquareText className="h-3 w-3" />
              Hỏi đáp ({qaList.length})
            </div>
            {qaList.length === 0 ? (
              <div className="text-xs text-[var(--soft)]">
                Chưa có câu hỏi riêng ở slide này.
              </div>
            ) : (
              <div className="space-y-1">
                {qaList.map((item, idx) => {
                  const expanded = openQaIdx === idx
                  return (
                    <div
                      key={idx}
                      className="rounded-[6px] border border-[var(--rule)] bg-[var(--paper)]"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenQaIdx(expanded ? null : idx)}
                        className="flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-xs font-medium text-[var(--ink)] hover:text-[var(--accent)]"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 shrink-0 text-[var(--soft)] transition-transform ${
                            expanded ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {expanded && (
                        <div className="border-t border-[var(--rule)] px-2.5 py-1.5 text-xs leading-relaxed text-[var(--muted)]">
                          {item.a}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </motion.section>
    </AnimatePresence>
  )
}
