import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  LayoutGrid,
  List,
  MonitorPlay,
  PenTool,
  Pointer,
} from 'lucide-react'
import { useCallback, useEffect, useRef } from 'react'
import { DrawLayer } from '@/draw/DrawLayer'
import { DrawToolbar } from '@/draw/DrawToolbar'
import { useDrawStore } from '@/draw/drawStore'
import { NotesPanel } from '@/notes/NotesPanel'
import { useNotesStore } from '@/notes/notesStore'
import type { SlideDef } from '@/slides/types'
import { Blackout } from './Blackout'
import { useDeckStore } from './deckStore'
import { HelpDialog } from './HelpDialog'
import { useDeckKeyboard } from './keyboard'
import { Overview } from './Overview'
import { ProgressBar } from './ProgressBar'
import { ReferenceDrawer } from './ReferenceDrawer'
import { SlideTransition } from './SlideTransition'
import { Stage } from './Stage'
import { TipLayer } from './TipLayer'
import { Timer } from './Timer'
import { TocSidebar } from './TocSidebar'
import { useHashAndChannelSync } from './useHashSync'

interface DeckProps {
  slides: SlideDef[]
}

export function Deck({ slides }: DeckProps) {
  useHashAndChannelSync(slides, false)

  const setSlideCount = useDeckStore((s) => s.setSlideCount)
  useEffect(() => {
    setSlideCount(slides.length)
  }, [slides.length, setSlideCount])

  const slideIndex = useDeckStore((s) => s.slideIndex)
  const step = useDeckStore((s) => s.step)
  const direction = useDeckStore((s) => s.direction)
  const jumpBuffer = useDeckStore((s) => s.jumpBuffer)
  const next = useDeckStore((s) => s.next)
  const prev = useDeckStore((s) => s.prev)
  const toggleOverview = useDeckStore((s) => s.toggleOverview)
  const toggleToc = useDeckStore((s) => s.toggleToc)
  const toggleHelp = useDeckStore((s) => s.toggleHelp)
  const toggleRef = useDeckStore((s) => s.toggleRef)
  const refOpen = useDeckStore((s) => s.refOpen)

  const drawActive = useDrawStore((s) => s.drawActive)
  const laserActive = useDrawStore((s) => s.laserActive)
  const toggleDraw = useDrawStore((s) => s.toggleDraw)
  const toggleLaser = useDrawStore((s) => s.toggleLaser)
  const toggleStrokesVisible = useDrawStore((s) => s.toggleStrokesVisible)
  const undo = useDrawStore((s) => s.undo)
  const redo = useDrawStore((s) => s.redo)

  const notesOpen = useNotesStore((s) => s.open)
  const notesHeight = useNotesStore((s) => s.height)
  const toggleNotes = useNotesStore((s) => s.toggleOpen)

  const stageRef = useRef<HTMLDivElement | null>(null)
  const current = slides[slideIndex] ?? slides[0]
  const slideId = current?.id ?? 'empty'

  const handleUndo = useCallback(() => undo(slideId), [undo, slideId])
  const handleRedo = useCallback(() => redo(slideId), [redo, slideId])
  const handleEscape = useCallback(() => {
    const draw = useDrawStore.getState()
    if (draw.drawActive || draw.laserActive) {
      draw.toggleDraw(false)
      draw.toggleLaser(false)
      return true
    }
    const notes = useNotesStore.getState()
    if (notes.open) {
      notes.toggleOpen(false)
      return true
    }
    return false
  }, [])

  useDeckKeyboard({
    slides,
    onToggleDraw: () => toggleDraw(),
    onToggleLaser: () => toggleLaser(),
    onToggleStrokesVisible: () => toggleStrokesVisible(),
    onUndo: handleUndo,
    onRedo: handleRedo,
    onToggleNotes: () => toggleNotes(),
    onEscape: handleEscape,
  })

  if (!current) return null

  const SlideComp = current.Component
  const getSteps = (i: number) => slides[i]?.steps ?? 1
  const bottomInset = notesOpen ? notesHeight : 0

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#1b1e2b] select-none">
      <Stage
        stageRef={stageRef}
        bottomInset={bottomInset}
        overlay={<DrawLayer slideId={current.id} />}
      >
        <SlideTransition slideKey={current.id} direction={direction}>
          <SlideComp step={step} />
        </SlideTransition>
      </Stage>

      <TipLayer stageRef={stageRef} />

      {/* Compact top-left controls */}
      <div className="fixed top-3 left-3 z-30 flex items-center gap-1.5 opacity-60 transition-opacity hover:opacity-100">
        <button
          type="button"
          onClick={() => toggleToc()}
          title="Mục lục (M)"
          className="rounded-[6px] border border-[var(--rule)] bg-[var(--paper-3)] p-1.5 text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]"
        >
          <List className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => toggleOverview()}
          title="Tổng quan slide (O)"
          className="rounded-[6px] border border-[var(--rule)] bg-[var(--paper-3)] p-1.5 text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]"
        >
          <LayoutGrid className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() =>
            window.open(
              `${window.location.pathname}#/presenter/${slideIndex + 1}/${step}`,
              'baigiang-presenter',
              'width=1280,height=800',
            )
          }
          title="Mở cửa sổ Presenter (P)"
          className="rounded-[6px] border border-[var(--rule)] bg-[var(--paper-3)] p-1.5 text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]"
        >
          <MonitorPlay className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          data-ref-toggle="true"
          onClick={() => toggleRef()}
          title="Tra cứu nhanh RISC-V & xv6 (K)"
          className={`rounded-[6px] border p-1.5 ${
            refOpen
              ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent)]'
              : 'border-[var(--rule)] bg-[var(--paper-3)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Compact top-right status & draw/help triggers */}
      <div className="fixed top-3 right-3 z-30 flex items-center gap-1.5 opacity-65 transition-opacity hover:opacity-100">
        <Timer compact />
        <button
          type="button"
          data-draw-toggle="true"
          onClick={() => toggleDraw()}
          title="Vẽ trên slide (D)"
          className={`rounded-[6px] border p-1.5 ${
            drawActive
              ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent)]'
              : 'border-[var(--rule)] bg-[var(--paper-3)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]'
          }`}
        >
          <PenTool className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => toggleLaser()}
          title="Con trỏ laser (L)"
          className={`rounded-[6px] border p-1.5 ${
            laserActive
              ? 'border-[var(--red)] bg-[var(--accent-tint)] text-[var(--red)]'
              : 'border-[var(--rule)] bg-[var(--paper-3)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]'
          }`}
        >
          <Pointer className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => toggleHelp()}
          title="Phím tắt (?)"
          className="rounded-[6px] border border-[var(--rule)] bg-[var(--paper-3)] p-1.5 text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]"
        >
          <HelpCircle className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Compact bottom-left slide counter + nav */}
      <div
        className="fixed left-4 z-30 flex items-center gap-1.5 rounded-[6px] border border-[var(--rule)] bg-[var(--paper-3)]/90 px-2 py-1 text-xs text-[var(--muted)]"
        style={{ bottom: bottomInset + 14 }}
      >
        <button
          type="button"
          onClick={() => prev(getSteps)}
          title="Trước (Left)"
          className="rounded p-0.5 hover:text-[var(--ink)]"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
        <span className="mono tabular-nums px-1 text-[var(--ink)]">
          {slideIndex + 1} / {slides.length}
        </span>
        <button
          type="button"
          onClick={() => next(slides.length, getSteps)}
          title="Tiếp (Right)"
          className="rounded p-0.5 hover:text-[var(--ink)]"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Numeric jump indicator */}
      {jumpBuffer && (
        <div className="mono fixed top-14 left-1/2 z-40 -translate-x-1/2 rounded-[6px] border border-[var(--accent)] bg-[var(--paper-3)] px-3 py-1 text-sm text-[var(--accent)]">
          Nhảy tới slide #{jumpBuffer} (Enter)
        </div>
      )}

      <DrawToolbar slideId={current.id} stageRef={stageRef} bottomOffset={bottomInset + 16} />
      <NotesPanel slide={current} step={step} />
      <TocSidebar slides={slides} />
      <Overview slides={slides} />
      <ReferenceDrawer />
      <HelpDialog />
      <Blackout />
      <ProgressBar
        slideIndex={slideIndex}
        slideCount={slides.length}
        step={step}
        steps={current.steps}
      />
    </div>
  )
}
