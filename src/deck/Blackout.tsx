import { AnimatePresence, motion } from 'motion/react'
import { useDeckStore } from './deckStore'

export function Blackout() {
  const blackout = useDeckStore((s) => s.blackout)
  const toggleBlackout = useDeckStore((s) => s.toggleBlackout)

  return (
    <AnimatePresence>
      {blackout && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => toggleBlackout(false)}
          className="fixed inset-0 z-50 flex cursor-pointer items-end justify-end bg-[#0a0c12] p-6"
        >
          <span className="mono text-xs text-[var(--soft)] opacity-50">
            Bấm B hoặc click để quay lại slide
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
