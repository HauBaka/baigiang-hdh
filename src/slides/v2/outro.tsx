// Tổng quan xv6, slide nối trapframe/context và dòng đời một lệnh xuyên 3 lab.
import { T } from '@/diagram/tokens'
import { Arrow, Col, Row, Seq, slide, Struct, Zone, type SeqActor, type SeqMsg } from '@/viz/kit'

const KR = '#e88fb0'

export const ARCH = slide({
  id: 'intro-arch',
  section: 'intro',
  phase: 'xv6',
  title: 'xv6 chạy trên máy ảo QEMU',
  zoom: 1.3,
  labels: ['1. Máy ảo', '2. Ổ đĩa fs.img', '3. Hai tầng phần mềm', '4. Nhân gồm gì'],
  say: [
    'xv6 chạy trên QEMU: 3 lõi RISC-V, 128 MB RAM, một ổ đĩa ảo và cổng UART làm màn hình.',
    'Các chương trình user (sh, grep, trace...) được mkfs đóng gói thành ảnh đĩa fs.img.',
    'Chương trình chạy ở U-mode. Muốn nhờ nhân thì ecall. Nhân chạy ở S-mode.',
    'Ba phần của nhân ứng với ba lab: syscall và trap (Lab 0), tiến trình và file (Lab 1), bộ nhớ (Lab 2).',
  ],
  notes: [
    'QEMU virt: CPUS = 3 hart, RAM 128 MB từ 0x80000000 tới 0x88000000, ổ đĩa virtio đọc ảnh fs.img, UART0 làm console.',
    'mkfs đóng gói các chương trình user (_sh, _grep, _trace...) thành fs.img lúc make.',
  ],
  body: (s) =>
    s === 0 ? (
      <Zone title="QEMU · virt · RISC-V 64-bit" tone={T.muted}>
        <Row gap={22}>
          <Struct kind="cpu" name="CPU" w={190}><p className="text-[16px]">3 lõi (hart 0, 1, 2)</p></Struct>
          <Struct kind="mem" name="RAM" w={190}><p className="text-[16px]">128 MB</p></Struct>
          <Struct kind="disk" name="ổ đĩa ảo" w={190}><p className="text-[16px]">virtio: fs.img</p></Struct>
          <Struct kind="term" name="UART" w={190}><p className="text-[16px]">console</p></Struct>
        </Row>
      </Zone>
    ) : s === 1 ? (
      <Row gap={14}>
        <Struct kind="ufn" name="user/*.c" w={230}><p className="text-[16px]">sh, grep, trace...</p></Struct>
        <Arrow why="mkfs đóng gói" tone={T.accent} active len={110} />
        <Struct kind="disk" name="fs.img" w={200} hot><p className="text-[16px]">ảnh đĩa</p></Struct>
        <Arrow why="virtio đọc" tone={T.accent} len={100} />
        <Struct kind="kfn" name="nhân xv6" w={200}><p className="text-[16px]">chạy chúng</p></Struct>
      </Row>
    ) : s === 2 ? (
      <Col gap={6}>
        <Zone title="U-MODE · user/" tone={T.link}>
          <p className="text-[18px]">sh · grep · trace · mọi chương trình</p>
        </Zone>
        <Row gap={60}>
          <Arrow dir="up" why="ecall: xin nhân" tone={T.accent} active len={46} />
          <Arrow dir="down" why="sret: trả quyền" tone={T.sage} active len={46} />
        </Row>
        <Zone title="S-MODE · kernel/" tone={KR}>
          <p className="text-[18px]">quản lý CPU, RAM, file, thiết bị</p>
        </Zone>
      </Col>
    ) : (
      <Row gap={22} className="items-stretch">
        <Struct kind="kfn" name="syscall + trap" w={250}><p className="text-[17px]">vào / ra nhân</p><p className="mono mt-2 text-[14px]" style={{ color: T.accent }}>Lab 0</p></Struct>
        <Struct kind="proc" name="proc[ ] + file" w={250}><p className="text-[17px]">tiến trình, lập lịch, ofile, ftable</p><p className="mono mt-2 text-[14px]" style={{ color: T.accent }}>Lab 1</p></Struct>
        <Struct kind="pt" name="kalloc + bảng trang" w={250}><p className="text-[17px]">RAM trống, Sv39</p><p className="mono mt-2 text-[14px]" style={{ color: T.accent }}>Lab 2</p></Struct>
      </Row>
    ),
})

/* ------------------------------------------------------------------ */
const BR_ACTORS: SeqActor[] = [
  { id: 'ua', kind: 'ufn', name: 'User A', sub: 'U-mode' },
  { id: 'ka', kind: 'kfn', name: 'Nhân A', sub: 'kernel stack của A' },
  { id: 'sc', kind: 'cpu', name: 'scheduler', sub: 'context của hart' },
  { id: 'kb', kind: 'kfn', name: 'Nhân B', sub: 'kernel stack của B' },
  { id: 'ub', kind: 'ufn', name: 'User B', sub: 'U-mode' },
]
const BR_MSGS: SeqMsg[] = [
  { from: 'ua', to: 'ka', text: 'ecall / ngắt: cất 31 thanh ghi', why: 'vào trapframe của A (Lab 0)', tone: T.accent },
  { from: 'ka', to: 'sc', text: 'swtch: cất 14 thanh ghi', why: 'vào context của A (Lab 1)', tone: KR },
  { from: 'sc', to: 'kb', text: 'swtch: nạp 14 thanh ghi', why: 'từ context của B', tone: KR },
  { from: 'kb', to: 'ub', text: 'userret + sret: nạp 31 thanh ghi', why: 'từ trapframe của B', tone: T.sage },
]
export const BRIDGE = slide({
  id: 'lab1-bridge-context',
  section: 'lab1',
  phase: 'xv6',
  title: 'Nối Lab 0 và Lab 1: hai lần cất thanh ghi',
  zoom: 1.2,
  labels: ['1. Vào nhân: trapframe', '2. Rời A: context', '3. Vào B: context', '4. Về user: trapframe'],
  say: [
    'Vào nhân cất 31 thanh ghi của user vào trapframe. Đây là phần của Lab 0.',
    'Khi nhân nhường CPU, swtch cất 14 thanh ghi của chính nhân vào context. Đây là phần của Lab 1.',
    'swtch nạp 14 thanh ghi của B từ context B.',
    'Cuối cùng userret nạp 31 thanh ghi user của B từ trapframe B rồi sret.',
  ],
  notes: [
    'Hai chỗ cất thanh ghi khác nhau: trapframe (31 thanh ghi user, do trampoline.S cất) và context (14 thanh ghi nhân: ra, sp, s0-s11, do swtch.S cất). Không mâu thuẫn: mỗi cái phục vụ một ranh giới khác nhau.',
  ],
  body: (s) => <Seq actors={BR_ACTORS} msgs={BR_MSGS} upto={s + 1} rowH={70} width={1060} />,
})

/* ------------------------------------------------------------------ */
const LF_ACTORS: SeqActor[] = [
  { id: 'sh', kind: 'proc', name: 'sh', sub: 'tracemask 0' },
  { id: 'k', kind: 'kfn', name: 'Nhân', sub: 'syscall()' },
  { id: 'g', kind: 'proc', name: 'grep', sub: 'tracemask 32' },
  { id: 'ft', kind: 'file', name: 'ftable', sub: 'struct file' },
  { id: 'pt', kind: 'pt', name: 'Bảng trang', sub: 'PTE_A' },
]
const LF_MSGS: SeqMsg[] = [
  { from: 'sh', to: 'k', text: 'fork()', why: 'Lab 1: kfork chép ofile (ref cộng 1) và tracemask', tone: T.accent },
  { from: 'k', to: 'g', text: 'trace(32)', why: 'Lab 0: ghi tracemask = 32 cho tiến trình con', tone: KR },
  { from: 'g', to: 'k', text: 'exec(grep)', why: 'Lab 2: dựng bảng trang mới; tracemask giữ nguyên', tone: T.accent },
  { from: 'g', to: 'k', text: 'open("README")', why: 'Lab 1: filealloc + fdalloc, mask không có bit open: im lặng', tone: T.accent },
  { from: 'k', to: 'ft', text: 'struct file: ref = 1', why: 'Lab 1: cấp ở ftable', tone: KR },
  { from: 'g', to: 'k', text: 'read(3, buf, 1023)', why: 'Lab 0: bit 5 bật nên in "syscall read -> 1023"', tone: T.accent },
  { from: 'k', to: 'pt', text: 'copyout vào buf', why: 'Lab 2: qua bảng trang user; phần cứng bật PTE_A', tone: KR },
  { from: 'g', to: 'sh', text: 'exit; sh wait()', why: 'Lab 1: ZOMBIE rồi freeproc, tracemask về 0', tone: T.sage, ret: true },
]
export const LIFELINE = slide({
  id: 'outro-lifeline',
  section: 'outro',
  phase: 'verify',
  title: 'Một lệnh đi qua cả ba lab',
  subtitle: 'trace 32 grep hello README',
  zoom: 1.1,
  labels: LF_MSGS.map((_, i) => `${i + 1}`),
  say: LF_MSGS.map((m) => m.why ?? ''),
  notes: [
    'Slide tổng kết: cùng một lệnh dùng cả ba lab. fork và open thuộc Lab 1 (file, process), trace và read thuộc Lab 0 (syscall), exec và copyout thuộc Lab 2 (bảng trang).',
  ],
  body: (s) => <Seq actors={LF_ACTORS} msgs={LF_MSGS} upto={s + 1} rowH={52} width={1100} />,
})
