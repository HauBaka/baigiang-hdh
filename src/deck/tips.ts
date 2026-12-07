import { GLOSSARY } from '@/slides/v2/primer'

export interface Tip {
  name: string
  full: string
  vi: string
  src?: string
}

const t = (name: string, full: string, vi: string, src?: string): Tip => ({ name, full, vi, src })

// Mục thêm ngoài GLOSSARY: hàm, nhãn, lệnh, trường hay gặp trên slide.
const EXTRA: Tip[] = [
  t('uservec', 'Trap entry from user', 'mã asm đầu tiên chạy sau ecall: lưu thanh ghi, đổi satp và sp, nhảy vào usertrap()', 'kernel/trampoline.S'),
  t('userret', 'Return to user', 'mã asm cuối: đổi lại satp user, nạp thanh ghi từ trapframe, sret', 'kernel/trampoline.S'),
  t('trampoline', 'Trampoline page', 'trang mã map cùng VA TRAMPOLINE ở cả bảng user và bảng nhân, nên đổi satp vẫn chạy tiếp', 'kernel/trampoline.S'),
  t('usertrap', 'Trap handler from user', 'hàm C xử lý bẫy từ user: xem scause, gọi syscall() hay xử lý ngắt/lỗi', 'kernel/trap.c'),
  t('prepare_return', 'Prepare return to user', 'đặt lại stvec, điền trapframe, đặt sstatus và sepc trước khi về user', 'kernel/trap.c'),
  t('kernelvec', 'Trap entry in kernel', 'nơi CPU nhảy tới khi bẫy xảy ra lúc đang chạy mã nhân', 'kernel/kernelvec.S'),
  t('syscall', 'System call dispatcher', 'đọc a7 trong trapframe, tra bảng syscalls[], gọi hàm sys_xxx, ghi kết quả vào a0', 'kernel/syscall.c'),
  t('syscalls', 'Syscall table', 'mảng con trỏ hàm, chỉ số là số hiệu syscall', 'kernel/syscall.c'),
  t('sys_read', 'sys_read()', 'cài đặt syscall read trong nhân', 'kernel/sysfile.c'),
  t('sys_trace', 'sys_trace()', 'cài đặt syscall trace của Lab 0: ghi tracemask vào proc', 'kernel/sysproc.c'),
  t('SYS_read', 'Syscall number of read', 'số hiệu syscall read, nạp vào a7 (= 5)', 'kernel/syscall.h'),
  t('SYS_trace', 'Syscall number of trace', 'số hiệu syscall trace, nạp vào a7 (= 23)', 'kernel/syscall.h'),
  t('tracemask', 'Trace mask', 'bit n bật nghĩa là in lời gọi syscall số n', 'kernel/proc.h'),
  t('sscratch', 'Supervisor Scratch', 'thanh ghi tạm: uservec cất a0 vào đây để lấy a0 làm con trỏ tới trapframe', 'kernel/riscv.h'),
  t('sstatus', 'Supervisor Status', 'trạng thái CPU: SPP (mức trước), SIE (cho phép ngắt)', 'kernel/riscv.h'),
  t('SPP', 'Supervisor Previous Privilege', 'bit trong sstatus: sret trả về U-mode nếu bit này = 0', 'kernel/riscv.h'),
  t('epc', 'Saved user PC', 'trường trapframe lưu pc của user; usertrap() cộng 4 để bỏ qua ecall', 'kernel/proc.h'),
  t('kernel_satp', 'Kernel page table', 'trường trapframe: giá trị uservec nạp vào satp', 'kernel/proc.h'),
  t('kernel_sp', 'Kernel stack top', 'trường trapframe: giá trị uservec nạp vào sp', 'kernel/proc.h'),
  t('kernel_trap', 'usertrap address', 'trường trapframe: địa chỉ uservec nhảy tới', 'kernel/proc.h'),
  t('kernel_hartid', 'Hart ID', 'trường trapframe: số hiệu CPU, nạp lại vào tp cho cpuid()', 'kernel/proc.h'),
  t('sfence.vma', 'Fence for virtual memory', 'đồng bộ và xóa các mục dịch địa chỉ đã cache trong TLB', 'kernel/trampoline.S'),
  t('csrw', 'CSR write', 'ghi một thanh ghi điều khiển (CSR) như satp, stvec', 'kernel/trampoline.S'),
  t('jalr', 'Jump and link register', 'nhảy tới địa chỉ trong thanh ghi', 'kernel/trampoline.S'),
  t('mret', 'Machine Return', 'trả CPU từ M-mode xuống mức đã đặt trong mstatus; start() dùng để vào S-mode', 'kernel/start.c'),
  t('intr_on', 'Enable interrupts', 'bật SIE trong sstatus', 'kernel/riscv.h'),
  t('sp', 'Stack Pointer', 'đỉnh stack hiện tại'),
  t('ra', 'Return Address', 'địa chỉ quay về sau ret'),
  t('tp', 'Thread Pointer', 'xv6 giữ số hiệu CPU (hartid) ở đây'),
  t('kalloc', 'Kernel allocator', 'cấp một trang vật lý 4 KB từ danh sách trang trống', 'kernel/kalloc.c'),
  t('kfree', 'Kernel free', 'trả một trang về danh sách trang trống', 'kernel/kalloc.c'),
  t('walk', 'Page table walk', 'đi 3 tầng bảng trang Sv39 để tìm PTE của một VA', 'kernel/vm.c'),
  t('mappages', 'Map pages', 'tạo PTE ánh xạ một dải VA sang PA', 'kernel/vm.c'),
]

const REGS: [RegExp, (m: string) => Tip][] = [
  [/^a[0-7]$/, (m) => t(m, 'Argument register', m === 'a7' ? 'chứa số hiệu syscall' : m === 'a0' ? 'đối số đầu, cũng là giá trị trả về' : 'đối số hàm / syscall')],
  [/^s(?:[0-9]|1[01])$/, (m) => t(m, 'Saved register', 'hàm được gọi phải giữ nguyên')],
  [/^t[0-6]$/, (m) => t(m, 'Temporary register', 'tạm, hàm gọi không được trông chờ còn nguyên')],
]

const MAP = new Map<string, Tip>()
for (const list of Object.values(GLOSSARY))
  for (const g of list) {
    const key = g.abbr.replace(/\[\]$/, '')
    if (/^[\w.]+$/.test(key)) MAP.set(key, t(key, g.full, g.vi, g.src))
  }
for (const e of EXTRA) MAP.set(e.name, e)

export function lookupTip(word: string): Tip | undefined {
  const w = word.replace(/^\.+|\.+$/g, '').replace(/\(\)$/, '')
  const hit = MAP.get(w)
  if (hit) return hit
  for (const [re, mk] of REGS) if (re.test(w)) return mk(w)
  return undefined
}
