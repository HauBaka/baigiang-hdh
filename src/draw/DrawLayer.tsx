import { Copy, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { STAGE_H, STAGE_W } from '@/deck/Stage'
import {
  useDrawStore,
  type DrawPoint,
  type DrawStroke,
  type SpotlightBox,
} from './drawStore'
import {
  arrowHeadPoints,
  arrowPathAndTangents,
  buildFreehandPath,
  dashArrayFor,
  erasePartialStroke,
  estimateTextBox,
  fontStackFor,
  getStrokeBounds,
  hitTestStroke,
  resizeStroke,
  snapPointWithShift,
  translateStroke,
  type Bounds,
} from './geometry'

interface DrawLayerProps {
  slideId: string
}

interface LaserSample {
  x: number
  y: number
  t: number
}

interface PendingText {
  editingId?: string
  tool: 'text' | 'sticky'
  x: number
  y: number
  value: string
}

type HandleCorner = 'nw' | 'ne' | 'sw' | 'se'

interface DragSession {
  mode: 'move' | 'resize'
  strokeId: string
  handle?: HandleCorner
  startPt: DrawPoint
  origStroke: DrawStroke
  origBounds: Bounds
  snapshotBefore: DrawStroke[]
  moved: boolean
}

function StrokeShape({ stroke }: { stroke: DrawStroke }) {
  const pts = stroke.points
  if (pts.length === 0) return null
  const opacity = stroke.opacity ?? 1
  const dash = dashArrayFor(stroke.dash, stroke.width)

  if (stroke.tool === 'pen' || stroke.tool === 'highlighter') {
    const d = buildFreehandPath(stroke)
    const op = stroke.tool === 'highlighter' ? Math.min(0.65, opacity * 0.38) : opacity * 0.96
    return <path d={d} fill={stroke.color} fillOpacity={op} />
  }

  if (stroke.tool === 'text') {
    const fs = stroke.fontSize ?? Math.max(24, stroke.width * 4.5)
    const lines = (stroke.text ?? '').split('\n')
    const box = estimateTextBox(stroke)
    return (
      <g opacity={opacity}>
        {stroke.textBg && (
          <rect
            x={box.x}
            y={box.y}
            width={box.w}
            height={box.h}
            rx={6}
            fill="#1e2230"
            fillOpacity={0.92}
            stroke={stroke.color}
            strokeWidth={1.6}
          />
        )}
        <text
          x={pts[0].x}
          y={pts[0].y}
          fill={stroke.color}
          fontSize={fs}
          fontFamily={fontStackFor(stroke.fontFamily)}
          fontWeight={600}
        >
          {lines.map((ln, idx) => (
            <tspan key={idx} x={pts[0].x} dy={idx === 0 ? 0 : fs * 1.32}>
              {ln || ' '}
            </tspan>
          ))}
        </text>
      </g>
    )
  }

  if (stroke.tool === 'sticky') {
    const fs = stroke.fontSize ?? 24
    const lines = (stroke.text ?? '').split('\n')
    const box = estimateTextBox(stroke)
    return (
      <g opacity={opacity}>
        <rect
          x={box.x}
          y={box.y}
          width={box.w}
          height={box.h}
          rx={8}
          fill="#232736"
          fillOpacity={0.96}
          stroke={stroke.color}
          strokeWidth={2}
        />
        <rect
          x={box.x}
          y={box.y}
          width={box.w}
          height={12}
          rx={4}
          fill={stroke.color}
          fillOpacity={0.85}
        />
        <text
          x={box.x + 18}
          y={box.y + 42}
          fill="#f5f5f5"
          fontSize={fs}
          fontFamily={fontStackFor(stroke.fontFamily)}
          fontWeight={500}
        >
          {lines.map((ln, idx) => (
            <tspan key={idx} x={box.x + 18} dy={idx === 0 ? 0 : fs * 1.38}>
              {ln || ' '}
            </tspan>
          ))}
        </text>
      </g>
    )
  }

  if (stroke.tool === 'callout') {
    const origin = pts[0]
    const tip = pts.length >= 2 ? pts[pts.length - 1] : null
    const hasArrow = tip && Math.hypot(tip.x - origin.x, tip.y - origin.y) > 28
    const r = Math.max(20, stroke.width * 1.8 + 14)
    return (
      <g opacity={opacity}>
        {hasArrow && tip && (
          <g>
            <line
              x1={origin.x}
              y1={origin.y}
              x2={tip.x}
              y2={tip.y}
              stroke={stroke.color}
              strokeWidth={Math.max(3, stroke.width * 0.75)}
              strokeLinecap="round"
            />
            <polygon
              points={arrowHeadPoints(origin, tip, Math.max(4, stroke.width * 0.85))}
              fill={stroke.color}
            />
          </g>
        )}
        <circle
          cx={origin.x}
          cy={origin.y}
          r={r}
          fill={stroke.color}
          stroke="#1b1e2b"
          strokeWidth={3}
        />
        <text
          x={origin.x}
          y={origin.y + r * 0.36}
          fill="#111111"
          fontSize={Math.round(r * 1.05)}
          fontWeight={700}
          fontFamily="var(--font-mono)"
          textAnchor="middle"
        >
          {stroke.badgeNumber ?? 1}
        </text>
      </g>
    )
  }

  const a = pts[0]
  const b = pts[pts.length - 1]

  if (stroke.tool === 'line') {
    return (
      <line
        x1={a.x}
        y1={a.y}
        x2={b.x}
        y2={b.y}
        stroke={stroke.color}
        strokeWidth={stroke.width}
        strokeOpacity={opacity}
        strokeDasharray={dash}
        strokeLinecap="round"
      />
    )
  }

  if (stroke.tool === 'arrow') {
    const { d, endFrom, startFrom } = arrowPathAndTangents(a, b, stroke.arrowRoute ?? 'straight')
    const both = stroke.arrowHead === 'both'
    return (
      <g opacity={opacity}>
        <path
          d={d}
          fill="none"
          stroke={stroke.color}
          strokeWidth={stroke.width}
          strokeDasharray={dash}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polygon points={arrowHeadPoints(endFrom, b, stroke.width)} fill={stroke.color} />
        {both && <polygon points={arrowHeadPoints(startFrom, a, stroke.width)} fill={stroke.color} />}
      </g>
    )
  }

  if (stroke.tool === 'rect') {
    const x = Math.min(a.x, b.x)
    const y = Math.min(a.y, b.y)
    const w = Math.abs(b.x - a.x)
    const h = Math.abs(b.y - a.y)
    const fillOp = stroke.fillOpacity ?? 0
    return (
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={stroke.radius ?? 8}
        fill={fillOp > 0 ? stroke.color : 'none'}
        fillOpacity={fillOp * opacity}
        stroke={stroke.color}
        strokeWidth={stroke.width}
        strokeOpacity={opacity}
        strokeDasharray={dash}
      />
    )
  }

  if (stroke.tool === 'ellipse') {
    const cx = (a.x + b.x) / 2
    const cy = (a.y + b.y) / 2
    const rx = Math.abs(b.x - a.x) / 2
    const ry = Math.abs(b.y - a.y) / 2
    const fillOp = stroke.fillOpacity ?? 0
    return (
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx}
        ry={ry}
        fill={fillOp > 0 ? stroke.color : 'none'}
        fillOpacity={fillOp * opacity}
        stroke={stroke.color}
        strokeWidth={stroke.width}
        strokeOpacity={opacity}
        strokeDasharray={dash}
      />
    )
  }

  return null
}

const EMPTY_STROKES: DrawStroke[] = []

export function DrawLayer({ slideId }: DrawLayerProps) {
  const hydrated = useDrawStore((s) => s.hydrated)
  const drawActive = useDrawStore((s) => s.drawActive)
  const laserActive = useDrawStore((s) => s.laserActive)
  const strokesVisible = useDrawStore((s) => s.strokesVisible)
  const tool = useDrawStore((s) => s.tool)
  const selectedId = useDrawStore((s) => s.selectedId)

  const color = useDrawStore((s) => s.color)
  const width = useDrawStore((s) => s.width)
  const opacity = useDrawStore((s) => s.opacity)
  const dash = useDrawStore((s) => s.dash)
  const fillOpacity = useDrawStore((s) => s.fillOpacity)
  const radius = useDrawStore((s) => s.radius)
  const arrowHead = useDrawStore((s) => s.arrowHead)
  const arrowRoute = useDrawStore((s) => s.arrowRoute)
  const penStyle = useDrawStore((s) => s.penStyle)
  const smoothing = useDrawStore((s) => s.smoothing)
  const straightSnap = useDrawStore((s) => s.straightSnap)
  const fontSize = useDrawStore((s) => s.fontSize)
  const fontFamily = useDrawStore((s) => s.fontFamily)
  const textBg = useDrawStore((s) => s.textBg)
  const nextCallout = useDrawStore((s) => s.nextCallout)
  const eraserMode = useDrawStore((s) => s.eraserMode)
  const eraserSize = useDrawStore((s) => s.eraserSize)
  const laserColor = useDrawStore((s) => s.laserColor)
  const laserMode = useDrawStore((s) => s.laserMode)

  const boardMode = useDrawStore((s) => s.boardModeBySlide[slideId] ?? 'off')
  const strokes = useDrawStore((s) =>
    boardMode !== 'off'
      ? (s.boardStrokesBySlide[slideId] ?? EMPTY_STROKES)
      : (s.strokesBySlide[slideId] ?? EMPTY_STROKES),
  )
  const spotlight = useDrawStore((s) => s.spotlightBySlide[slideId] ?? null)

  const addStroke = useDrawStore((s) => s.addStroke)
  const updateStroke = useDrawStore((s) => s.updateStroke)
  const replaceStrokes = useDrawStore((s) => s.replaceStrokes)
  const removeStroke = useDrawStore((s) => s.removeStroke)
  const duplicateStroke = useDrawStore((s) => s.duplicateStroke)
  const setSelectedId = useDrawStore((s) => s.setSelectedId)
  const setSpotlight = useDrawStore((s) => s.setSpotlight)

  const svgRef = useRef<SVGSVGElement | null>(null)
  const [draft, setDraft] = useState<DrawStroke | null>(null)
  const [draftSpot, setDraftSpot] = useState<SpotlightBox | null>(null)
  const spotOriginRef = useRef<DrawPoint | null>(null)
  const [pendingText, setPendingText] = useState<PendingText | null>(null)
  const [laserTrail, setLaserTrail] = useState<LaserSample[]>([])
  const [cursorPt, setCursorPt] = useState<DrawPoint | null>(null)

  const laserDownRef = useRef(false)
  const erasingRef = useRef(false)
  const dragRef = useRef<DragSession | null>(null)

  // Fade laser trail smoothly
  useEffect(() => {
    if (!laserActive && laserTrail.length === 0) return
    let raf = 0
    const tick = () => {
      const now = performance.now()
      const maxAge = laserMode === 'dot' ? 220 : 950
      setLaserTrail((prev) => {
        const kept = prev.filter((pt) => now - pt.t < maxAge)
        return kept.length === prev.length ? prev : kept
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [laserActive, laserTrail.length, laserMode])

  // Clear transient edits when changing slide
  useEffect(() => {
    setDraft(null)
    setDraftSpot(null)
    setPendingText(null)
    dragRef.current = null
    setSelectedId(null)
  }, [slideId, setSelectedId])

  const toStagePoint = (e: ReactPointerEvent<SVGSVGElement>): DrawPoint => {
    const svg = svgRef.current
    if (!svg) return { x: 0, y: 0, p: 0.5 }
    const rect = svg.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * STAGE_W
    const y = ((e.clientY - rect.top) / rect.height) * STAGE_H
    return { x, y, p: e.pressure || 0.5 }
  }

  const commitText = (pt: PendingText | null) => {
    if (!pt) return
    const trimmed = pt.value.trim()
    if (pt.editingId) {
      if (trimmed) {
        updateStroke(slideId, pt.editingId, { text: trimmed }, true)
      } else {
        removeStroke(slideId, pt.editingId)
      }
      setPendingText(null)
      return
    }
    if (trimmed) {
      addStroke(slideId, {
        id: `${pt.tool}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        tool: pt.tool,
        color,
        width,
        opacity,
        fontSize,
        fontFamily,
        textBg,
        points: [{ x: pt.x, y: pt.y }],
        text: trimmed,
      })
    }
    setPendingText(null)
  }

  const eraseAt = (x: number, y: number) => {
    const st = useDrawStore.getState()
    const isBoard = (st.boardModeBySlide[slideId] ?? 'off') !== 'off'
    const current = isBoard
      ? (st.boardStrokesBySlide[slideId] ?? EMPTY_STROKES)
      : (st.strokesBySlide[slideId] ?? EMPTY_STROKES)

    if (eraserMode === 'partial') {
      let changed = false
      const rebuilt: DrawStroke[] = []
      for (const s of current) {
        const res = erasePartialStroke(s, x, y, eraserSize)
        if (res === null) {
          rebuilt.push(s)
        } else {
          changed = true
          rebuilt.push(...res)
        }
      }
      if (changed) replaceStrokes(slideId, rebuilt, true)
      return
    }

    for (let i = current.length - 1; i >= 0; i--) {
      if (hitTestStroke(current[i], x, y, eraserSize * 0.7)) {
        removeStroke(slideId, current[i].id)
        break
      }
    }
  }

  const findHandleHit = (b: Bounds, pt: DrawPoint): HandleCorner | null => {
    const corners: [HandleCorner, number, number][] = [
      ['nw', b.x, b.y],
      ['ne', b.x + b.w, b.y],
      ['sw', b.x, b.y + b.h],
      ['se', b.x + b.w, b.y + b.h],
    ]
    for (const [key, cx, cy] of corners) {
      if (Math.hypot(pt.x - cx, pt.y - cy) <= 18) return key
    }
    return null
  }

  const onPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!drawActive && !laserActive) return
    if (e.button !== 0) return
    const pt = toStagePoint(e)

    if (laserActive) {
      laserDownRef.current = true
      setLaserTrail((prev) => [...prev, { x: pt.x, y: pt.y, t: performance.now() }])
      e.currentTarget.setPointerCapture(e.pointerId)
      return
    }

    if (pendingText) {
      commitText(pendingText)
      return
    }

    if (tool === 'select') {
      // Check resize handle on currently selected stroke first
      const sel = selectedId ? strokes.find((s) => s.id === selectedId) : undefined
      if (sel) {
        const b = getStrokeBounds(sel)
        const corner = findHandleHit(b, pt)
        if (corner) {
          dragRef.current = {
            mode: 'resize',
            strokeId: sel.id,
            handle: corner,
            startPt: pt,
            origStroke: sel,
            origBounds: b,
            snapshotBefore: strokes,
            moved: false,
          }
          e.currentTarget.setPointerCapture(e.pointerId)
          return
        }
      }

      // Hit-test topmost stroke
      let hit: DrawStroke | null = null
      for (let i = strokes.length - 1; i >= 0; i--) {
        if (hitTestStroke(strokes[i], pt.x, pt.y, 16)) {
          hit = strokes[i]
          break
        }
      }

      if (hit) {
        setSelectedId(hit.id)
        dragRef.current = {
          mode: 'move',
          strokeId: hit.id,
          startPt: pt,
          origStroke: hit,
          origBounds: getStrokeBounds(hit),
          snapshotBefore: strokes,
          moved: false,
        }
        e.currentTarget.setPointerCapture(e.pointerId)
      } else {
        setSelectedId(null)
      }
      return
    }

    if (tool === 'spotlight') {
      spotOriginRef.current = pt
      setDraftSpot({ x: pt.x, y: pt.y, w: 0, h: 0 })
      e.currentTarget.setPointerCapture(e.pointerId)
      return
    }

    if (tool === 'text' || tool === 'sticky') {
      setPendingText({ tool, x: pt.x, y: pt.y, value: '' })
      return
    }

    if (tool === 'eraser') {
      erasingRef.current = true
      eraseAt(pt.x, pt.y)
      e.currentTarget.setPointerCapture(e.pointerId)
      return
    }

    e.currentTarget.setPointerCapture(e.pointerId)
    setDraft({
      id: `${tool}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      tool,
      color,
      width,
      opacity,
      dash,
      fillOpacity,
      radius,
      arrowHead,
      arrowRoute,
      penStyle,
      smoothing,
      badgeNumber: tool === 'callout' ? nextCallout : undefined,
      points: [pt],
    })
  }

  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!drawActive && !laserActive) return
    const rawPt = toStagePoint(e)
    setCursorPt(rawPt)

    if (laserActive) {
      if (laserDownRef.current || e.buttons === 0) {
        setLaserTrail((prev) => [
          ...prev.slice(-(laserMode === 'dot' ? 6 : 48)),
          { x: rawPt.x, y: rawPt.y, t: performance.now() },
        ])
      }
      return
    }

    if (dragRef.current) {
      const d = dragRef.current
      const dx = rawPt.x - d.startPt.x
      const dy = rawPt.y - d.startPt.y
      if (Math.hypot(dx, dy) > 2) d.moved = true

      let updated: DrawStroke
      if (d.mode === 'move') {
        updated = translateStroke(d.origStroke, dx, dy)
      } else {
        const ob = d.origBounds
        let nx = ob.x
        let ny = ob.y
        let nw = ob.w
        let nh = ob.h
        if (d.handle === 'se') {
          nw = Math.max(24, ob.w + dx)
          nh = Math.max(24, ob.h + dy)
        } else if (d.handle === 'sw') {
          nw = Math.max(24, ob.w - dx)
          nx = ob.x + (ob.w - nw)
          nh = Math.max(24, ob.h + dy)
        } else if (d.handle === 'ne') {
          nw = Math.max(24, ob.w + dx)
          nh = Math.max(24, ob.h - dy)
          ny = ob.y + (ob.h - nh)
        } else if (d.handle === 'nw') {
          nw = Math.max(24, ob.w - dx)
          nx = ob.x + (ob.w - nw)
          nh = Math.max(24, ob.h - dy)
          ny = ob.y + (ob.h - nh)
        }
        updated = resizeStroke(d.origStroke, ob, { x: nx, y: ny, w: nw, h: nh })
      }
      updateStroke(slideId, d.strokeId, updated, false)
      return
    }

    if (spotOriginRef.current) {
      const o = spotOriginRef.current
      setDraftSpot({
        x: Math.min(o.x, rawPt.x),
        y: Math.min(o.y, rawPt.y),
        w: Math.abs(rawPt.x - o.x),
        h: Math.abs(rawPt.y - o.y),
      })
      return
    }

    if (erasingRef.current) {
      eraseAt(rawPt.x, rawPt.y)
      return
    }

    if (!draft) return
    if (draft.tool === 'pen' || draft.tool === 'highlighter') {
      const nextPt =
        draft.tool === 'highlighter' && (straightSnap || e.shiftKey)
          ? { ...rawPt, y: draft.points[0].y }
          : rawPt
      setDraft({ ...draft, points: [...draft.points, nextPt] })
    } else {
      const targetPt = e.shiftKey ? snapPointWithShift(draft.points[0], rawPt, draft.tool) : rawPt
      setDraft({ ...draft, points: [draft.points[0], targetPt] })
    }
  }

  const onPointerUp = () => {
    laserDownRef.current = false
    erasingRef.current = false

    if (dragRef.current) {
      const d = dragRef.current
      dragRef.current = null
      if (d.moved) {
        // Push pre-drag snapshot to undo stack cleanly
        const curState = useDrawStore.getState()
        const isBoard = (curState.boardModeBySlide[slideId] ?? 'off') !== 'off'
        const currentList = isBoard
          ? (curState.boardStrokesBySlide[slideId] ?? EMPTY_STROKES)
          : (curState.strokesBySlide[slideId] ?? EMPTY_STROKES)
        replaceStrokes(slideId, d.snapshotBefore, false)
        replaceStrokes(slideId, currentList, true)
      }
      return
    }

    if (spotOriginRef.current) {
      spotOriginRef.current = null
      if (draftSpot && draftSpot.w > 24 && draftSpot.h > 24) {
        setSpotlight(slideId, draftSpot)
      } else {
        setSpotlight(slideId, null)
      }
      setDraftSpot(null)
      return
    }

    if (!draft) return
    const pts = draft.points
    const hasLength =
      draft.tool === 'callout' ||
      draft.tool === 'pen' ||
      (pts.length >= 2 &&
        (draft.tool === 'highlighter' ||
          Math.hypot(pts[pts.length - 1].x - pts[0].x, pts[pts.length - 1].y - pts[0].y) > 4))

    if (hasLength) {
      addStroke(slideId, draft)
    }
    setDraft(null)
  }

  const onDoubleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!drawActive || tool !== 'select') return
    const svg = svgRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * STAGE_W
    const y = ((e.clientY - rect.top) / rect.height) * STAGE_H
    for (let i = strokes.length - 1; i >= 0; i--) {
      const s = strokes[i]
      if ((s.tool === 'text' || s.tool === 'sticky') && hitTestStroke(s, x, y, 14)) {
        setPendingText({
          editingId: s.id,
          tool: s.tool,
          x: s.points[0].x,
          y: s.points[0].y,
          value: s.text ?? '',
        })
        return
      }
    }
  }

  const interactive = drawActive || laserActive
  const now = performance.now()
  const activeSpot = draftSpot ?? spotlight
  const selectedStroke =
    drawActive && tool === 'select' && selectedId
      ? strokes.find((s) => s.id === selectedId) ?? null
      : null
  const selBounds = selectedStroke ? getStrokeBounds(selectedStroke) : null

  const cursorClass = laserActive
    ? 'cursor-none'
    : drawActive
      ? tool === 'select'
        ? 'cursor-default'
        : tool === 'text' || tool === 'sticky'
          ? 'cursor-text'
          : tool === 'eraser'
            ? 'cursor-none'
            : 'cursor-crosshair'
      : 'pointer-events-none'

  return (
    <div
      data-draw-layer="true"
      className={`absolute inset-0 z-20 ${interactive ? 'pointer-events-auto' : 'pointer-events-none'}`}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
        width={STAGE_W}
        height={STAGE_H}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={() => setCursorPt(null)}
        onDoubleClick={onDoubleClick}
        className={`h-full w-full touch-none select-none ${cursorClass}`}
      >
        <defs>
          <pattern id="draw-board-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke="rgba(245,245,245,0.08)"
              strokeWidth="1"
            />
          </pattern>
          <pattern id="draw-board-dots" width="32" height="32" patternUnits="userSpaceOnUse">
            <circle cx="16" cy="16" r="1.5" fill="rgba(245,245,245,0.22)" />
          </pattern>
        </defs>

        {/* Optional per-slide whiteboard / scratchpad overlay */}
        {boardMode !== 'off' && (
          <g data-board-overlay={boardMode}>
            <rect x={0} y={0} width={STAGE_W} height={STAGE_H} fill="#1d2130" />
            {boardMode === 'grid' && (
              <rect x={0} y={0} width={STAGE_W} height={STAGE_H} fill="url(#draw-board-grid)" />
            )}
            {boardMode === 'dots' && (
              <rect x={0} y={0} width={STAGE_W} height={STAGE_H} fill="url(#draw-board-dots)" />
            )}
            <text
              x={48}
              y={42}
              fill="rgba(245,245,245,0.45)"
              fontSize={16}
              fontFamily="var(--font-mono)"
            >
              BẢNG NHÁP RIÊNG CỦA SLIDE NÀY (W để quay lại slide)
            </text>
          </g>
        )}

        {/* Spotlight focus mask */}
        {activeSpot && activeSpot.w > 12 && activeSpot.h > 12 && (
          <g pointerEvents="none" data-spotlight="true">
            <path
              fillRule="evenodd"
              fill="rgba(10, 12, 18, 0.72)"
              d={`M 0 0 H ${STAGE_W} V ${STAGE_H} H 0 Z M ${activeSpot.x} ${activeSpot.y} H ${activeSpot.x + activeSpot.w} V ${activeSpot.y + activeSpot.h} H ${activeSpot.x} Z`}
            />
            <rect
              x={activeSpot.x}
              y={activeSpot.y}
              width={activeSpot.w}
              height={activeSpot.h}
              rx={6}
              fill="none"
              stroke="#f08a59"
              strokeWidth={2.5}
              strokeDasharray="8 6"
            />
          </g>
        )}

        {/* Persisted strokes */}
        {hydrated && strokesVisible && (
          <g data-strokes-group={slideId}>
            {strokes.map((st) => (
              <StrokeShape key={st.id} stroke={st} />
            ))}
          </g>
        )}

        {/* Live draft stroke */}
        {draft && <StrokeShape stroke={draft} />}

        {/* Selection box with 4 corner resize handles */}
        {selBounds && selectedStroke && (
          <g data-selection-box="true">
            <rect
              x={selBounds.x}
              y={selBounds.y}
              width={selBounds.w}
              height={selBounds.h}
              rx={4}
              fill="rgba(115, 159, 223, 0.06)"
              stroke="#739fdf"
              strokeWidth={2}
              strokeDasharray="6 4"
            />
            {(
              [
                [selBounds.x, selBounds.y],
                [selBounds.x + selBounds.w, selBounds.y],
                [selBounds.x, selBounds.y + selBounds.h],
                [selBounds.x + selBounds.w, selBounds.y + selBounds.h],
              ] as [number, number][]
            ).map(([cx, cy], idx) => (
              <rect
                key={idx}
                x={cx - 7}
                y={cy - 7}
                width={14}
                height={14}
                rx={2}
                fill="#2d3142"
                stroke="#739fdf"
                strokeWidth={2}
              />
            ))}
          </g>
        )}

        {/* Eraser cursor preview */}
        {drawActive && tool === 'eraser' && cursorPt && (
          <circle
            cx={cursorPt.x}
            cy={cursorPt.y}
            r={eraserSize}
            fill="rgba(231, 111, 81, 0.14)"
            stroke="#e76f51"
            strokeWidth={2}
            strokeDasharray="5 4"
            pointerEvents="none"
          />
        )}

        {/* Laser pointer */}
        {laserTrail.length > 0 && (
          <g pointerEvents="none">
            {laserMode === 'trail' &&
              laserTrail.slice(1).map((pt, i) => {
                const prev = laserTrail[i]
                const age = Math.min(1, Math.max(0, (now - pt.t) / 950))
                return (
                  <line
                    key={`${pt.t}-${i}`}
                    x1={prev.x}
                    y1={prev.y}
                    x2={pt.x}
                    y2={pt.y}
                    stroke={laserColor}
                    strokeWidth={Math.max(2, (1 - age) * 11)}
                    strokeOpacity={(1 - age) * 0.85}
                    strokeLinecap="round"
                  />
                )
              })}
            <circle
              cx={laserTrail[laserTrail.length - 1].x}
              cy={laserTrail[laserTrail.length - 1].y}
              r={laserMode === 'dot' ? 11 : 7.5}
              fill={laserColor}
              stroke="#f5f5f5"
              strokeWidth={2}
            />
          </g>
        )}
      </svg>

      {/* Floating quick action bar above selected stroke */}
      {selBounds && selectedStroke && (
        <div
          className="absolute z-30 flex items-center gap-1.5 rounded-[6px] border border-[var(--link)] bg-[var(--paper-3)] px-2 py-1"
          style={{
            left: Math.min(STAGE_W - 220, Math.max(12, selBounds.x)),
            top: Math.max(12, selBounds.y - 46),
          }}
        >
          <button
            type="button"
            onClick={() => duplicateStroke(slideId, selectedStroke.id)}
            title="Nhân bản (Ctrl+D)"
            className="inline-flex items-center gap-1 rounded px-2 py-1 text-sm text-[var(--ink)] hover:bg-[var(--paper-2)]"
          >
            <Copy className="h-4 w-4 text-[var(--link)]" />
            <span>Nhân bản</span>
          </button>
          <button
            type="button"
            onClick={() => removeStroke(slideId, selectedStroke.id)}
            title="Xóa (Delete)"
            className="inline-flex items-center gap-1 rounded px-2 py-1 text-sm text-[var(--red)] hover:bg-[var(--paper-2)]"
          >
            <Trash2 className="h-4 w-4" />
            <span>Xóa</span>
          </button>
        </div>
      )}

      {/* Clear spotlight chip when pinned */}
      {spotlight && drawActive && (
        <button
          type="button"
          onClick={() => setSpotlight(slideId, null)}
          className="mono absolute top-6 right-8 z-30 inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--accent)] bg-[var(--paper-3)] px-3 py-1.5 text-sm text-[var(--accent)]"
        >
          <X className="h-4 w-4" />
          <span>Tắt đèn chiếu</span>
        </button>
      )}

      {/* Multi-line inline editor for Text / Sticky */}
      {pendingText && (
        <textarea
          autoFocus
          rows={pendingText.tool === 'sticky' ? 3 : 2}
          value={pendingText.value}
          onChange={(e) => setPendingText({ ...pendingText, value: e.target.value })}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              commitText(pendingText)
            } else if (e.key === 'Escape') {
              e.preventDefault()
              setPendingText(null)
            }
          }}
          onBlur={() => commitText(pendingText)}
          placeholder={
            pendingText.tool === 'sticky'
              ? 'Ghi chú nháp (Enter lưu, Shift+Enter xuống dòng)...'
              : 'Nhập chữ (Enter lưu, Shift+Enter xuống dòng)...'
          }
          className="absolute z-30 resize rounded-[6px] border-2 bg-[#1e2230]/95 p-3 font-medium outline-none"
          style={{
            left: Math.min(STAGE_W - 380, Math.max(16, pendingText.x)),
            top: Math.max(16, pendingText.y - (pendingText.tool === 'text' ? fontSize + 10 : 0)),
            borderColor: color,
            color: pendingText.tool === 'sticky' ? '#f5f5f5' : color,
            fontSize,
            fontFamily: fontStackFor(fontFamily),
            minWidth: 320,
          }}
        />
      )}
    </div>
  )
}
