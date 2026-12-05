import { motion } from 'motion/react'
import { elbowPath } from './Elbow'
import { T, toneColor, type ArrowTone } from './tokens'

interface TreeBusProps {
  parentX: number
  parentBottomY: number
  children: { x: number; topY: number; active?: boolean; tone?: ArrowTone }[]
  busY?: number
}

/**
 * Orthogonal parent -> horizontal bus -> child drops per diagram-design type-tree.md.
 */
export function TreeBus({ parentX, parentBottomY, children, busY }: TreeBusProps) {
  if (children.length === 0) return null
  const midY = busY ?? Math.round((parentBottomY + children[0].topY) / 2)

  return (
    <g>
      {children.map((c, idx) => {
        const tone: ArrowTone = c.tone ?? (c.active ? 'accent' : 'muted')
        const d =
          c.x === parentX
            ? `M ${parentX} ${parentBottomY} L ${c.x} ${c.topY}`
            : elbowPath(
                [
                  { x: parentX, y: parentBottomY },
                  { x: parentX, y: midY },
                  { x: c.x, y: midY },
                  { x: c.x, y: c.topY },
                ],
                6,
              )
        return (
          <motion.path
            key={idx}
            d={d}
            fill="none"
            stroke={c.active ? toneColor(tone) : T.ruleSolid}
            strokeWidth={c.active ? 2 : 1.3}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.35, delay: idx * 0.05 }}
          />
        )
      })}
    </g>
  )
}
