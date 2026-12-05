import { useEffect, useState, type ReactNode, type RefObject } from 'react'

export const STAGE_W = 1920
export const STAGE_H = 1080

interface StageProps {
  children: ReactNode
  overlay?: ReactNode
  bottomInset?: number
  stageRef?: RefObject<HTMLDivElement | null>
  className?: string
}

export function Stage({ children, overlay, bottomInset = 0, stageRef, className = '' }: StageProps) {
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const compute = () => {
      const availW = window.innerWidth
      const availH = Math.max(240, window.innerHeight - bottomInset)
      const s = Math.min(availW / STAGE_W, availH / STAGE_H)
      setScale(s)
    }
    compute()
    window.addEventListener('resize', compute)
    return () => window.removeEventListener('resize', compute)
  }, [bottomInset])

  const scaledW = Math.round(STAGE_W * scale)
  const scaledH = Math.round(STAGE_H * scale)

  return (
    <div
      className="relative flex w-full items-center justify-center overflow-hidden bg-[#1b1e2b]"
      style={{ height: `calc(100vh - ${bottomInset}px)` }}
    >
      {/* Sized to exact scaled dimensions so layout never overflows or scrolls */}
      <div className="relative shrink-0 overflow-hidden" style={{ width: scaledW, height: scaledH }}>
        <div
          ref={stageRef}
          data-stage="true"
          className={`absolute top-0 left-0 overflow-hidden border border-[var(--rule)] bg-[var(--paper)] text-[var(--ink)] ${className}`}
          style={{
            width: STAGE_W,
            height: STAGE_H,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          {children}
          {overlay}
        </div>
      </div>
    </div>
  )
}
