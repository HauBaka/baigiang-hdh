import { create } from 'zustand'

export type NavDirection = 1 | -1

export interface HashTarget {
  slide: number
  step: number
  presenter: boolean
}

export function parseHash(hash: string, slideCount: number, getSteps: (idx: number) => number): HashTarget {
  const clean = hash.replace(/^#\/?/, '')
  if (clean.startsWith('presenter')) {
    const parts = clean.split('/')
    const rawSlide = Number.parseInt(parts[1] ?? '1', 10)
    const rawStep = Number.parseInt(parts[2] ?? '0', 10)
    const maxSlide = Math.max(0, slideCount - 1)
    const slide = Number.isFinite(rawSlide) ? Math.min(Math.max(0, rawSlide - 1), maxSlide) : 0
    const maxStep = Math.max(0, getSteps(slide) - 1)
    const step = Number.isFinite(rawStep) ? Math.min(Math.max(0, rawStep), maxStep) : 0
    return { slide, step, presenter: true }
  }
  const parts = clean.split('/').filter(Boolean)
  const rawSlide = Number.parseInt(parts[0] ?? '1', 10)
  const rawStep = Number.parseInt(parts[1] ?? '0', 10)
  const maxSlide = Math.max(0, slideCount - 1)
  const slide = Number.isFinite(rawSlide) ? Math.min(Math.max(0, rawSlide - 1), maxSlide) : 0
  const maxStep = Math.max(0, getSteps(slide) - 1)
  const step = Number.isFinite(rawStep) ? Math.min(Math.max(0, rawStep), maxStep) : 0
  return { slide, step, presenter: false }
}

export function formatHash(slide: number, step: number, presenter = false): string {
  return presenter ? `#/presenter/${slide + 1}/${step}` : `#/${slide + 1}/${step}`
}

interface DeckState {
  slideIndex: number
  step: number
  slideCount: number
  direction: NavDirection
  replayNonce: number
  overviewOpen: boolean
  tocOpen: boolean
  helpOpen: boolean
  refOpen: boolean
  blackout: boolean
  jumpBuffer: string
  timerStart: number
  timerPausedAt: number | null
  timerElapsedMs: number

  setSlideCount: (n: number) => void
  setPosition: (slideIndex: number, step: number, direction?: NavDirection) => void
  setStep: (step: number) => void
  replayStep: () => void
  next: (slideCount: number, getSteps: (idx: number) => number) => void
  prev: (getSteps: (idx: number) => number) => void
  nextSlide: (slideCount: number) => void
  prevSlide: () => void
  goToSlide: (idx: number, slideCount: number, step?: number) => void
  toggleOverview: (force?: boolean) => void
  toggleToc: (force?: boolean) => void
  toggleHelp: (force?: boolean) => void
  toggleRef: (force?: boolean) => void
  toggleBlackout: (force?: boolean) => void
  appendJumpDigit: (d: string) => void
  clearJumpBuffer: () => void
  resetTimer: () => void
  toggleTimerPause: () => void
}

export const useDeckStore = create<DeckState>((set, get) => ({
  slideIndex: 0,
  step: 0,
  slideCount: 1,
  direction: 1,
  replayNonce: 0,
  overviewOpen: false,
  tocOpen: false,
  helpOpen: false,
  refOpen: false,
  blackout: false,
  jumpBuffer: '',
  timerStart: Date.now(),
  timerPausedAt: null,
  timerElapsedMs: 0,

  setSlideCount: (n) => set({ slideCount: Math.max(1, n) }),

  setPosition: (slideIndex, step, direction = 1) =>
    set((s) => ({ slideIndex, step, direction, replayNonce: s.replayNonce + 1 })),

  setStep: (step) =>
    set((s) => ({
      step,
      direction: step >= s.step ? 1 : -1,
      replayNonce: s.replayNonce + 1,
    })),

  replayStep: () => set((s) => ({ replayNonce: s.replayNonce + 1 })),

  next: (slideCount, getSteps) => {
    const { slideIndex, step, replayNonce } = get()
    const maxStep = Math.max(0, getSteps(slideIndex) - 1)
    if (step < maxStep) {
      set({ step: step + 1, direction: 1, replayNonce: replayNonce + 1 })
    } else if (slideIndex < slideCount - 1) {
      set({ slideIndex: slideIndex + 1, step: 0, direction: 1, replayNonce: replayNonce + 1 })
    }
  },

  prev: (getSteps) => {
    const { slideIndex, step, replayNonce } = get()
    if (step > 0) {
      set({ step: step - 1, direction: -1, replayNonce: replayNonce + 1 })
    } else if (slideIndex > 0) {
      const prevIdx = slideIndex - 1
      const prevMax = Math.max(0, getSteps(prevIdx) - 1)
      set({ slideIndex: prevIdx, step: prevMax, direction: -1, replayNonce: replayNonce + 1 })
    }
  },

  nextSlide: (slideCount) => {
    const { slideIndex, replayNonce } = get()
    if (slideIndex < slideCount - 1) {
      set({ slideIndex: slideIndex + 1, step: 0, direction: 1, replayNonce: replayNonce + 1 })
    }
  },

  prevSlide: () => {
    const { slideIndex, replayNonce } = get()
    if (slideIndex > 0) {
      set({ slideIndex: slideIndex - 1, step: 0, direction: -1, replayNonce: replayNonce + 1 })
    }
  },

  goToSlide: (idx, slideCount, step = 0) => {
    const clamped = Math.min(Math.max(0, idx), Math.max(0, slideCount - 1))
    const cur = get()
    set({
      slideIndex: clamped,
      step,
      direction: clamped >= cur.slideIndex ? 1 : -1,
      replayNonce: cur.replayNonce + 1,
      overviewOpen: false,
      jumpBuffer: '',
    })
  },

  toggleOverview: (force) =>
    set((s) => ({
      overviewOpen: force !== undefined ? force : !s.overviewOpen,
      helpOpen: false,
      refOpen: false,
    })),

  toggleToc: (force) =>
    set((s) => ({ tocOpen: force !== undefined ? force : !s.tocOpen })),

  toggleHelp: (force) =>
    set((s) => ({
      helpOpen: force !== undefined ? force : !s.helpOpen,
      overviewOpen: false,
      refOpen: false,
    })),

  toggleRef: (force) =>
    set((s) => ({
      refOpen: force !== undefined ? force : !s.refOpen,
      overviewOpen: false,
      helpOpen: false,
    })),

  toggleBlackout: (force) =>
    set((s) => ({ blackout: force !== undefined ? force : !s.blackout })),

  appendJumpDigit: (d) =>
    set((s) => ({ jumpBuffer: (s.jumpBuffer + d).slice(0, 3) })),

  clearJumpBuffer: () => set({ jumpBuffer: '' }),

  resetTimer: () =>
    set({ timerStart: Date.now(), timerPausedAt: null, timerElapsedMs: 0 }),

  toggleTimerPause: () => {
    const s = get()
    if (s.timerPausedAt === null) {
      set({
        timerPausedAt: Date.now(),
        timerElapsedMs: s.timerElapsedMs + (Date.now() - s.timerStart),
      })
    } else {
      set({
        timerStart: Date.now(),
        timerPausedAt: null,
      })
    }
  },
}))
