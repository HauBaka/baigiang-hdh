import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
import type { NavDirection } from './deckStore'

interface SlideTransitionProps {
  slideKey: string
  direction: NavDirection
  children: ReactNode
}

export function SlideTransition({ slideKey, direction, children }: SlideTransitionProps) {
  const reduced = useReducedMotion()

  return (
    <AnimatePresence mode="wait" initial={false} custom={direction}>
      <motion.div
        key={slideKey}
        custom={direction}
        initial={
          reduced
            ? { opacity: 0 }
            : { opacity: 0, x: direction * 48, filter: 'blur(4px)' }
        }
        animate={
          reduced
            ? { opacity: 1 }
            : { opacity: 1, x: 0, filter: 'blur(0px)' }
        }
        exit={
          reduced
            ? { opacity: 0 }
            : { opacity: 0, x: -direction * 48, filter: 'blur(4px)' }
        }
        transition={{ duration: reduced ? 0.12 : 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="h-full w-full"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}
