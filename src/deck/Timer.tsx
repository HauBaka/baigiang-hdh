import { useEffect, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { useDeckStore } from './deckStore'

function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000))
  const m = Math.floor(totalSec / 60)
  const s = totalSec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

interface TimerProps {
  compact?: boolean
}

export function Timer({ compact = false }: TimerProps) {
  const timerStart = useDeckStore((s) => s.timerStart)
  const timerPausedAt = useDeckStore((s) => s.timerPausedAt)
  const timerElapsedMs = useDeckStore((s) => s.timerElapsedMs)
  const toggleTimerPause = useDeckStore((s) => s.toggleTimerPause)
  const resetTimer = useDeckStore((s) => s.resetTimer)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (timerPausedAt !== null) return
    const id = window.setInterval(() => setNow(Date.now()), 500)
    return () => window.clearInterval(id)
  }, [timerPausedAt])

  const totalMs =
    timerPausedAt !== null
      ? timerElapsedMs
      : timerElapsedMs + Math.max(0, now - timerStart)

  return (
    <div className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--rule)] bg-[var(--paper-3)] px-2.5 py-1 text-xs text-[var(--muted)]">
      <span className="mono tabular-nums text-[var(--ink)]">{formatDuration(totalMs)}</span>
      {!compact && (
        <>
          <button
            type="button"
            onClick={toggleTimerPause}
            title={timerPausedAt !== null ? 'Tiếp tục đồng hồ' : 'Tạm dừng đồng hồ'}
            className="rounded p-0.5 text-[var(--soft)] hover:text-[var(--ink)]"
          >
            {timerPausedAt !== null ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={resetTimer}
            title="Đặt lại đồng hồ (Shift+R)"
            className="rounded p-0.5 text-[var(--soft)] hover:text-[var(--ink)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </>
      )}
    </div>
  )
}
