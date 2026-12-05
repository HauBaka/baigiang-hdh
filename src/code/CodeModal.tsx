import { LocateFixed, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { ThemedToken } from 'shiki'
import { getFile } from './extract'
import { guessLang, tokenizeCode, type SupportedLang } from './highlighter'

interface CodeModalProps {
  open: boolean
  onClose: () => void
  file: string
  displayPath: string
  snapshotBadge?: string
  lang?: SupportedLang
  excerptStart: number
  excerptLineCount: number
  highlight?: string[]
}

export function CodeModal({
  open,
  onClose,
  file,
  displayPath,
  snapshotBadge,
  lang,
  excerptStart,
  excerptLineCount,
  highlight = [],
}: CodeModalProps) {
  const fullCode = useMemo(() => (open ? getFile(file) : ''), [open, file])
  const lines = useMemo(() => (open ? fullCode.split('\n') : []), [open, fullCode])
  const resolvedLang = lang ?? guessLang(file)
  const [tokens, setTokens] = useState<ThemedToken[][] | null>(null)
  const bodyRef = useRef<HTMLDivElement | null>(null)
  const excerptRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return
    let alive = true
    tokenizeCode(fullCode, resolvedLang)
      .then((t) => {
        if (alive) setTokens(t)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [open, fullCode, resolvedLang])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [open, onClose])

  const scrollToExcerpt = () => {
    const box = bodyRef.current
    const el = excerptRef.current
    if (box && el) {
      box.scrollTo({ top: Math.max(0, el.offsetTop - 96), behavior: 'smooth' })
    }
  }

  useEffect(() => {
    if (!open) return
    const t = window.setTimeout(() => {
      const box = bodyRef.current
      const el = excerptRef.current
      if (box && el) {
        box.scrollTop = Math.max(0, el.offsetTop - 96)
      }
    }, 30)
    return () => window.clearTimeout(t)
  }, [open, excerptStart, tokens])

  if (!open) return null

  const excerptEnd = excerptStart + Math.max(1, excerptLineCount) - 1
  const needles = highlight.filter((s) => s.length > 0)

  return createPortal(
    <div
      data-code-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-6 backdrop-blur-[2px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[88vh] w-full max-w-[1200px] flex-col overflow-hidden rounded-[8px] border border-[var(--rule-solid)] bg-[var(--paper-3)] text-[var(--ink)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[var(--rule)] bg-[var(--paper-2)] px-5 py-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="mono truncate text-[15px] font-semibold text-[var(--ink)]">
              {displayPath}
            </span>
            {snapshotBadge && (
              <span className="mono rounded-[4px] border border-[var(--link)]/50 bg-[var(--link-tint)] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--link)]">
                {snapshotBadge}
              </span>
            )}
            <span className="mono text-xs text-[var(--soft)]">
              {lines.length} dòng · trích dòng {excerptStart}..{excerptEnd}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={scrollToExcerpt}
              className="mono flex items-center gap-1.5 rounded-[5px] border border-[var(--rule-solid)] bg-[var(--paper-3)] px-2.5 py-1 text-xs text-[var(--muted)] hover:border-[var(--link)] hover:text-[var(--ink)]"
            >
              <LocateFixed className="h-3.5 w-3.5 text-[var(--link)]" />
              <span>Về đoạn trích</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              title="Đóng (Esc)"
              className="rounded-[5px] border border-[var(--rule-solid)] bg-[var(--paper-3)] p-1.5 text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Legend bar */}
        <div className="mono flex items-center gap-5 border-b border-[var(--rule)] bg-[var(--paper)]/70 px-5 py-1.5 text-[11px] text-[var(--soft)]">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-[2px] border-l-2 border-[var(--link)] bg-[var(--link-tint)]" />
            Đoạn đang trích trên slide
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-[2px] border-l-2 border-[var(--accent)] bg-[var(--accent-tint)]" />
            Dòng nhấn mạnh ở chặng hiện tại
          </span>
          <span className="ml-auto">Bấm Esc hoặc ra ngoài khung để đóng</span>
        </div>

        {/* Full file code body */}
        <div
          ref={bodyRef}
          className="thin-scroll flex-1 overflow-auto py-3"
          style={{ fontSize: 14.5, lineHeight: 1.58 }}
        >
          <div className="mono min-w-max">
            {lines.map((line, idx) => {
              const lineNo = idx + 1
              const inExcerpt = lineNo >= excerptStart && lineNo <= excerptEnd
              const isFocus = inExcerpt && needles.some((n) => line.includes(n))
              const lineTokens = tokens?.[idx]

              return (
                <div
                  key={lineNo}
                  ref={lineNo === excerptStart ? excerptRef : undefined}
                  className="flex items-baseline px-4"
                  style={{
                    borderLeft: isFocus
                      ? '3px solid var(--accent)'
                      : inExcerpt
                        ? '3px solid var(--link)'
                        : '3px solid transparent',
                    backgroundColor: isFocus
                      ? 'rgba(240, 138, 89, 0.16)'
                      : inExcerpt
                        ? 'rgba(115, 159, 223, 0.08)'
                        : 'transparent',
                  }}
                >
                  <span className="mr-4 w-10 shrink-0 select-none text-right text-[12px] text-[var(--soft)]/70">
                    {lineNo}
                  </span>
                  <span className="whitespace-pre">
                    {lineTokens
                      ? lineTokens.map((tok, ti) => (
                          <span key={ti} style={{ color: tok.color }}>
                            {tok.content}
                          </span>
                        ))
                      : line || ' '}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
