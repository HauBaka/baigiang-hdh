import {
  ArrowUpRight,
  Circle,
  Download,
  Eraser,
  Eye,
  EyeOff,
  Focus,
  Grid2x2,
  Hash,
  Highlighter,
  Minus,
  MousePointer2,
  PenTool,
  Pointer,
  Redo2,
  Square,
  StickyNote,
  Trash2,
  Type,
  Undo2,
  X,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import type { RefObject } from 'react'
import Dock, { type DockItemData } from '@/components/reactbits/Dock'
import { DrawInspector } from './DrawInspector'
import { useDrawStore, type DrawTool } from './drawStore'
import { exportSlidePng } from './exportPng'

interface DrawToolbarProps {
  slideId: string
  stageRef: RefObject<HTMLDivElement | null>
  bottomOffset?: number
}

const TOOL_ITEMS: { id: DrawTool; label: string; icon: typeof PenTool }[] = [
  { id: 'select', label: 'Chọn & Sửa (V)', icon: MousePointer2 },
  { id: 'pen', label: 'Bút mực (1)', icon: PenTool },
  { id: 'highlighter', label: 'Dạ quang (2)', icon: Highlighter },
  { id: 'line', label: 'Đoạn thẳng (3)', icon: Minus },
  { id: 'arrow', label: 'Mũi tên (4)', icon: ArrowUpRight },
  { id: 'rect', label: 'Chữ nhật (5)', icon: Square },
  { id: 'ellipse', label: 'Hình elip (6)', icon: Circle },
  { id: 'callout', label: 'Đánh số 1,2,3 (7)', icon: Hash },
  { id: 'text', label: 'Chữ (8)', icon: Type },
  { id: 'sticky', label: 'Thẻ nháp (9)', icon: StickyNote },
  { id: 'spotlight', label: 'Đèn chiếu (S)', icon: Focus },
  { id: 'eraser', label: 'Tẩy (E)', icon: Eraser },
]

export function DrawToolbar({ slideId, stageRef, bottomOffset = 14 }: DrawToolbarProps) {
  const drawActive = useDrawStore((s) => s.drawActive)
  const laserActive = useDrawStore((s) => s.laserActive)
  const strokesVisible = useDrawStore((s) => s.strokesVisible)
  const tool = useDrawStore((s) => s.tool)
  const boardMode = useDrawStore((s) => s.boardModeBySlide[slideId] ?? 'off')

  const hKey = `${boardMode !== 'off' ? 'board' : 'slide'}:${slideId}`
  const canUndo = useDrawStore((s) => (s.undoStack[hKey]?.length ?? 0) > 0)
  const canRedo = useDrawStore((s) => (s.redoStack[hKey]?.length ?? 0) > 0)

  const setTool = useDrawStore((s) => s.setTool)
  const toggleDraw = useDrawStore((s) => s.toggleDraw)
  const toggleLaser = useDrawStore((s) => s.toggleLaser)
  const toggleStrokesVisible = useDrawStore((s) => s.toggleStrokesVisible)
  const cycleBoardMode = useDrawStore((s) => s.cycleBoardMode)
  const undo = useDrawStore((s) => s.undo)
  const redo = useDrawStore((s) => s.redo)
  const clearSlide = useDrawStore((s) => s.clearSlide)

  const items: DockItemData[] = [
    ...TOOL_ITEMS.map((t) => {
      const Icon = t.icon
      return {
        label: t.label,
        icon: <Icon className="h-4 w-4" />,
        active: drawActive && tool === t.id,
        onClick: () => setTool(t.id),
      }
    }),
    {
      label: 'Laser (L)',
      icon: <Pointer className="h-4 w-4 text-[var(--red)]" />,
      active: laserActive,
      onClick: () => toggleLaser(),
    },
    { separator: true },
    {
      label: boardMode === 'off' ? 'Bật Bảng nháp (W)' : 'Tắt Bảng nháp (W)',
      icon: (
        <Grid2x2
          className={`h-4 w-4 ${boardMode !== 'off' ? 'text-[var(--accent)]' : ''}`}
        />
      ),
      active: boardMode !== 'off',
      onClick: () => cycleBoardMode(slideId),
    },
    {
      label: canUndo ? 'Hoàn tác (Ctrl+Z)' : 'Hoàn tác',
      icon: <Undo2 className={`h-4 w-4 ${canUndo ? '' : 'opacity-35'}`} />,
      onClick: () => undo(slideId),
    },
    {
      label: canRedo ? 'Làm lại (Ctrl+Shift+Z)' : 'Làm lại',
      icon: <Redo2 className={`h-4 w-4 ${canRedo ? '' : 'opacity-35'}`} />,
      onClick: () => redo(slideId),
    },
    {
      label: strokesVisible ? 'Ẩn nét vẽ (H)' : 'Hiện nét vẽ (H)',
      icon: strokesVisible ? (
        <Eye className="h-4 w-4" />
      ) : (
        <EyeOff className="h-4 w-4 text-[var(--accent)]" />
      ),
      onClick: () => toggleStrokesVisible(),
    },
    {
      label: boardMode !== 'off' ? 'Xóa bảng nháp slide này' : 'Xóa nét slide này',
      icon: <Trash2 className="h-4 w-4 text-[var(--red)]" />,
      onClick: () => clearSlide(slideId),
    },
    {
      label: 'Xuất PNG kèm nét vẽ',
      icon: <Download className="h-4 w-4 text-[var(--link)]" />,
      onClick: () => exportSlidePng(stageRef.current, slideId),
    },
    {
      label: 'Đóng vẽ (D / Esc)',
      icon: <X className="h-4 w-4" />,
      onClick: () => {
        toggleDraw(false)
        toggleLaser(false)
      },
    },
  ]

  return (
    <AnimatePresence>
      {(drawActive || laserActive) && (
        <motion.div
          key="draw-inspector-wrap"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.16 }}
          className="fixed top-2.5 left-1/2 z-50 w-max max-w-[96vw] -translate-x-1/2"
        >
          <DrawInspector slideId={slideId} />
        </motion.div>
      )}
      {(drawActive || laserActive) && (
        <motion.div
          key="draw-dock-wrap"
          data-draw-toolbar="true"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 18 }}
          transition={{ duration: 0.16 }}
          style={{ bottom: bottomOffset }}
          className="pointer-events-none fixed right-0 left-0 z-40 h-[72px]"
        >
          <Dock
            items={items}
            position="bottom"
            theme="dark"
            baseItemSize={36}
            magnification={46}
            panelHeight={52}
            gap={6}
            roundness={10}
            accentColor="#f08a59"
            showLabels
            showIndicators
            className="pointer-events-auto"
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
