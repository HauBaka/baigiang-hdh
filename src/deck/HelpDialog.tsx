import { X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useDeckStore } from './deckStore'

const SHORTCUTS: { group: string; items: [string, string][] }[] = [
  {
    group: 'Điều hướng',
    items: [
      ['Right / Space / PageDown', 'Chạy tiếp sang chặng kế hoặc slide sau'],
      ['Left / PageUp', 'Quay lại chặng trước hoặc slide trước'],
      ['R', 'Chạy lại hoạt cảnh của chặng hiện tại'],
      ['Shift + Right / Left', 'Nhảy thẳng sang slide sau / trước'],
      ['Home / End', 'Về slide đầu / cuối'],
      ['0..9 + Enter', 'Nhảy tới số thứ tự slide'],
    ],
  },
  {
    group: 'Trình chiếu',
    items: [
      ['O', 'Mở / đóng lưới tổng quan (Overview)'],
      ['M', 'Mở / đóng mục lục bên trái'],
      ['K', 'Mở bảng tra cứu nhanh RISC-V, hằng số xv6 & công thức PTE'],
      ['N', 'Thu / mở ngăn ghi chú và câu hỏi vấn đáp'],
      ['P', 'Mở cửa sổ Presenter (đồng bộ hai chiều)'],
      ['F', 'Toàn màn hình'],
      ['B', 'Màn hình đen tạm dừng'],
      ['Shift + R', 'Đặt lại đồng hồ'],
      ['?', 'Mở / đóng bảng phím tắt'],
    ],
  },
  {
    group: 'Vẽ trên slide (khi bật D)',
    items: [
      ['D / L / H', 'Bật vẽ · Bật con trỏ laser · Ẩn/hiện nét vẽ'],
      ['V / 1..9 / E / S', 'Chọn · Bút..Thẻ nháp · Tẩy · Đèn chiếu'],
      ['W / Shift kéo', 'Bật Bảng nháp riêng · Khóa góc 45°, vuông, tròn'],
      ['Ctrl + Z / Shift + Z', 'Hoàn tác / Làm lại riêng cho từng slide & bảng nháp'],
      ['Ctrl + D / Delete', 'Nhân bản / Xóa đối tượng đang chọn'],
      ['Esc', 'Tắt đèn chiếu · Đóng bảng · Thoát vẽ'],
    ],
  },
]

export function HelpDialog() {
  const open = useDeckStore((s) => s.helpOpen)
  const toggleHelp = useDeckStore((s) => s.toggleHelp)

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => toggleHelp(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl rounded-[8px] border border-[var(--rule-solid)] bg-[var(--paper)] p-6 text-[var(--ink)]"
          >
            <div className="mb-5 flex items-center justify-between border-b border-[var(--rule)] pb-3">
              <div>
                <div className="mono text-xs uppercase tracking-widest text-[var(--accent)]">
                  Phím tắt
                </div>
                <h2 className="serif mt-0.5 text-2xl font-normal text-[var(--ink)]">
                  Điều khiển buổi vấn đáp
                </h2>
              </div>
              <button
                type="button"
                onClick={() => toggleHelp(false)}
                className="rounded-[6px] border border-[var(--rule)] p-1.5 text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {SHORTCUTS.map((sec) => (
                <div key={sec.group} className={sec.group === 'Vẽ trên slide' ? 'md:col-span-2' : ''}>
                  <div className="mono mb-2 text-[11px] uppercase tracking-widest text-[var(--soft)]">
                    {sec.group}
                  </div>
                  <div className="space-y-1.5">
                    {sec.items.map(([k, desc]) => (
                      <div
                        key={k}
                        className="flex items-center justify-between gap-4 rounded-[4px] border border-[var(--rule)] bg-[var(--paper-2)] px-3 py-1.5 text-sm"
                      >
                        <kbd className="mono shrink-0 rounded-[4px] border border-[var(--rule-solid)] bg-[var(--paper-3)] px-2 py-0.5 text-xs text-[var(--accent)]">
                          {k}
                        </kbd>
                        <span className="text-right text-xs text-[var(--muted)]">{desc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
