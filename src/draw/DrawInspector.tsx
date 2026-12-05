import { ChevronDown, ChevronUp, Download, RotateCcw, Trash2, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import {
  DRAW_COLORS,
  DRAW_WIDTH_PRESETS,
  FONT_SIZE_PRESETS,
  LASER_COLORS,
  useDrawStore,
  type ArrowHeadMode,
  type ArrowRouteMode,
  type BoardMode,
  type PenStyle,
  type StrokeDash,
  type TextFontFamily,
} from './drawStore'

interface DrawInspectorProps {
  slideId: string
}

function SegBtn({
  active,
  onClick,
  children,
  title,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
  title?: string
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`rounded-[4px] border px-2 py-0.5 text-[11px] font-medium transition-colors ${
        active
          ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent)]'
          : 'border-[var(--rule)] bg-[var(--paper-2)]/60 text-[var(--muted)] hover:border-[var(--rule-solid)] hover:text-[var(--ink)]'
      }`}
    >
      {children}
    </button>
  )
}

export function DrawInspector({ slideId }: DrawInspectorProps) {
  const drawActive = useDrawStore((s) => s.drawActive)
  const laserActive = useDrawStore((s) => s.laserActive)
  const inspectorOpen = useDrawStore((s) => s.inspectorOpen)
  const tool = useDrawStore((s) => s.tool)
  const selectedId = useDrawStore((s) => s.selectedId)

  const color = useDrawStore((s) => s.color)
  const width = useDrawStore((s) => s.width)
  const opacity = useDrawStore((s) => s.opacity)
  const dash = useDrawStore((s) => s.dash)
  const fillOpacity = useDrawStore((s) => s.fillOpacity)
  const radius = useDrawStore((s) => s.radius)
  const arrowHead = useDrawStore((s) => s.arrowHead)
  const arrowRoute = useDrawStore((s) => s.arrowRoute)
  const penStyle = useDrawStore((s) => s.penStyle)
  const straightSnap = useDrawStore((s) => s.straightSnap)
  const fontSize = useDrawStore((s) => s.fontSize)
  const fontFamily = useDrawStore((s) => s.fontFamily)
  const textBg = useDrawStore((s) => s.textBg)
  const nextCallout = useDrawStore((s) => s.nextCallout)
  const eraserMode = useDrawStore((s) => s.eraserMode)
  const eraserSize = useDrawStore((s) => s.eraserSize)
  const laserColor = useDrawStore((s) => s.laserColor)
  const laserMode = useDrawStore((s) => s.laserMode)
  const boardMode = useDrawStore((s) => s.boardModeBySlide[slideId] ?? 'off')

  const toggleInspector = useDrawStore((s) => s.toggleInspector)
  const setColor = useDrawStore((s) => s.setColor)
  const setWidth = useDrawStore((s) => s.setWidth)
  const setOpacity = useDrawStore((s) => s.setOpacity)
  const setDash = useDrawStore((s) => s.setDash)
  const setFillOpacity = useDrawStore((s) => s.setFillOpacity)
  const setRadius = useDrawStore((s) => s.setRadius)
  const setArrowHead = useDrawStore((s) => s.setArrowHead)
  const setArrowRoute = useDrawStore((s) => s.setArrowRoute)
  const setPenStyle = useDrawStore((s) => s.setPenStyle)
  const setStraightSnap = useDrawStore((s) => s.setStraightSnap)
  const setFontSize = useDrawStore((s) => s.setFontSize)
  const setFontFamily = useDrawStore((s) => s.setFontFamily)
  const setTextBg = useDrawStore((s) => s.setTextBg)
  const setNextCallout = useDrawStore((s) => s.setNextCallout)
  const setEraserMode = useDrawStore((s) => s.setEraserMode)
  const setEraserSize = useDrawStore((s) => s.setEraserSize)
  const setLaserColor = useDrawStore((s) => s.setLaserColor)
  const setLaserMode = useDrawStore((s) => s.setLaserMode)
  const setBoardMode = useDrawStore((s) => s.setBoardMode)
  const clearAllSlides = useDrawStore((s) => s.clearAllSlides)
  const exportAnnotationsJson = useDrawStore((s) => s.exportAnnotationsJson)
  const importAnnotationsJson = useDrawStore((s) => s.importAnnotationsJson)

  const [confirmClearAll, setConfirmClearAll] = useState(false)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  if (!drawActive && !laserActive) return null

  // Compact laser options bar
  if (laserActive) {
    return (
      <div
        data-draw-inspector="true"
        className="flex items-center gap-3 rounded-[8px] border border-[var(--rule-solid)] bg-[var(--paper-3)]/95 px-3.5 py-1.5 text-xs"
      >
        <span className="mono text-[11px] uppercase text-[var(--soft)]">Laser</span>
        <div className="flex items-center gap-1.5">
          {LASER_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              title={c.label}
              onClick={() => setLaserColor(c.hex)}
              className="h-4 w-4 rounded-full border"
              style={{
                backgroundColor: c.hex,
                borderColor: laserColor === c.hex ? '#f5f5f5' : 'transparent',
                transform: laserColor === c.hex ? 'scale(1.2)' : 'scale(1)',
              }}
            />
          ))}
        </div>
        <span className="h-4 w-px bg-[var(--rule-solid)]" />
        <div className="flex items-center gap-1">
          <SegBtn active={laserMode === 'trail'} onClick={() => setLaserMode('trail')}>
            Đuôi mờ
          </SegBtn>
          <SegBtn active={laserMode === 'dot'} onClick={() => setLaserMode('dot')}>
            Chấm sáng
          </SegBtn>
        </div>
      </div>
    )
  }

  const showLineDash = tool === 'line' || tool === 'arrow' || tool === 'rect' || tool === 'ellipse' || (tool === 'select' && !!selectedId)
  const showShapeFill = tool === 'rect' || tool === 'ellipse' || (tool === 'select' && !!selectedId)
  const showTextOpts = tool === 'text' || tool === 'sticky' || (tool === 'select' && !!selectedId)

  const handleExportJson = () => {
    const json = exportAnnotationsJson()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `baigiang-notes-draw-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div
      data-draw-inspector="true"
      className="flex max-w-[94vw] flex-col gap-1.5 rounded-[8px] border border-[var(--rule-solid)] bg-[var(--paper-3)]/96 px-3.5 py-2 text-xs text-[var(--ink)]"
    >
      {/* Row 1: Colors, Opacity, Width, Board mode, Collapse toggle */}
      <div className="flex flex-wrap items-center gap-3">
        {/* 8 preset colors + native color picker */}
        <div className="flex items-center gap-1.5">
          {DRAW_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              title={c.label}
              onClick={() => setColor(c.hex, slideId)}
              className="h-5 w-5 rounded-full border transition-transform"
              style={{
                backgroundColor: c.hex,
                borderColor: color.toLowerCase() === c.hex ? '#f5f5f5' : 'rgba(245,245,245,0.2)',
                transform: color.toLowerCase() === c.hex ? 'scale(1.18)' : 'scale(1)',
              }}
            />
          ))}
          <label
            title="Chọn màu tùy ý"
            className="relative flex h-5 w-5 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-[var(--rule-solid)]"
            style={{ backgroundColor: color }}
          >
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value, slideId)}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
          </label>
        </div>

        <span className="h-4 w-px bg-[var(--rule-solid)]" />

        {/* Width presets + fine slider */}
        {tool !== 'eraser' && tool !== 'spotlight' && (
          <div className="flex items-center gap-1.5">
            <span className="mono text-[11px] text-[var(--soft)]">Nét {width}px</span>
            <input
              type="range"
              min={1}
              max={28}
              value={width}
              onChange={(e) => setWidth(Number(e.target.value), slideId)}
              className="h-1.5 w-20 accent-[var(--accent)]"
            />
            {DRAW_WIDTH_PRESETS.map((w) => (
              <SegBtn key={w} active={width === w} onClick={() => setWidth(w, slideId)}>
                {w}
              </SegBtn>
            ))}
          </div>
        )}

        {/* Opacity slider */}
        {tool !== 'eraser' && tool !== 'spotlight' && (
          <>
            <span className="h-4 w-px bg-[var(--rule-solid)]" />
            <div className="flex items-center gap-1.5">
              <span className="mono text-[11px] text-[var(--soft)]">
                Đậm {Math.round(opacity * 100)}%
              </span>
              <input
                type="range"
                min={20}
                max={100}
                step={5}
                value={Math.round(opacity * 100)}
                onChange={(e) => setOpacity(Number(e.target.value) / 100, slideId)}
                className="h-1.5 w-16 accent-[var(--accent)]"
              />
            </div>
          </>
        )}

        <span className="h-4 w-px bg-[var(--rule-solid)]" />

        {/* Whiteboard scratchpad selector */}
        <div className="flex items-center gap-1">
          <span className="mono mr-0.5 text-[11px] text-[var(--soft)]">Bảng:</span>
          {(
            [
              ['off', 'Slide'],
              ['solid', 'Đen'],
              ['grid', 'Lưới'],
              ['dots', 'Chấm'],
            ] as [BoardMode, string][]
          ).map(([m, lbl]) => (
            <SegBtn
              key={m}
              active={boardMode === m}
              onClick={() => setBoardMode(slideId, m)}
              title="Chuyển nền bảng nháp riêng của slide này (W)"
            >
              {lbl}
            </SegBtn>
          ))}
        </div>

        <button
          type="button"
          onClick={() => toggleInspector()}
          title={inspectorOpen ? 'Thu gọn tùy chọn nâng cao' : 'Mở rộng tùy chọn nâng cao'}
          className="ml-auto inline-flex items-center gap-1 rounded-[4px] border border-[var(--rule)] px-2 py-0.5 text-[11px] text-[var(--soft)] hover:text-[var(--ink)]"
        >
          <span>Tùy chọn</span>
          {inspectorOpen ? <ChevronDown className="h-3 w-3" /> : <ChevronUp className="h-3 w-3" />}
        </button>
      </div>

      {/* Row 2: Contextual tool options + JSON backup / clear all */}
      {inspectorOpen && (
        <div className="flex flex-wrap items-center gap-3 border-t border-[var(--rule)] pt-1.5">
          {/* Pen style */}
          {tool === 'pen' && (
            <div className="flex items-center gap-1">
              <span className="mono text-[11px] text-[var(--soft)]">Ngòi bút:</span>
              {(
                [
                  ['pressure', 'Mượt'],
                  ['monoline', 'Nét đều'],
                  ['calligraphy', 'Thanh đậm'],
                ] as [PenStyle, string][]
              ).map(([st, lbl]) => (
                <SegBtn key={st} active={penStyle === st} onClick={() => setPenStyle(st)}>
                  {lbl}
                </SegBtn>
              ))}
            </div>
          )}

          {/* Highlighter horizontal snap */}
          {tool === 'highlighter' && (
            <div className="flex items-center gap-1.5">
              <span className="mono text-[11px] text-[var(--soft)]">Tô dòng code:</span>
              <SegBtn active={!straightSnap} onClick={() => setStraightSnap(false)}>
                Tự do
              </SegBtn>
              <SegBtn active={straightSnap} onClick={() => setStraightSnap(true)}>
                Khóa thẳng ngang
              </SegBtn>
            </div>
          )}

          {/* Dash style */}
          {showLineDash && (
            <div className="flex items-center gap-1">
              <span className="mono text-[11px] text-[var(--soft)]">Kiểu nét:</span>
              {(
                [
                  ['solid', 'Liền'],
                  ['dashed', 'Đứt'],
                  ['dotted', 'Chấm'],
                ] as [StrokeDash, string][]
              ).map(([d, lbl]) => (
                <SegBtn key={d} active={dash === d} onClick={() => setDash(d, slideId)}>
                  {lbl}
                </SegBtn>
              ))}
            </div>
          )}

          {/* Arrow route & heads */}
          {tool === 'arrow' && (
            <>
              <div className="flex items-center gap-1">
                <span className="mono text-[11px] text-[var(--soft)]">Dáng:</span>
                {(
                  [
                    ['straight', 'Thẳng'],
                    ['elbow', 'Vuông góc'],
                    ['curve', 'Cong'],
                  ] as [ArrowRouteMode, string][]
                ).map(([r, lbl]) => (
                  <SegBtn key={r} active={arrowRoute === r} onClick={() => setArrowRoute(r, slideId)}>
                    {lbl}
                  </SegBtn>
                ))}
              </div>
              <div className="flex items-center gap-1">
                <span className="mono text-[11px] text-[var(--soft)]">Đầu:</span>
                {(
                  [
                    ['end', '1 đầu ->'],
                    ['both', '2 đầu <->'],
                  ] as [ArrowHeadMode, string][]
                ).map(([h, lbl]) => (
                  <SegBtn key={h} active={arrowHead === h} onClick={() => setArrowHead(h, slideId)}>
                    {lbl}
                  </SegBtn>
                ))}
              </div>
            </>
          )}

          {/* Shape fill & corner radius */}
          {showShapeFill && (
            <>
              <div className="flex items-center gap-1">
                <span className="mono text-[11px] text-[var(--soft)]">Nền hình:</span>
                {(
                  [
                    [0, 'Rỗng'],
                    [0.16, 'Mờ nhẹ'],
                    [0.34, 'Mờ vừa'],
                    [1, 'Đặc'],
                  ] as [number, string][]
                ).map(([op, lbl]) => (
                  <SegBtn
                    key={op}
                    active={Math.abs(fillOpacity - op) < 0.03}
                    onClick={() => setFillOpacity(op, slideId)}
                  >
                    {lbl}
                  </SegBtn>
                ))}
              </div>
              {tool === 'rect' && (
                <div className="flex items-center gap-1">
                  <span className="mono text-[11px] text-[var(--soft)]">Bo góc:</span>
                  {[0, 8, 24].map((r) => (
                    <SegBtn key={r} active={radius === r} onClick={() => setRadius(r, slideId)}>
                      {r === 0 ? 'Vuông' : r === 8 ? 'Nhẹ' : 'Tròn'}
                    </SegBtn>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Callout counter */}
          {tool === 'callout' && (
            <div className="flex items-center gap-2">
              <span className="mono text-[11px] text-[var(--soft)]">
                Số tiếp theo: <strong className="text-[var(--accent)]">{nextCallout}</strong> (click đặt số · kéo đặt số kèm mũi tên)
              </span>
              <SegBtn active={false} onClick={() => setNextCallout(1)}>
                <span className="inline-flex items-center gap-1">
                  <RotateCcw className="h-3 w-3" /> Về 1
                </span>
              </SegBtn>
            </div>
          )}

          {/* Text & Sticky options */}
          {showTextOpts && (
            <>
              <div className="flex items-center gap-1">
                <span className="mono text-[11px] text-[var(--soft)]">Cỡ chữ:</span>
                {FONT_SIZE_PRESETS.map((sz) => (
                  <SegBtn key={sz} active={fontSize === sz} onClick={() => setFontSize(sz, slideId)}>
                    {sz}
                  </SegBtn>
                ))}
              </div>
              <div className="flex items-center gap-1">
                <span className="mono text-[11px] text-[var(--soft)]">Font:</span>
                {(
                  [
                    ['sans', 'Sans'],
                    ['mono', 'Mono'],
                    ['serif', 'Serif'],
                  ] as [TextFontFamily, string][]
                ).map(([f, lbl]) => (
                  <SegBtn key={f} active={fontFamily === f} onClick={() => setFontFamily(f, slideId)}>
                    {lbl}
                  </SegBtn>
                ))}
              </div>
              {tool === 'text' && (
                <SegBtn active={textBg} onClick={() => setTextBg(!textBg, slideId)}>
                  {textBg ? 'Có hộp nền' : 'Chữ không nền'}
                </SegBtn>
              )}
            </>
          )}

          {/* Eraser mode & size */}
          {tool === 'eraser' && (
            <div className="flex items-center gap-2">
              <span className="mono text-[11px] text-[var(--soft)]">Chế độ tẩy:</span>
              <SegBtn active={eraserMode === 'stroke'} onClick={() => setEraserMode('stroke')}>
                Tẩy cả nét
              </SegBtn>
              <SegBtn active={eraserMode === 'partial'} onClick={() => setEraserMode('partial')}>
                Tẩy từng vùng
              </SegBtn>
              <span className="mono ml-1 text-[11px] text-[var(--soft)]">Cỡ:</span>
              {[16, 28, 48].map((sz) => (
                <SegBtn key={sz} active={eraserSize === sz} onClick={() => setEraserSize(sz)}>
                  {sz === 16 ? 'Nhỏ' : sz === 28 ? 'Vừa' : 'Lớn'}
                </SegBtn>
              ))}
            </div>
          )}

          {tool === 'spotlight' && (
            <span className="mono text-[11px] text-[var(--soft)]">
              Kéo khung hình chữ nhật quanh đoạn code hoặc PTE để làm nổi bật; click ra ngoài để tắt.
            </span>
          )}

          {tool === 'select' && !selectedId && (
            <span className="mono text-[11px] text-[var(--soft)]">
              Click đối tượng để di chuyển, kéo 4 góc để co giãn, nhấp đúp sửa chữ, Delete để xóa.
            </span>
          )}

          {/* Right side: JSON Export/Import & Clear All */}
          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleExportJson}
              title="Lưu toàn bộ nét vẽ của mọi slide ra file JSON"
              className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--rule)] bg-[var(--paper-2)]/70 px-2 py-0.5 text-[11px] text-[var(--muted)] hover:border-[var(--link)] hover:text-[var(--ink)]"
            >
              <Download className="h-3 w-3 text-[var(--link)]" />
              <span>Lưu JSON</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Nạp lại file JSON nét vẽ đã lưu"
              className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--rule)] bg-[var(--paper-2)]/70 px-2 py-0.5 text-[11px] text-[var(--muted)] hover:border-[var(--link)] hover:text-[var(--ink)]"
            >
              <Upload className="h-3 w-3 text-[var(--sage)]" />
              <span>Nạp JSON</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (!file) return
                file.text().then((txt) => importAnnotationsJson(txt))
                e.target.value = ''
              }}
            />
            {confirmClearAll ? (
              <button
                type="button"
                onClick={() => {
                  clearAllSlides()
                  setConfirmClearAll(false)
                }}
                onBlur={() => setConfirmClearAll(false)}
                className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--red)] bg-[rgba(231,111,81,0.2)] px-2 py-0.5 text-[11px] font-semibold text-[var(--red)]"
              >
                Xác nhận xóa tất cả?
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                title="Xóa nét vẽ trên toàn bộ các slide"
                className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--rule)] bg-[var(--paper-2)]/70 px-2 py-0.5 text-[11px] text-[var(--soft)] hover:border-[var(--red)] hover:text-[var(--red)]"
              >
                <Trash2 className="h-3 w-3" />
                <span>Xóa hết</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
