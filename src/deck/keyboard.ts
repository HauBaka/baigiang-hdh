import { useEffect } from 'react'
import { useDrawStore, type DrawTool } from '@/draw/drawStore'
import type { SlideDef } from '@/slides/types'
import { useDeckStore } from './deckStore'

interface KeyboardOptions {
  slides: SlideDef[]
  isPresenter?: boolean
  onToggleDraw?: () => void
  onToggleLaser?: () => void
  onToggleStrokesVisible?: () => void
  onUndo?: () => void
  onRedo?: () => void
  onToggleNotes?: () => void
  onEscape?: () => boolean
}

function isEditable(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false
  const tag = el.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || el.isContentEditable
}

const DIGIT_TOOLS: Record<string, DrawTool> = {
  '1': 'pen',
  '2': 'highlighter',
  '3': 'line',
  '4': 'arrow',
  '5': 'rect',
  '6': 'ellipse',
  '7': 'callout',
  '8': 'text',
  '9': 'sticky',
}

export function useDeckKeyboard({
  slides,
  isPresenter = false,
  onToggleDraw,
  onToggleLaser,
  onToggleStrokesVisible,
  onUndo,
  onRedo,
  onToggleNotes,
  onEscape,
}: KeyboardOptions) {
  useEffect(() => {
    const getSteps = (idx: number) => slides[idx]?.steps ?? 1

    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditable(e.target)) {
        if (e.key === 'Escape' && e.target instanceof HTMLElement) {
          e.target.blur()
        }
        return
      }

      const st = useDeckStore.getState()
      const draw = useDrawStore.getState()
      const slideId = slides[st.slideIndex]?.id ?? ''

      // Undo / Redo for draw layer
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (onUndo || onRedo) {
          e.preventDefault()
          if (e.shiftKey) onRedo?.()
          else onUndo?.()
        }
        return
      }

      // Duplicate selected stroke while drawing (Ctrl+D)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
        if (draw.drawActive && draw.selectedId && slideId) {
          e.preventDefault()
          draw.duplicateStroke(slideId, draw.selectedId)
          return
        }
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return

      // Draw-mode exclusive shortcuts (only when draw mode is active)
      if (!isPresenter && draw.drawActive) {
        if ((e.key === 'Delete' || e.key === 'Backspace') && draw.selectedId && slideId) {
          e.preventDefault()
          draw.removeStroke(slideId, draw.selectedId)
          return
        }
        if (DIGIT_TOOLS[e.key]) {
          e.preventDefault()
          draw.setTool(DIGIT_TOOLS[e.key])
          return
        }
        const dl = e.key.toLowerCase()
        if (dl === 'v') {
          e.preventDefault()
          draw.setTool('select')
          return
        }
        if (dl === 'e') {
          e.preventDefault()
          draw.setTool('eraser')
          return
        }
        if (dl === 's') {
          e.preventDefault()
          draw.setTool('spotlight')
          return
        }
        if (dl === 'w' && slideId) {
          e.preventDefault()
          draw.cycleBoardMode(slideId)
          return
        }
      }

      // Digit jump buffer (when not drawing)
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault()
        st.appendJumpDigit(e.key)
        return
      }
      if (e.key === 'Enter' && st.jumpBuffer) {
        e.preventDefault()
        const num = Number.parseInt(st.jumpBuffer, 10)
        if (Number.isFinite(num) && num >= 1) {
          st.goToSlide(num - 1, slides.length, 0)
        } else {
          st.clearJumpBuffer()
        }
        return
      }
      if (e.key === 'Backspace' && st.jumpBuffer) {
        e.preventDefault()
        st.clearJumpBuffer()
        return
      }

      // Navigation works even while drawing
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault()
        st.clearJumpBuffer()
        if (e.shiftKey) st.nextSlide(slides.length)
        else st.next(slides.length, getSteps)
        return
      }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        st.clearJumpBuffer()
        if (e.shiftKey) st.prevSlide()
        else st.prev(getSteps)
        return
      }
      if (e.key === 'Home') {
        e.preventDefault()
        st.goToSlide(0, slides.length, 0)
        return
      }
      if (e.key === 'End') {
        e.preventDefault()
        st.goToSlide(slides.length - 1, slides.length, 0)
        return
      }
      if (e.key === 'Escape') {
        e.preventDefault()
        st.clearJumpBuffer()
        if (st.blackout) {
          st.toggleBlackout(false)
          return
        }
        if (st.helpOpen) {
          st.toggleHelp(false)
          return
        }
        if (st.refOpen) {
          st.toggleRef(false)
          return
        }
        if (st.overviewOpen) {
          st.toggleOverview(false)
          return
        }
        if (st.tocOpen) {
          st.toggleToc(false)
          return
        }
        if (draw.spotlightBySlide[slideId]) {
          draw.setSpotlight(slideId, null)
          return
        }
        onEscape?.()
        return
      }

      if (e.key === '?') {
        e.preventDefault()
        st.toggleHelp()
        return
      }

      const lower = e.key.toLowerCase()
      if (e.shiftKey && lower === 'r') {
        e.preventDefault()
        st.resetTimer()
        return
      }
      if (!e.shiftKey && lower === 'r') {
        e.preventDefault()
        st.replayStep()
        return
      }

      if (isPresenter) return

      switch (lower) {
        case 'o':
          e.preventDefault()
          st.toggleOverview()
          break
        case 'm':
          e.preventDefault()
          st.toggleToc()
          break
        case 'k':
          e.preventDefault()
          st.toggleRef()
          break
        case 'b':
          e.preventDefault()
          st.toggleBlackout()
          break
        case 'f':
          e.preventDefault()
          if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen?.().catch(() => {})
          } else {
            document.exitFullscreen?.().catch(() => {})
          }
          break
        case 'p':
          e.preventDefault()
          window.open(
            `${window.location.pathname}#/presenter/${st.slideIndex + 1}/${st.step}`,
            'baigiang-presenter',
            'width=1280,height=800',
          )
          break
        case 'd':
          e.preventDefault()
          onToggleDraw?.()
          break
        case 'l':
          e.preventDefault()
          onToggleLaser?.()
          break
        case 'h':
          e.preventDefault()
          onToggleStrokesVisible?.()
          break
        case 'n':
          e.preventDefault()
          onToggleNotes?.()
          break
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [
    slides,
    isPresenter,
    onToggleDraw,
    onToggleLaser,
    onToggleStrokesVisible,
    onUndo,
    onRedo,
    onToggleNotes,
    onEscape,
  ])
}
