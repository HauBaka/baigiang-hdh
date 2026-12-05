import getStroke from 'perfect-freehand'
import { elbowPath } from '@/diagram/Elbow'
import type {
  ArrowRouteMode,
  DrawPoint,
  DrawStroke,
  DrawTool,
  StrokeDash,
  TextFontFamily,
} from './drawStore'

export interface Bounds {
  x: number
  y: number
  w: number
  h: number
}

export function getSvgPathFromStroke(points: number[][]): string {
  if (!points.length) return ''
  const d = points.reduce<(string | number)[]>(
    (acc, [x0, y0], i, arr) => {
      const [x1, y1] = arr[(i + 1) % arr.length]
      acc.push(
        x0.toFixed(1),
        y0.toFixed(1),
        ((x0 + x1) / 2).toFixed(1),
        ((y0 + y1) / 2).toFixed(1),
      )
      return acc
    },
    ['M', points[0][0].toFixed(1), points[0][1].toFixed(1), 'Q'],
  )
  d.push('Z')
  return d.join(' ')
}

export function buildFreehandPath(stroke: DrawStroke): string {
  const input = stroke.points.map((pt) => [pt.x, pt.y, pt.p ?? 0.5])
  const isHi = stroke.tool === 'highlighter'
  const penStyle = stroke.penStyle ?? 'pressure'
  const thinning = isHi
    ? 0.02
    : penStyle === 'monoline'
      ? 0
      : penStyle === 'calligraphy'
        ? 0.72
        : 0.42

  const outline = getStroke(input, {
    size: isHi ? stroke.width * 4.4 : stroke.width * 1.5,
    thinning,
    smoothing: stroke.smoothing ?? 0.5,
    streamline: isHi ? 0.65 : 0.48,
    simulatePressure: !isHi && penStyle !== 'monoline',
  })
  return getSvgPathFromStroke(outline)
}

export function dashArrayFor(dash: StrokeDash | undefined, width: number): string | undefined {
  if (!dash || dash === 'solid') return undefined
  if (dash === 'dashed') return `${Math.max(10, width * 2.4)} ${Math.max(7, width * 1.6)}`
  return `${Math.max(2, width * 0.6)} ${Math.max(7, width * 1.9)}`
}

export function fontStackFor(fam: TextFontFamily | undefined): string {
  if (fam === 'mono') return 'var(--font-mono)'
  if (fam === 'serif') return 'var(--font-serif)'
  return 'var(--font-sans)'
}

export function arrowCurveControl(a: DrawPoint, b: DrawPoint): DrawPoint {
  const mx = (a.x + b.x) / 2
  const my = (a.y + b.y) / 2
  const dx = b.x - a.x
  const dy = b.y - a.y
  const len = Math.hypot(dx, dy) || 1
  const bend = Math.min(110, len * 0.24)
  return { x: mx - (dy / len) * bend, y: my + (dx / len) * bend }
}

export function arrowPathAndTangents(
  a: DrawPoint,
  b: DrawPoint,
  route: ArrowRouteMode = 'straight',
): { d: string; endFrom: DrawPoint; startFrom: DrawPoint } {
  if (route === 'elbow') {
    const midX = Math.round((a.x + b.x) / 2)
    const pts = [
      { x: a.x, y: a.y },
      { x: midX, y: a.y },
      { x: midX, y: b.y },
      { x: b.x, y: b.y },
    ]
    return {
      d: elbowPath(pts, 12),
      endFrom: { x: midX, y: b.y },
      startFrom: { x: midX, y: a.y },
    }
  }
  if (route === 'curve') {
    const ctrl = arrowCurveControl(a, b)
    return {
      d: `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${ctrl.x.toFixed(1)} ${ctrl.y.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`,
      endFrom: ctrl,
      startFrom: ctrl,
    }
  }
  return {
    d: `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} L ${b.x.toFixed(1)} ${b.y.toFixed(1)}`,
    endFrom: a,
    startFrom: b,
  }
}

export function arrowHeadPoints(from: DrawPoint, tip: DrawPoint, size: number): string {
  const angle = Math.atan2(tip.y - from.y, tip.x - from.x)
  const len = Math.max(15, size * 3.1)
  const spread = Math.PI / 6.2
  const x1 = tip.x - len * Math.cos(angle - spread)
  const y1 = tip.y - len * Math.sin(angle - spread)
  const x2 = tip.x - len * Math.cos(angle + spread)
  const y2 = tip.y - len * Math.sin(angle + spread)
  return `${x1.toFixed(1)},${y1.toFixed(1)} ${tip.x.toFixed(1)},${tip.y.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`
}

export function snapPointWithShift(a: DrawPoint, b: DrawPoint, tool: DrawTool): DrawPoint {
  const dx = b.x - a.x
  const dy = b.y - a.y
  if (tool === 'line' || tool === 'arrow' || tool === 'callout') {
    const len = Math.hypot(dx, dy)
    const angle = Math.atan2(dy, dx)
    const snapped = Math.round(angle / (Math.PI / 4)) * (Math.PI / 4)
    return { x: a.x + Math.cos(snapped) * len, y: a.y + Math.sin(snapped) * len, p: b.p }
  }
  if (tool === 'rect' || tool === 'ellipse') {
    const side = Math.max(Math.abs(dx), Math.abs(dy))
    return {
      x: a.x + (dx >= 0 ? side : -side),
      y: a.y + (dy >= 0 ? side : -side),
      p: b.p,
    }
  }
  return b
}

export function estimateTextBox(stroke: DrawStroke): Bounds {
  const p = stroke.points[0] ?? { x: 0, y: 0 }
  const fs = stroke.fontSize ?? Math.max(24, stroke.width * 4.5)
  const lines = (stroke.text ?? ' ').split('\n')
  const maxChars = Math.max(3, ...lines.map((l) => l.length))
  if (stroke.tool === 'sticky') {
    const w = Math.max(240, Math.min(540, maxChars * fs * 0.56 + 40))
    const h = Math.max(116, lines.length * fs * 1.4 + 54)
    return { x: p.x, y: p.y, w, h }
  }
  const w = Math.max(80, maxChars * fs * 0.6 + 24)
  const h = Math.max(fs * 1.35, lines.length * fs * 1.35 + 14)
  return { x: p.x - 10, y: p.y - fs, w, h }
}

export function getStrokeBounds(stroke: DrawStroke): Bounds {
  const pts = stroke.points
  if (pts.length === 0) return { x: 0, y: 0, w: 0, h: 0 }
  if (stroke.tool === 'text' || stroke.tool === 'sticky') {
    return estimateTextBox(stroke)
  }
  if (stroke.tool === 'callout') {
    const r = Math.max(22, stroke.width * 2 + 16)
    const xs = pts.map((p) => p.x)
    const ys = pts.map((p) => p.y)
    const minX = Math.min(...xs) - r
    const maxX = Math.max(...xs) + r
    const minY = Math.min(...ys) - r
    const maxY = Math.max(...ys) + r
    return { x: minX, y: minY, w: maxX - minX, h: maxY - minY }
  }
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const pt of pts) {
    if (pt.x < minX) minX = pt.x
    if (pt.y < minY) minY = pt.y
    if (pt.x > maxX) maxX = pt.x
    if (pt.y > maxY) maxY = pt.y
  }
  const pad = stroke.tool === 'highlighter' ? stroke.width * 2.2 : Math.max(8, stroke.width)
  return {
    x: minX - pad,
    y: minY - pad,
    w: Math.max(20, maxX - minX + pad * 2),
    h: Math.max(20, maxY - minY + pad * 2),
  }
}

export function translateStroke(stroke: DrawStroke, dx: number, dy: number): DrawStroke {
  return {
    ...stroke,
    points: stroke.points.map((pt) => ({ ...pt, x: pt.x + dx, y: pt.y + dy })),
  }
}

export function resizeStroke(stroke: DrawStroke, from: Bounds, to: Bounds): DrawStroke {
  if (stroke.tool === 'text' || stroke.tool === 'sticky') {
    const ratio = Math.max(0.5, Math.min(2.4, to.h / Math.max(1, from.h)))
    const nextFs = Math.min(72, Math.max(16, Math.round((stroke.fontSize ?? 32) * ratio)))
    return {
      ...stroke,
      fontSize: nextFs,
      points: [{ ...stroke.points[0], x: to.x + (stroke.tool === 'text' ? 10 : 0), y: to.y + (stroke.tool === 'text' ? nextFs : 0) }],
    }
  }
  const sx = Math.max(0.15, to.w / Math.max(1, from.w))
  const sy = Math.max(0.15, to.h / Math.max(1, from.h))
  return {
    ...stroke,
    points: stroke.points.map((pt) => ({
      ...pt,
      x: to.x + (pt.x - from.x) * sx,
      y: to.y + (pt.y - from.y) * sy,
    })),
  }
}

/**
 * Splits a freehand stroke into remaining sub-strokes outside eraser circle (partial eraser).
 * Returns null if unchanged, or array of remaining strokes (possibly empty).
 */
export function erasePartialStroke(
  stroke: DrawStroke,
  x: number,
  y: number,
  radius: number,
): DrawStroke[] | null {
  if (stroke.tool !== 'pen' && stroke.tool !== 'highlighter') {
    return hitTestStroke(stroke, x, y, radius) ? [] : null
  }
  const keptSegments: DrawPoint[][] = []
  let current: DrawPoint[] = []
  let hit = false

  for (const pt of stroke.points) {
    if (Math.hypot(pt.x - x, pt.y - y) <= radius) {
      hit = true
      if (current.length >= 2) keptSegments.push(current)
      current = []
    } else {
      current.push(pt)
    }
  }
  if (!hit) return null
  if (current.length >= 2) keptSegments.push(current)

  return keptSegments.map((pts, idx) => ({
    ...stroke,
    id: `${stroke.id}-p${idx}-${Math.random().toString(36).slice(2, 5)}`,
    points: pts,
  }))
}

function distToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1
  const dy = y2 - y1
  const lenSq = dx * dx + dy * dy
  if (lenSq === 0) return Math.hypot(px - x1, py - y1)
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq))
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy))
}

export function hitTestStroke(stroke: DrawStroke, x: number, y: number, radius = 18): boolean {
  const pts = stroke.points
  if (pts.length === 0) return false
  const tol = radius + stroke.width

  if (stroke.tool === 'pen' || stroke.tool === 'highlighter') {
    const t = stroke.tool === 'highlighter' ? radius + stroke.width * 2.2 : tol
    if (pts.length === 1) return Math.hypot(x - pts[0].x, y - pts[0].y) <= t
    for (let i = 0; i < pts.length - 1; i++) {
      if (distToSegment(x, y, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y) <= t) {
        return true
      }
    }
    return false
  }

  if (stroke.tool === 'text' || stroke.tool === 'sticky') {
    const b = estimateTextBox(stroke)
    return x >= b.x - 8 && x <= b.x + b.w + 8 && y >= b.y - 8 && y <= b.y + b.h + 8
  }

  if (stroke.tool === 'callout') {
    const c = pts[0]
    const r = Math.max(24, stroke.width * 2 + 16)
    if (Math.hypot(x - c.x, y - c.y) <= r + 6) return true
    if (pts.length >= 2) {
      const tip = pts[pts.length - 1]
      return distToSegment(x, y, c.x, c.y, tip.x, tip.y) <= tol
    }
    return false
  }

  if (pts.length < 2) return false
  const [a, b] = [pts[0], pts[pts.length - 1]]

  if (stroke.tool === 'line') {
    return distToSegment(x, y, a.x, a.y, b.x, b.y) <= tol
  }

  if (stroke.tool === 'arrow') {
    if (stroke.arrowRoute === 'elbow') {
      const midX = (a.x + b.x) / 2
      return (
        distToSegment(x, y, a.x, a.y, midX, a.y) <= tol ||
        distToSegment(x, y, midX, a.y, midX, b.y) <= tol ||
        distToSegment(x, y, midX, b.y, b.x, b.y) <= tol
      )
    }
    if (stroke.arrowRoute === 'curve') {
      const ctrl = arrowCurveControl(a, b)
      for (let i = 0; i < 12; i++) {
        const t0 = i / 12
        const t1 = (i + 1) / 12
        const x0 = (1 - t0) * (1 - t0) * a.x + 2 * (1 - t0) * t0 * ctrl.x + t0 * t0 * b.x
        const y0 = (1 - t0) * (1 - t0) * a.y + 2 * (1 - t0) * t0 * ctrl.y + t0 * t0 * b.y
        const x1 = (1 - t1) * (1 - t1) * a.x + 2 * (1 - t1) * t1 * ctrl.x + t1 * t1 * b.x
        const y1 = (1 - t1) * (1 - t1) * a.y + 2 * (1 - t1) * t1 * ctrl.y + t1 * t1 * b.y
        if (distToSegment(x, y, x0, y0, x1, y1) <= tol) return true
      }
      return false
    }
    return distToSegment(x, y, a.x, a.y, b.x, b.y) <= tol
  }

  if (stroke.tool === 'rect') {
    const minX = Math.min(a.x, b.x)
    const maxX = Math.max(a.x, b.x)
    const minY = Math.min(a.y, b.y)
    const maxY = Math.max(a.y, b.y)
    if ((stroke.fillOpacity ?? 0) > 0 && x >= minX && x <= maxX && y >= minY && y <= maxY) {
      return true
    }
    return (
      distToSegment(x, y, minX, minY, maxX, minY) <= tol ||
      distToSegment(x, y, maxX, minY, maxX, maxY) <= tol ||
      distToSegment(x, y, maxX, maxY, minX, maxY) <= tol ||
      distToSegment(x, y, minX, maxY, minX, minY) <= tol
    )
  }

  if (stroke.tool === 'ellipse') {
    const cx = (a.x + b.x) / 2
    const cy = (a.y + b.y) / 2
    const rx = Math.max(1, Math.abs(b.x - a.x) / 2)
    const ry = Math.max(1, Math.abs(b.y - a.y) / 2)
    const norm = Math.hypot((x - cx) / rx, (y - cy) / ry)
    if ((stroke.fillOpacity ?? 0) > 0 && norm <= 1) return true
    const band = tol / Math.min(rx, ry)
    return Math.abs(norm - 1) <= Math.max(0.18, band)
  }

  return false
}
