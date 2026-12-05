import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { idbStorage } from '@/lib/idbStorage'

export type DrawTool =
  | 'select'
  | 'pen'
  | 'highlighter'
  | 'line'
  | 'arrow'
  | 'rect'
  | 'ellipse'
  | 'callout'
  | 'text'
  | 'sticky'
  | 'spotlight'
  | 'eraser'

export type StrokeDash = 'solid' | 'dashed' | 'dotted'
export type ArrowHeadMode = 'end' | 'both'
export type ArrowRouteMode = 'straight' | 'elbow' | 'curve'
export type PenStyle = 'pressure' | 'monoline' | 'calligraphy'
export type TextFontFamily = 'sans' | 'mono' | 'serif'
export type EraserMode = 'stroke' | 'partial'
export type BoardMode = 'off' | 'solid' | 'grid' | 'dots'
export type LaserMode = 'trail' | 'dot'

export interface DrawPoint {
  x: number
  y: number
  p?: number
}

export interface DrawStroke {
  id: string
  tool: Exclude<DrawTool, 'select' | 'eraser' | 'spotlight'>
  color: string
  width: number
  points: DrawPoint[]
  text?: string
  opacity?: number
  dash?: StrokeDash
  fillOpacity?: number
  radius?: number
  arrowHead?: ArrowHeadMode
  arrowRoute?: ArrowRouteMode
  penStyle?: PenStyle
  smoothing?: number
  fontSize?: number
  fontFamily?: TextFontFamily
  textBg?: boolean
  badgeNumber?: number
}

export interface SpotlightBox {
  x: number
  y: number
  w: number
  h: number
}

export const DRAW_COLORS = [
  { id: 'accent', label: 'Cam', hex: '#f08a59' },
  { id: 'link', label: 'Xanh dương', hex: '#739fdf' },
  { id: 'sage', label: 'Xanh lá', hex: '#9caf8f' },
  { id: 'ink', label: 'Trắng', hex: '#f5f5f5' },
  { id: 'yellow', label: 'Vàng', hex: '#e9c46a' },
  { id: 'red', label: 'Đỏ', hex: '#e76f51' },
  { id: 'violet', label: 'Tím dịu', hex: '#b39ddb' },
  { id: 'teal', label: 'Ngọc', hex: '#56b6c2' },
] as const

export const LASER_COLORS = [
  { id: 'red', label: 'Đỏ cam', hex: '#e76f51' },
  { id: 'link', label: 'Xanh sáng', hex: '#739fdf' },
  { id: 'yellow', label: 'Vàng', hex: '#e9c46a' },
] as const

export const DRAW_WIDTH_PRESETS = [2, 5, 10, 18] as const
export const FONT_SIZE_PRESETS = [20, 28, 36, 48, 64] as const

const MAX_HISTORY = 50

interface DrawState {
  hydrated: boolean
  drawActive: boolean
  laserActive: boolean
  strokesVisible: boolean
  inspectorOpen: boolean
  tool: DrawTool
  selectedId: string | null

  // Tool options
  color: string
  width: number
  opacity: number
  dash: StrokeDash
  fillOpacity: number
  radius: number
  arrowHead: ArrowHeadMode
  arrowRoute: ArrowRouteMode
  penStyle: PenStyle
  smoothing: number
  straightSnap: boolean
  fontSize: number
  fontFamily: TextFontFamily
  textBg: boolean
  nextCallout: number
  eraserMode: EraserMode
  eraserSize: number
  laserColor: string
  laserMode: LaserMode

  // Persisted per-slide layers
  strokesBySlide: Record<string, DrawStroke[]>
  boardStrokesBySlide: Record<string, DrawStroke[]>
  boardModeBySlide: Record<string, BoardMode>
  spotlightBySlide: Record<string, SpotlightBox | null>

  // History keyed by `${layer}:${slideId}`
  undoStack: Record<string, DrawStroke[][]>
  redoStack: Record<string, DrawStroke[][]>

  setHydrated: (v: boolean) => void
  toggleDraw: (force?: boolean) => void
  toggleLaser: (force?: boolean) => void
  toggleStrokesVisible: (force?: boolean) => void
  toggleInspector: (force?: boolean) => void
  setTool: (tool: DrawTool) => void
  setSelectedId: (id: string | null) => void

  setColor: (color: string, activeSlideId?: string) => void
  setWidth: (width: number, activeSlideId?: string) => void
  setOpacity: (opacity: number, activeSlideId?: string) => void
  setDash: (dash: StrokeDash, activeSlideId?: string) => void
  setFillOpacity: (fillOpacity: number, activeSlideId?: string) => void
  setRadius: (radius: number, activeSlideId?: string) => void
  setArrowHead: (arrowHead: ArrowHeadMode, activeSlideId?: string) => void
  setArrowRoute: (arrowRoute: ArrowRouteMode, activeSlideId?: string) => void
  setPenStyle: (penStyle: PenStyle) => void
  setSmoothing: (smoothing: number) => void
  setStraightSnap: (v: boolean) => void
  setFontSize: (fontSize: number, activeSlideId?: string) => void
  setFontFamily: (fontFamily: TextFontFamily, activeSlideId?: string) => void
  setTextBg: (textBg: boolean, activeSlideId?: string) => void
  setNextCallout: (n: number) => void
  setEraserMode: (mode: EraserMode) => void
  setEraserSize: (size: number) => void
  setLaserColor: (hex: string) => void
  setLaserMode: (mode: LaserMode) => void

  setBoardMode: (slideId: string, mode: BoardMode) => void
  cycleBoardMode: (slideId: string) => void
  setSpotlight: (slideId: string, box: SpotlightBox | null) => void

  addStroke: (slideId: string, stroke: DrawStroke) => void
  updateStroke: (slideId: string, strokeId: string, patch: Partial<DrawStroke>, pushHistory?: boolean) => void
  replaceStrokes: (slideId: string, next: DrawStroke[], pushHistory?: boolean) => void
  removeStroke: (slideId: string, strokeId: string) => void
  duplicateStroke: (slideId: string, strokeId: string) => string | null
  clearSlide: (slideId: string) => void
  clearAllSlides: () => void
  undo: (slideId: string) => void
  redo: (slideId: string) => void

  exportAnnotationsJson: () => string
  importAnnotationsJson: (raw: string) => boolean
}

function isBoardLayer(state: DrawState, slideId: string): boolean {
  return (state.boardModeBySlide[slideId] ?? 'off') !== 'off'
}

function historyKey(isBoard: boolean, slideId: string): string {
  return `${isBoard ? 'board' : 'slide'}:${slideId}`
}

function getLayerList(state: DrawState, slideId: string): DrawStroke[] {
  return isBoardLayer(state, slideId)
    ? (state.boardStrokesBySlide[slideId] ?? [])
    : (state.strokesBySlide[slideId] ?? [])
}

function patchSelectedIfNeeded(
  state: DrawState,
  slideId: string | undefined,
  patch: Partial<DrawStroke>,
): Partial<DrawState> {
  if (!slideId || !state.selectedId) return {}
  const board = isBoardLayer(state, slideId)
  const list = getLayerList(state, slideId)
  if (!list.some((st) => st.id === state.selectedId)) return {}
  const hKey = historyKey(board, slideId)
  const next = list.map((st) => (st.id === state.selectedId ? { ...st, ...patch } : st))
  return {
    ...(board
      ? { boardStrokesBySlide: { ...state.boardStrokesBySlide, [slideId]: next } }
      : { strokesBySlide: { ...state.strokesBySlide, [slideId]: next } }),
    undoStack: { ...state.undoStack, [hKey]: [...(state.undoStack[hKey] ?? []), list].slice(-MAX_HISTORY) },
    redoStack: { ...state.redoStack, [hKey]: [] },
  }
}

export const useDrawStore = create<DrawState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      drawActive: false,
      laserActive: false,
      strokesVisible: true,
      inspectorOpen: true,
      tool: 'pen',
      selectedId: null,

      color: DRAW_COLORS[0].hex,
      width: 5,
      opacity: 1,
      dash: 'solid',
      fillOpacity: 0,
      radius: 8,
      arrowHead: 'end',
      arrowRoute: 'straight',
      penStyle: 'pressure',
      smoothing: 0.5,
      straightSnap: false,
      fontSize: 32,
      fontFamily: 'sans',
      textBg: true,
      nextCallout: 1,
      eraserMode: 'stroke',
      eraserSize: 28,
      laserColor: LASER_COLORS[0].hex,
      laserMode: 'trail',

      strokesBySlide: {},
      boardStrokesBySlide: {},
      boardModeBySlide: {},
      spotlightBySlide: {},
      undoStack: {},
      redoStack: {},

      setHydrated: (v) => set({ hydrated: v }),

      toggleDraw: (force) =>
        set((s) => {
          const next = force !== undefined ? force : !s.drawActive
          return {
            drawActive: next,
            laserActive: next ? false : s.laserActive,
            strokesVisible: next ? true : s.strokesVisible,
            selectedId: next ? s.selectedId : null,
          }
        }),

      toggleLaser: (force) =>
        set((s) => {
          const next = force !== undefined ? force : !s.laserActive
          return {
            laserActive: next,
            drawActive: next ? false : s.drawActive,
            selectedId: null,
          }
        }),

      toggleStrokesVisible: (force) =>
        set((s) => ({
          strokesVisible: force !== undefined ? force : !s.strokesVisible,
        })),

      toggleInspector: (force) =>
        set((s) => ({
          inspectorOpen: force !== undefined ? force : !s.inspectorOpen,
        })),

      setTool: (tool) =>
        set((s) => ({
          tool,
          laserActive: false,
          drawActive: true,
          selectedId: tool === 'select' ? s.selectedId : null,
        })),

      setSelectedId: (selectedId) => set({ selectedId }),

      setColor: (color, slideId) =>
        set((s) => ({ color, ...patchSelectedIfNeeded(s, slideId, { color }) })),

      setWidth: (width, slideId) => {
        const clamped = Math.min(28, Math.max(1, Math.round(width)))
        set((s) => ({ width: clamped, ...patchSelectedIfNeeded(s, slideId, { width: clamped }) }))
      },

      setOpacity: (opacity, slideId) => {
        const clamped = Math.min(1, Math.max(0.15, Number(opacity.toFixed(2))))
        set((s) => ({ opacity: clamped, ...patchSelectedIfNeeded(s, slideId, { opacity: clamped }) }))
      },

      setDash: (dash, slideId) =>
        set((s) => ({ dash, ...patchSelectedIfNeeded(s, slideId, { dash }) })),

      setFillOpacity: (fillOpacity, slideId) =>
        set((s) => ({ fillOpacity, ...patchSelectedIfNeeded(s, slideId, { fillOpacity }) })),

      setRadius: (radius, slideId) =>
        set((s) => ({ radius, ...patchSelectedIfNeeded(s, slideId, { radius }) })),

      setArrowHead: (arrowHead, slideId) =>
        set((s) => ({ arrowHead, ...patchSelectedIfNeeded(s, slideId, { arrowHead }) })),

      setArrowRoute: (arrowRoute, slideId) =>
        set((s) => ({ arrowRoute, ...patchSelectedIfNeeded(s, slideId, { arrowRoute }) })),

      setPenStyle: (penStyle) => set({ penStyle }),
      setSmoothing: (smoothing) => set({ smoothing: Math.min(0.95, Math.max(0.1, smoothing)) }),
      setStraightSnap: (straightSnap) => set({ straightSnap }),

      setFontSize: (fontSize, slideId) =>
        set((s) => ({ fontSize, ...patchSelectedIfNeeded(s, slideId, { fontSize }) })),

      setFontFamily: (fontFamily, slideId) =>
        set((s) => ({ fontFamily, ...patchSelectedIfNeeded(s, slideId, { fontFamily }) })),

      setTextBg: (textBg, slideId) =>
        set((s) => ({ textBg, ...patchSelectedIfNeeded(s, slideId, { textBg }) })),

      setNextCallout: (nextCallout) => set({ nextCallout: Math.max(1, Math.round(nextCallout)) }),
      setEraserMode: (eraserMode) => set({ eraserMode }),
      setEraserSize: (eraserSize) => set({ eraserSize }),
      setLaserColor: (laserColor) => set({ laserColor }),
      setLaserMode: (laserMode) => set({ laserMode }),

      setBoardMode: (slideId, mode) =>
        set((s) => ({
          boardModeBySlide: { ...s.boardModeBySlide, [slideId]: mode },
          selectedId: null,
        })),

      cycleBoardMode: (slideId) =>
        set((s) => {
          const cur = s.boardModeBySlide[slideId] ?? 'off'
          const next: BoardMode = cur === 'off' ? 'grid' : 'off'
          return {
            boardModeBySlide: { ...s.boardModeBySlide, [slideId]: next },
            selectedId: null,
          }
        }),

      setSpotlight: (slideId, box) =>
        set((s) => ({
          spotlightBySlide: { ...s.spotlightBySlide, [slideId]: box },
        })),

      addStroke: (slideId, stroke) => {
        const s = get()
        const board = isBoardLayer(s, slideId)
        const prev = getLayerList(s, slideId)
        const hKey = historyKey(board, slideId)
        const next = [...prev, stroke]
        set({
          ...(board
            ? { boardStrokesBySlide: { ...s.boardStrokesBySlide, [slideId]: next } }
            : { strokesBySlide: { ...s.strokesBySlide, [slideId]: next } }),
          undoStack: { ...s.undoStack, [hKey]: [...(s.undoStack[hKey] ?? []), prev].slice(-MAX_HISTORY) },
          redoStack: { ...s.redoStack, [hKey]: [] },
          ...(stroke.tool === 'callout' ? { nextCallout: (stroke.badgeNumber ?? s.nextCallout) + 1 } : {}),
        })
      },

      updateStroke: (slideId, strokeId, patch, pushHistory = true) => {
        const s = get()
        const board = isBoardLayer(s, slideId)
        const prev = getLayerList(s, slideId)
        if (!prev.some((st) => st.id === strokeId)) return
        const next = prev.map((st) => (st.id === strokeId ? { ...st, ...patch } : st))
        const hKey = historyKey(board, slideId)
        set({
          ...(board
            ? { boardStrokesBySlide: { ...s.boardStrokesBySlide, [slideId]: next } }
            : { strokesBySlide: { ...s.strokesBySlide, [slideId]: next } }),
          ...(pushHistory
            ? {
                undoStack: {
                  ...s.undoStack,
                  [hKey]: [...(s.undoStack[hKey] ?? []), prev].slice(-MAX_HISTORY),
                },
                redoStack: { ...s.redoStack, [hKey]: [] },
              }
            : {}),
        })
      },

      replaceStrokes: (slideId, next, pushHistory = true) => {
        const s = get()
        const board = isBoardLayer(s, slideId)
        const prev = getLayerList(s, slideId)
        const hKey = historyKey(board, slideId)
        set({
          ...(board
            ? { boardStrokesBySlide: { ...s.boardStrokesBySlide, [slideId]: next } }
            : { strokesBySlide: { ...s.strokesBySlide, [slideId]: next } }),
          ...(pushHistory
            ? {
                undoStack: {
                  ...s.undoStack,
                  [hKey]: [...(s.undoStack[hKey] ?? []), prev].slice(-MAX_HISTORY),
                },
                redoStack: { ...s.redoStack, [hKey]: [] },
              }
            : {}),
        })
      },

      removeStroke: (slideId, strokeId) => {
        const s = get()
        const board = isBoardLayer(s, slideId)
        const prev = getLayerList(s, slideId)
        if (!prev.some((st) => st.id === strokeId)) return
        const next = prev.filter((st) => st.id !== strokeId)
        const hKey = historyKey(board, slideId)
        set({
          ...(board
            ? { boardStrokesBySlide: { ...s.boardStrokesBySlide, [slideId]: next } }
            : { strokesBySlide: { ...s.strokesBySlide, [slideId]: next } }),
          undoStack: { ...s.undoStack, [hKey]: [...(s.undoStack[hKey] ?? []), prev].slice(-MAX_HISTORY) },
          redoStack: { ...s.redoStack, [hKey]: [] },
          selectedId: s.selectedId === strokeId ? null : s.selectedId,
        })
      },

      duplicateStroke: (slideId, strokeId) => {
        const s = get()
        const prev = getLayerList(s, slideId)
        const orig = prev.find((st) => st.id === strokeId)
        if (!orig) return null
        const newId = `dup-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
        const copy: DrawStroke = {
          ...orig,
          id: newId,
          points: orig.points.map((pt) => ({ ...pt, x: pt.x + 28, y: pt.y + 28 })),
        }
        get().addStroke(slideId, copy)
        set({ selectedId: newId })
        return newId
      },

      clearSlide: (slideId) => {
        const s = get()
        const board = isBoardLayer(s, slideId)
        const prev = getLayerList(s, slideId)
        if (prev.length === 0 && !s.spotlightBySlide[slideId]) return
        const hKey = historyKey(board, slideId)
        set({
          ...(board
            ? { boardStrokesBySlide: { ...s.boardStrokesBySlide, [slideId]: [] } }
            : { strokesBySlide: { ...s.strokesBySlide, [slideId]: [] } }),
          spotlightBySlide: { ...s.spotlightBySlide, [slideId]: null },
          undoStack: { ...s.undoStack, [hKey]: [...(s.undoStack[hKey] ?? []), prev].slice(-MAX_HISTORY) },
          redoStack: { ...s.redoStack, [hKey]: [] },
          selectedId: null,
        })
      },

      clearAllSlides: () =>
        set({
          strokesBySlide: {},
          boardStrokesBySlide: {},
          spotlightBySlide: {},
          undoStack: {},
          redoStack: {},
          selectedId: null,
          nextCallout: 1,
        }),

      undo: (slideId) => {
        const s = get()
        const board = isBoardLayer(s, slideId)
        const hKey = historyKey(board, slideId)
        const stack = s.undoStack[hKey] ?? []
        if (stack.length === 0) return
        const prev = stack[stack.length - 1]
        const cur = getLayerList(s, slideId)
        set({
          ...(board
            ? { boardStrokesBySlide: { ...s.boardStrokesBySlide, [slideId]: prev } }
            : { strokesBySlide: { ...s.strokesBySlide, [slideId]: prev } }),
          undoStack: { ...s.undoStack, [hKey]: stack.slice(0, -1) },
          redoStack: {
            ...s.redoStack,
            [hKey]: [...(s.redoStack[hKey] ?? []), cur].slice(-MAX_HISTORY),
          },
          selectedId: null,
        })
      },

      redo: (slideId) => {
        const s = get()
        const board = isBoardLayer(s, slideId)
        const hKey = historyKey(board, slideId)
        const rStack = s.redoStack[hKey] ?? []
        if (rStack.length === 0) return
        const next = rStack[rStack.length - 1]
        const cur = getLayerList(s, slideId)
        set({
          ...(board
            ? { boardStrokesBySlide: { ...s.boardStrokesBySlide, [slideId]: next } }
            : { strokesBySlide: { ...s.strokesBySlide, [slideId]: next } }),
          undoStack: {
            ...s.undoStack,
            [hKey]: [...(s.undoStack[hKey] ?? []), cur].slice(-MAX_HISTORY),
          },
          redoStack: { ...s.redoStack, [hKey]: rStack.slice(0, -1) },
          selectedId: null,
        })
      },

      exportAnnotationsJson: () => {
        const s = get()
        return JSON.stringify(
          {
            version: 2,
            exportedAt: new Date().toISOString(),
            strokesBySlide: s.strokesBySlide,
            boardStrokesBySlide: s.boardStrokesBySlide,
            boardModeBySlide: s.boardModeBySlide,
          },
          null,
          2,
        )
      },

      importAnnotationsJson: (raw) => {
        try {
          const data = JSON.parse(raw) as {
            strokesBySlide?: Record<string, DrawStroke[]>
            boardStrokesBySlide?: Record<string, DrawStroke[]>
            boardModeBySlide?: Record<string, BoardMode>
          }
          if (!data || typeof data !== 'object' || !data.strokesBySlide) return false
          set({
            strokesBySlide: data.strokesBySlide ?? {},
            boardStrokesBySlide: data.boardStrokesBySlide ?? {},
            boardModeBySlide: data.boardModeBySlide ?? {},
            undoStack: {},
            redoStack: {},
            selectedId: null,
          })
          return true
        } catch {
          return false
        }
      },
    }),
    {
      name: 'baigiang-draw-v1',
      storage: idbStorage,
      partialize: (state) => ({
        strokesBySlide: state.strokesBySlide,
        boardStrokesBySlide: state.boardStrokesBySlide,
        boardModeBySlide: state.boardModeBySlide,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true)
      },
    },
  ),
)
