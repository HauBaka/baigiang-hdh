import { BookOpen, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { useDeckStore } from './deckStore'

type RefTab = 'riscv' | 'xv6' | 'bits' | 'c'

const TABS: { id: RefTab; label: string }[] = [
  { id: 'riscv', label: 'Thanh ghi & Hợp ngữ RISC-V' },
  { id: 'xv6', label: 'Hằng số & Đối chiếu hàm xv6' },
  { id: 'bits', label: 'Mặt nạ Bit & Công thức PTE' },
  { id: 'c', label: 'Kỹ thuật C trong nhân' },
]

export function ReferenceDrawer() {
  const open = useDeckStore((s) => s.refOpen)
  const toggleRef = useDeckStore((s) => s.toggleRef)
  const [tab, setTab] = useState<RefTab>('riscv')

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          data-ref-modal="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => toggleRef(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6 backdrop-blur-[2px]"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[86vh] w-full max-w-5xl flex-col overflow-hidden rounded-[8px] border border-[var(--rule-solid)] bg-[var(--paper)] text-[var(--ink)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[var(--rule)] bg-[var(--paper-2)] px-6 py-4">
              <div className="flex items-center gap-3">
                <BookOpen className="h-5 w-5 text-[var(--accent)]" />
                <div>
                  <div className="mono text-[11px] uppercase tracking-widest text-[var(--accent)]">
                    Bảng tra cứu nhanh · Phím K
                  </div>
                  <h2 className="serif text-2xl font-normal text-[var(--ink)]">
                    Nền tảng RISC-V, hằng số xv6 và phép toán hệ thống
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => toggleRef(false)}
                title="Đóng (Esc)"
                className="rounded-[6px] border border-[var(--rule)] p-1.5 text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tab bar */}
            <div className="flex flex-wrap gap-2 border-b border-[var(--rule)] bg-[var(--paper-3)] px-6 py-2.5">
              {TABS.map((t) => {
                const active = tab === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    data-ref-tab={t.id}
                    onClick={() => setTab(t.id)}
                    className={`rounded-[5px] border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--accent)]'
                        : 'border-[var(--rule)] bg-[var(--paper-2)] text-[var(--muted)] hover:border-[var(--rule-solid)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {t.label}
                  </button>
                )
              })}
            </div>

            {/* Content */}
            <div className="thin-scroll flex-1 overflow-y-auto p-6">
              {tab === 'riscv' && (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="rounded-[6px] border border-[var(--rule-solid)] bg-[var(--paper-2)] p-4">
                    <div className="mono mb-3 text-xs font-bold uppercase tracking-wider text-[var(--link)]">
                      Nhóm thanh ghi đa dụng (ABI 64-bit)
                    </div>
                    <div className="space-y-2 text-sm">
                      {[
                        ['a0..a7', 'Caller-saved', 'Truyền tối đa 8 đối số; a0 trả kết quả; a7 giữ số hiệu syscall (SYS_*)'],
                        ['s0..s11', 'Callee-saved', 'Được cất/khôi phục trong swtch.S (cùng ra, sp = 14 thanh ghi)'],
                        ['t0..t6', 'Caller-saved', 'Thanh ghi tạm, không cần cất qua swtch nhưng phải cất vào trapframe'],
                        ['ra / sp', 'Callee-saved', 'ra: địa chỉ quay về hàm gọi (hoặc forkret); sp: đỉnh stack'],
                        ['tp', 'Cố định trong nhân', 'Giữ mã lõi CPU hiện tại (hartid) dùng cho cpuid()'],
                      ].map(([reg, kind, desc]) => (
                        <div key={reg} className="rounded-[4px] border border-[var(--rule)] bg-[var(--paper-3)] px-3 py-2">
                          <div className="flex items-center justify-between">
                            <span className="mono font-bold text-[var(--accent)]">{reg}</span>
                            <span className="mono text-[11px] text-[var(--soft)]">{kind}</span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">{desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="rounded-[6px] border border-[var(--rule-solid)] bg-[var(--paper-2)] p-4">
                      <div className="mono mb-3 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                        Thanh ghi điều khiển đặc quyền (CSR S-mode)
                      </div>
                      <div className="space-y-2 text-xs">
                        {[
                          ['satp', 'Chứa PPN của bảng trang gốc cấp 2 và chế độ Sv39 (mode = 8)'],
                          ['stvec', 'Địa chỉ đích khi có bẫy/ngắt (uservec khi từ U-mode, kernelvec khi ở S-mode)'],
                          ['sepc', 'Lưu PC bị ngắt/bẫy; với ecall cần cộng +4 trước khi sret'],
                          ['scause', 'Mã nguyên nhân bẫy (8 = ecall từ U-mode, 2 = Illegal, 13/15 = Page Fault)'],
                          ['sscratch', 'Cất tạm a0 trong uservec để mượn a0 nạp địa chỉ TRAPFRAME'],
                          ['sstatus', 'Bit SPP (0=U, 1=S) quyết định mức đặc quyền sau sret; SIE bật/tắt ngắt'],
                        ].map(([csr, desc]) => (
                          <div key={csr} className="flex gap-3 rounded-[4px] border border-[var(--rule)] bg-[var(--paper-3)] px-3 py-1.5">
                            <span className="mono w-20 shrink-0 font-bold text-[var(--ink)]">{csr}</span>
                            <span className="text-[var(--muted)]">{desc}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-[6px] border border-[var(--rule-solid)] bg-[var(--paper-2)] p-4">
                      <div className="mono mb-2.5 text-xs font-bold uppercase tracking-wider text-[var(--sage)]">
                        Lệnh hợp ngữ thường gặp
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {[
                          ['ecall / sret', 'Vào S-mode / quay về U-mode'],
                          ['sd / ld', 'Ghi / đọc 8 byte (64-bit) với RAM'],
                          ['csrw / csrr', 'Ghi / đọc thanh ghi CSR'],
                          ['sfence.vma', 'Xóa mục cũ trong bộ đệm TLB'],
                          ['wfi', 'Đưa lõi CPU nghỉ chờ ngắt mới'],
                          ['li / ret', 'Nạp hằng số / nhảy về thanh ghi ra'],
                        ].map(([op, desc]) => (
                          <div key={op} className="rounded-[4px] border border-[var(--rule)] bg-[var(--paper-3)] px-2.5 py-1.5">
                            <div className="mono font-semibold text-[var(--ink)]">{op}</div>
                            <div className="mt-0.5 text-[11px] text-[var(--muted)]">{desc}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {tab === 'xv6' && (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="rounded-[6px] border border-[var(--rule-solid)] bg-[var(--paper-2)] p-4">
                    <div className="mono mb-3 text-xs font-bold uppercase tracking-wider text-[var(--link)]">
                      Hằng số cấu hình trong kernel/param.h & memlayout.h
                    </div>
                    <div className="space-y-1.5 text-xs">
                      {[
                        ['NPROC = 64', 'Số tiến trình đồng thời tối đa trong mảng proc[]'],
                        ['NOFILE = 16', 'Số file descriptor tối đa mỗi tiến trình (ofile[16])'],
                        ['NFILE = 100', 'Số struct file mở đồng thời toàn hệ thống (ftable)'],
                        ['CPUS = 3', 'Số lõi CPU giả lập mặc định trong Makefile (QEMU -smp 3)'],
                        ['PGSIZE = 4096', 'Kích thước 1 trang nhớ (4 KB = 2^12 byte)'],
                        ['MAXVA = 1L << 38', 'Đỉnh không gian địa chỉ ảo user (256 GB, chỉ số L2 tối đa 255)'],
                        ['KERNBASE = 0x80000000', 'Địa chỉ bắt đầu 128 MB RAM vật lý trên QEMU virt'],
                        ['PHYSTOP = 0x88000000', 'Đỉnh RAM vật lý (KERNBASE + 128 MB)'],
                      ].map(([k, v]) => (
                        <div key={k} className="flex items-baseline justify-between gap-4 rounded-[4px] border border-[var(--rule)] bg-[var(--paper-3)] px-3 py-1.5">
                          <span className="mono font-semibold text-[var(--accent)]">{k}</span>
                          <span className="text-right text-[var(--muted)]">{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="rounded-[6px] border border-[var(--rule-solid)] bg-[var(--paper-2)] p-4">
                      <div className="mono mb-3 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                        Đối chiếu tên syscall User và hàm nhân xv6-riscv mới
                      </div>
                      <p className="mb-2.5 text-xs text-[var(--muted)]">
                        Nhánh xv6-riscv của nhóm thêm tiền tố k cho hàm lõi trong nhân để tách biệt với vỏ đọc đối số sys_* và stub user.
                      </p>
                      <div className="space-y-1.5 font-mono text-xs">
                        {[
                          ['user: fork()', 'sys_fork() -> kfork() (kernel/proc.c)'],
                          ['user: exec()', 'sys_exec() -> kexec() (kernel/exec.c)'],
                          ['user: exit()', 'sys_exit() -> kexit() (kernel/proc.c)'],
                          ['user: wait()', 'sys_wait() -> kwait() (kernel/proc.c)'],
                          ['user: trace()', 'sys_trace() -> p->tracemask (kernel/sysproc.c)'],
                          ['user: sysinfo()', 'sys_sysinfo() -> collect_* (kernel/sysproc.c)'],
                        ].map(([u, k]) => (
                          <div key={u} className="flex items-center justify-between gap-3 rounded-[4px] border border-[var(--rule)] bg-[var(--paper-3)] px-3 py-1.5">
                            <span className="text-[var(--link)]">{u}</span>
                            <span className="text-[var(--ink)]">{k}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-[6px] border border-[var(--rule-solid)] bg-[var(--paper-2)] p-4">
                      <div className="mono mb-2.5 text-xs font-bold uppercase tracking-wider text-[var(--sage)]">
                        Thuật ngữ viết tắt
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {[
                          ['PCB', 'Process Control Block (struct proc)'],
                          ['MMU', 'Bộ dịch địa chỉ ảo sang vật lý'],
                          ['TLB', 'Bộ đệm dịch nhanh ánh xạ trang'],
                          ['PTE', 'Mục bảng trang 64-bit (Page Table Entry)'],
                          ['PPN', 'Số hiệu khung trang vật lý (44 bit)'],
                          ['ELF', 'Định dạng tệp thực thi trên fs.img'],
                        ].map(([abbr, mean]) => (
                          <div key={abbr} className="rounded-[4px] border border-[var(--rule)] bg-[var(--paper-3)] px-2.5 py-1.5">
                            <span className="mono font-bold text-[var(--ink)]">{abbr}: </span>
                            <span className="text-[var(--muted)]">{mean}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {tab === 'bits' && (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="rounded-[6px] border border-[var(--rule-solid)] bg-[var(--paper-2)] p-4">
                    <div className="mono mb-3 text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
                      Mặt nạ bit trong Lab 0 (trace) & Lab 2 (pgaccess)
                    </div>
                    <div className="space-y-2.5 text-xs">
                      {[
                        ['1 << SYS_read = 1 << 5 = 32', 'Bật duy nhất bit 5 (0b0010_0000) để lọc syscall read'],
                        ['2147483647 = 0x7fffffff', '31 bit thấp (bit 0..30) đều bằng 1 -> theo dõi toàn bộ syscall'],
                        ['(1U << num) & p->tracemask', 'Phép AND khác 0 khi bit vị trí num đang bật'],
                        ['mask |= 1UL << i', 'Dùng 1UL (64-bit) tránh tràn khi i từ 31 đến 63 trong pgaccess'],
                        ['*pte &= ~PTE_A', 'Đảo bit PTE_A (bit 6) rồi AND để xóa riêng cờ A, giữ nguyên các cờ khác'],
                        ['0x80000005', 'Bit 0 (=1), bit 2 (=4) và bit 31 (=0x80000000) bật trong pgaccesstest'],
                      ].map(([expr, desc]) => (
                        <div key={expr} className="rounded-[4px] border border-[var(--rule)] bg-[var(--paper-3)] px-3 py-2">
                          <div className="mono font-bold text-[var(--ink)]">{expr}</div>
                          <div className="mt-0.5 text-[var(--muted)]">{desc}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-[6px] border border-[var(--rule-solid)] bg-[var(--paper-2)] p-4">
                    <div className="mono mb-3 text-xs font-bold uppercase tracking-wider text-[var(--link)]">
                      Công thức dịch địa chỉ Sv39 trong kernel/riscv.h
                    </div>
                    <div className="space-y-2.5 text-xs">
                      {[
                        ['PX(level, va) = (va >> (12 + 9*level)) & 0x1ff', 'Cắt đúng 9 bit chỉ số (0..511) cho tầng L2 (2), L1 (1), L0 (0)'],
                        ['PA2PTE(pa) = ((uint64)pa >> 12) << 10', 'Bỏ 12 bit offset luôn bằng 0, đẩy PPN sang bit 10..53 nhường 10 bit cờ'],
                        ['PTE2PA(pte) = (pte >> 10) << 12', 'Xóa 10 bit cờ thấp, phục hồi địa chỉ khung trang căn lề 4 KB'],
                        ['PGROUNDDOWN(a) = a & ~(PGSIZE - 1)', 'Xóa 12 bit thấp (0xfff) để lùi về đầu trang 4 KB'],
                        ['0x3fffffe000 (TRAPFRAME)', 'L2 = 255, L1 = 511, L0 = 510, offset = 0x000'],
                        ['0x3ffffff000 (TRAMPOLINE)', 'L2 = 255, L1 = 511, L0 = 511, offset = 0x000'],
                      ].map(([expr, desc]) => (
                        <div key={expr} className="rounded-[4px] border border-[var(--rule)] bg-[var(--paper-3)] px-3 py-2">
                          <div className="mono font-bold text-[var(--ink)]">{expr}</div>
                          <div className="mt-0.5 text-[var(--muted)]">{desc}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {tab === 'c' && (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {[
                    [
                      'Khởi tạo mảng theo chỉ số: [SYS_trace] = sys_trace',
                      'Cú pháp C99 (designated initializer) gán trực tiếp phần tử tại chỉ số SYS_trace (23), không phụ thuộc thứ tự khai báo và tự điền 0 cho ô trống.',
                    ],
                    [
                      'Ép con trỏ sang số nguyên: (uint64)f',
                      'Trong struct fileinfo, trường id lưu địa chỉ bộ nhớ nhân của struct file làm mã định danh duy nhất mà không để user giải tham chiếu con trỏ nhân.',
                    ],
                    [
                      'Căn lề bộ nhớ (struct alignment padding)',
                      'Trường uint64 đầu tiên trong fileinfo yêu cầu căn lề 8 byte. Lab 1 có 2 biến int (8 B) nên tổng 34,952 B; Lab 2 thêm int free_ram (12 B) buộc trình biên dịch chèn 4 B padding thành 16 B -> tổng 34,960 B.',
                    ],
                    [
                      'Các phân vùng nhớ: .text, .data, .bss, stack, heap',
                      'static struct sysinfo sysinfo_buf nằm trong vùng .bss toàn cục (khởi tạo 0), tránh đặt 35 KB lên kernel stack vốn chỉ rộng đúng 1 trang 4,096 B.',
                    ],
                    [
                      'Từ khóa volatile và rào cản ::: "memory"',
                      'volatile buộc trình biên dịch luôn phát lệnh đọc/ghi RAM thật (tránh tối ưu hóa xóa mất lệnh chạm trang trong pgaccesstest). Rào cản "memory" trong sfence_vma cấm đảo thứ tự ghi *pte ra sau lệnh xóa TLB.',
                    ],
                    [
                      'Thứ tự byte Little-Endian trên RISC-V',
                      'Số uint64 lưu byte thấp (bit 0..7) tại địa chỉ thấp nhất. Nhờ vậy copyout(..., (char *)&mask, (pages + 7) / 8) lấy đúng các bit của những trang đầu tiên.',
                    ],
                  ].map(([title, desc]) => (
                    <div key={title} className="rounded-[6px] border border-[var(--rule-solid)] bg-[var(--paper-2)] p-4">
                      <div className="mono text-sm font-bold text-[var(--accent)]">{title}</div>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{desc}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
