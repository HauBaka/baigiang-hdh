import { Maximize2 } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { ThemedToken } from 'shiki'
import { CodeModal } from './CodeModal'
import { getFile, getFunction, getRange, type CodeSlice } from './extract'
import { guessLang, tokenizeCode, type SupportedLang } from './highlighter'

export interface CodePanelProps {
  file?: string
  fn?: string
  start?: string
  end?: string
  maxLines?: number
  code?: string
  startLine?: number
  title?: string
  lang?: SupportedLang
  highlight?: string[]
  dim?: boolean
  annotations?: Record<string, string | undefined>
  compact?: boolean
  className?: string
}

function parseSnapshotFile(file?: string): { displayFile: string; badge?: string } {
  if (!file) return { displayFile: '' }
  if (file.startsWith('lab0/')) return { displayFile: file.slice(5), badge: 'LAB 0' }
  if (file.startsWith('lab1/')) return { displayFile: file.slice(5), badge: 'LAB 1' }
  return { displayFile: file }
}

export function CodePanel({
  file,
  fn,
  start,
  end,
  maxLines,
  code: directCode,
  startLine: directStartLine = 1,
  title,
  lang,
  highlight = [],
  dim = true,
  annotations,
  compact = false,
  className = '',
}: CodePanelProps) {
  const slice: CodeSlice = useMemo(() => {
    if (directCode !== undefined) {
      return { code: directCode, startLine: directStartLine }
    }
    if (!file) return { code: '', startLine: 1 }
    if (fn) return getFunction(file, fn)
    if (start) return getRange(file, start, end, maxLines)
    return { code: getFile(file), startLine: 1 }
  }, [directCode, directStartLine, file, fn, start, end, maxLines])

  const { displayFile, badge: snapshotBadge } = parseSnapshotFile(file)
  const resolvedLang = lang ?? guessLang(file)
  const label = title ?? (displayFile ? (fn ? `${displayFile} :: ${fn}()` : displayFile) : 'code')
  const rawLines = useMemo(() => slice.code.split('\n'), [slice.code])
  const [tokens, setTokens] = useState<ThemedToken[][] | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const scrollBoxRef = useRef<HTMLDivElement | null>(null)
  const firstMatchRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    let active = true
    tokenizeCode(slice.code, resolvedLang)
      .then((t) => {
        if (active) setTokens(t)
      })
      .catch((err) => {
        console.warn('[CodePanel] shiki error', err)
      })
    return () => {
      active = false
    }
  }, [slice.code, resolvedLang])

  const matchedIndices = useMemo(() => {
    const matched = new Set<number>()
    const needles = highlight.filter((s) => s.length > 0)
    for (const needle of needles) {
      let found = false
      rawLines.forEach((line, idx) => {
        if (line.includes(needle)) {
          matched.add(idx)
          found = true
        }
      })
      if (!found) {
        console.warn(`[CodePanel] highlight "${needle}" did not match any line in ${label}`)
      }
    }
    return matched
  }, [highlight, rawLines, label])

  const firstMatched = useMemo(() => {
    if (matchedIndices.size === 0) return -1
    return Math.min(...matchedIndices)
  }, [matchedIndices])

  useEffect(() => {
    const box = scrollBoxRef.current
    const el = firstMatchRef.current
    if (firstMatched >= 0 && box && el) {
      const top = Math.max(0, el.offsetTop - box.clientHeight / 2 + el.clientHeight / 2)
      box.scrollTo({ top, behavior: 'smooth' })
    }
  }, [firstMatched, label])

  const hasHighlight = matchedIndices.size > 0
  const fontSize = compact ? 17.5 : 19.5

  return (
    <>
      <div
        data-code-panel="true"
        className={`flex h-full flex-col overflow-hidden rounded-[6px] border border-[var(--rule-solid)] bg-[var(--paper-3)] ${className}`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[var(--rule)] bg-[var(--paper-2)]/70 px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="mono truncate text-[14px] font-semibold tracking-wide text-[var(--ink)]">
              {label}
            </span>
            {snapshotBadge && (
              <span className="mono shrink-0 rounded-[3px] border border-[var(--link)]/45 bg-[var(--link-tint)] px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-[var(--link)]">
                {snapshotBadge}
              </span>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            {file && (
              <button
                type="button"
                data-code-expand="true"
                onClick={() => setModalOpen(true)}
                title="Xem toàn bộ file mã nguồn kèm ngữ cảnh đầu vào và đầu ra"
                className="mono flex items-center gap-1 rounded-[4px] border border-[var(--rule-solid)] bg-[var(--paper-3)] px-2 py-0.5 text-[11px] text-[var(--muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--ink)]"
              >
                <Maximize2 className="h-3 w-3" />
                <span>Mở toàn bộ</span>
              </button>
            )}
            <span className="mono text-[11px] uppercase tracking-widest text-[var(--soft)]">
              {resolvedLang}
            </span>
          </div>
        </div>

        <div
          ref={scrollBoxRef}
          className="thin-scroll relative flex-1 overflow-auto py-3.5"
          style={{ fontSize, lineHeight: compact ? 1.54 : 1.62 }}
        >
          <div className="mono min-w-max">
            {rawLines.map((line, idx) => {
              const isMatch = matchedIndices.has(idx)
              const isDimmed = dim && hasHighlight && !isMatch
              const lineTokens = tokens?.[idx]
              let badge: string | undefined
              if (annotations) {
                for (const [needle, note] of Object.entries(annotations)) {
                  if (line.includes(needle)) {
                    badge = note
                    break
                  }
                }
              }

              return (
                <motion.div
                  key={`${idx}-${slice.startLine}`}
                  ref={idx === firstMatched ? firstMatchRef : undefined}
                  animate={{
                    opacity: isDimmed ? 0.34 : 1,
                    backgroundColor: isMatch
                      ? 'rgba(240, 138, 89, 0.16)'
                      : 'rgba(240, 138, 89, 0)',
                  }}
                  transition={{ duration: 0.22 }}
                  className="relative flex items-baseline px-4"
                  style={{
                    borderLeft: isMatch
                      ? '3px solid var(--accent)'
                      : '3px solid transparent',
                  }}
                >
                  <span className="mr-4 w-9 shrink-0 select-none text-right text-[13px] text-[var(--soft)]/70">
                    {slice.startLine + idx}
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
                  {badge && (
                    <span className="ml-4 shrink-0 rounded-[3px] border border-[var(--accent)]/50 bg-[var(--accent-tint)] px-2 py-0.5 text-[12px] text-[var(--accent)]">
                      {badge}
                    </span>
                  )}
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>

      {file && (
        <CodeModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          file={file}
          displayPath={displayFile}
          snapshotBadge={snapshotBadge}
          lang={resolvedLang}
          excerptStart={slice.startLine}
          excerptLineCount={rawLines.length}
          highlight={highlight}
        />
      )}
    </>
  )
}
