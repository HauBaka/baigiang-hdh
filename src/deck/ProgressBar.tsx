import { motion } from 'motion/react'

interface ProgressBarProps {
  slideIndex: number
  slideCount: number
  step: number
  steps: number
}

export function ProgressBar({ slideIndex, slideCount, step, steps }: ProgressBarProps) {
  const slideFraction = slideCount <= 1 ? 1 : (slideIndex + (step + 1) / Math.max(1, steps)) / slideCount
  return (
    <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-30 h-[3px] bg-[var(--rule)]">
      <motion.div
        className="h-full bg-[var(--accent)]"
        animate={{ width: `${Math.min(100, Math.max(0, slideFraction * 100))}%` }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  )
}
