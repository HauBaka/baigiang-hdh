import { useEffect, useRef } from 'react'
import type { SlideDef } from '@/slides/types'
import { formatHash, parseHash, useDeckStore, type NavDirection } from './deckStore'

const CHANNEL_NAME = 'baigiang'

interface SyncMessage {
  type: 'pos' | 'request'
  slideIndex?: number
  step?: number
  direction?: NavDirection
  sender: string
}

const TAB_ID = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

export function useHashAndChannelSync(slides: SlideDef[], isPresenter: boolean) {
  const slideIndex = useDeckStore((s) => s.slideIndex)
  const step = useDeckStore((s) => s.step)
  const direction = useDeckStore((s) => s.direction)
  const setPosition = useDeckStore((s) => s.setPosition)
  const initializedRef = useRef(false)
  const skipBroadcastRef = useRef(false)
  const channelRef = useRef<BroadcastChannel | null>(null)

  const getSteps = (idx: number) => slides[idx]?.steps ?? 1

  // Initial hash load & hashchange listener
  useEffect(() => {
    const applyHash = () => {
      const parsed = parseHash(window.location.hash, slides.length, getSteps)
      skipBroadcastRef.current = true
      setPosition(parsed.slide, parsed.step, 1)
      queueMicrotask(() => {
        skipBroadcastRef.current = false
      })
    }
    applyHash()
    initializedRef.current = true
    window.addEventListener('hashchange', applyHash)
    return () => window.removeEventListener('hashchange', applyHash)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slides.length])

  // BroadcastChannel setup for bidirectional presenter <-> main sync
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return
    const ch = new BroadcastChannel(CHANNEL_NAME)
    channelRef.current = ch

    ch.onmessage = (ev: MessageEvent<SyncMessage>) => {
      const msg = ev.data
      if (!msg || msg.sender === TAB_ID) return
      if (msg.type === 'pos' && typeof msg.slideIndex === 'number' && typeof msg.step === 'number') {
        skipBroadcastRef.current = true
        const clampedSlide = Math.min(Math.max(0, msg.slideIndex), Math.max(0, slides.length - 1))
        const clampedStep = Math.min(Math.max(0, msg.step), Math.max(0, getSteps(clampedSlide) - 1))
        setPosition(clampedSlide, clampedStep, msg.direction ?? 1)
        const target = formatHash(clampedSlide, clampedStep, isPresenter)
        if (window.location.hash !== target) {
          window.history.replaceState(null, '', target)
        }
        queueMicrotask(() => {
          skipBroadcastRef.current = false
        })
      } else if (msg.type === 'request') {
        const cur = useDeckStore.getState()
        ch.postMessage({
          type: 'pos',
          slideIndex: cur.slideIndex,
          step: cur.step,
          direction: cur.direction,
          sender: TAB_ID,
        } satisfies SyncMessage)
      }
    }

    if (isPresenter) {
      ch.postMessage({ type: 'request', sender: TAB_ID } satisfies SyncMessage)
    }

    return () => {
      ch.close()
      channelRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPresenter, slides.length])

  // Push hash & broadcast on store change
  useEffect(() => {
    if (!initializedRef.current) return
    const target = formatHash(slideIndex, step, isPresenter)
    if (window.location.hash !== target) {
      window.history.replaceState(null, '', target)
    }
    if (!skipBroadcastRef.current && channelRef.current) {
      channelRef.current.postMessage({
        type: 'pos',
        slideIndex,
        step,
        direction,
        sender: TAB_ID,
      } satisfies SyncMessage)
    }
  }, [slideIndex, step, direction, isPresenter])
}
