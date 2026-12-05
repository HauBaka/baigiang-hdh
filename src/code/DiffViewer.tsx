import parseDiff, { type File as DiffFile } from 'parse-diff'
import { ChevronDown, ChevronRight, FileCode2, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { getFile } from './extract'

interface DiffViewerProps {
  patchPath: string
  heading: string
  selectedFile?: string | null
  onSelectFile?: (file: string | null) => void
}

export function DiffViewer({
  patchPath,
  heading,
  selectedFile,
  onSelectFile,
}: DiffViewerProps) {
  const raw = useMemo(() => getFile(patchPath), [patchPath])
  const files: DiffFile[] = useMemo(() => parseDiff(raw), [raw])
  const [query, setQuery] = useState('')
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})

  const activeQuery = selectedFile ?? query

  const filtered = useMemo(() => {
    const q = activeQuery.trim().toLowerCase()
    if (!q) return files
    return files.filter((f) => `${f.from ?? ''} ${f.to ?? ''}`.toLowerCase().includes(q))
  }, [files, activeQuery])

  const totalAdds = useMemo(() => files.reduce((a, f) => a + f.additions, 0), [files])
  const totalDels = useMemo(() => files.reduce((a, f) => a + f.deletions, 0), [files])

  return (
    <div data-code-panel="true" className="flex h-full flex-col gap-3">
      <div className="flex items-center justify-between gap-4 rounded-[6px] border border-[var(--rule)] bg-[var(--paper-2)] px-4 py-2.5">
        <div className="flex items-center gap-3">
          <span className="mono text-sm font-semibold text-[var(--ink)]">{heading}</span>
          <span className="mono text-xs text-[var(--soft)]">{filtered.length}/{files.length} file</span>
          <span className="mono text-xs text-[var(--sage)]">+{totalAdds}</span>
          <span className="mono text-xs text-[var(--red)]">-{totalDels}</span>
        </div>

        <div className="flex items-center gap-2">
          {selectedFile && onSelectFile && (
            <button
              type="button"
              onClick={() => onSelectFile(null)}
              className="mono inline-flex items-center gap-1 rounded-[4px] border border-[var(--accent)] bg-[var(--accent-tint)] px-2 py-1 text-xs text-[var(--accent)]"
            >
              <span>{selectedFile}</span>
              <X className="h-3 w-3" />
            </button>
          )}
          <div className="relative w-56">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--soft)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                onSelectFile?.(null)
                setQuery(e.target.value)
              }}
              placeholder="Lọc tên file..."
              className="mono w-full rounded-[4px] border border-[var(--rule-solid)] bg-[var(--paper-3)] py-1 pr-3 pl-8 text-xs text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>
      </div>

      <div className="thin-scroll min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
        {filtered.map((file) => {
          const name = file.to && file.to !== '/dev/null' ? file.to : file.from ?? 'unknown'
          const isCollapsed = !!collapsed[name]
          return (
            <div
              key={name}
              className="overflow-hidden rounded-[6px] border border-[var(--rule-solid)] bg-[var(--paper-3)]"
            >
              <button
                type="button"
                onClick={() => setCollapsed((c) => ({ ...c, [name]: !c[name] }))}
                className="flex w-full items-center justify-between border-b border-[var(--rule)] bg-[var(--paper-2)]/80 px-3.5 py-2 text-left hover:bg-[var(--paper-2)]"
              >
                <div className="flex items-center gap-2">
                  {isCollapsed ? (
                    <ChevronRight className="h-4 w-4 text-[var(--soft)]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-[var(--soft)]" />
                  )}
                  <FileCode2 className="h-4 w-4 text-[var(--link)]" />
                  <span className="mono text-sm font-semibold text-[var(--ink)]">{name}</span>
                  {file.new && (
                    <span className="mono rounded-[2px] border border-[var(--sage)]/50 px-1.5 py-0.5 text-[10px] uppercase text-[var(--sage)]">
                      NEW
                    </span>
                  )}
                </div>
                <div className="mono flex items-center gap-2 text-xs">
                  <span className="text-[var(--sage)]">+{file.additions}</span>
                  <span className="text-[var(--red)]">-{file.deletions}</span>
                </div>
              </button>

              {!isCollapsed && (
                <div className="mono overflow-x-auto py-1.5 text-[15px] leading-[1.48]">
                  {file.chunks.map((chunk, ci) => (
                    <div key={ci}>
                      <div className="bg-[var(--paper-2)]/40 px-4 py-0.5 text-[12px] text-[var(--link)]">
                        {chunk.content}
                      </div>
                      {chunk.changes.map((chg, li) => {
                        const isAdd = chg.type === 'add'
                        const isDel = chg.type === 'del'
                        return (
                          <div
                            key={li}
                            className="flex whitespace-pre px-4"
                            style={{
                              backgroundColor: isAdd
                                ? 'rgba(156, 175, 143, 0.14)'
                                : isDel
                                  ? 'rgba(231, 111, 81, 0.14)'
                                  : 'transparent',
                              color: isAdd
                                ? '#d5e4cc'
                                : isDel
                                  ? '#f3b7a8'
                                  : 'var(--muted)',
                            }}
                          >
                            <span className="mr-3 w-8 shrink-0 select-none text-right text-[12px] text-[var(--soft)]/60">
                              {chg.type === 'normal'
                                ? chg.ln1
                                : chg.type === 'del'
                                  ? chg.ln
                                  : ''}
                            </span>
                            <span className="mr-3 w-8 shrink-0 select-none text-right text-[12px] text-[var(--soft)]/60">
                              {chg.type === 'normal'
                                ? chg.ln2
                                : chg.type === 'add'
                                  ? chg.ln
                                  : ''}
                            </span>
                            <span>{chg.content}</span>
                          </div>
                        )
                      })}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
