// Lab 1: sysinfo. Hai nửa: "To investigate" (file + process) rồi "To implement" (sysinfo).
import { motion } from 'motion/react'
import { T } from '@/diagram/tokens'
import { LAB1_SLIDES } from '../lab1/Lab1Slides'
import { INV_CMP, INV_FORK, INV_OFILE, INV_OPEN, INV_PROC, INV_SCHED, OVERVIEW } from './investigate'
import { SOL_FILES, SOL_OVERVIEW, SOL_PLUMBING, SOL_PROCS, SOL_SYSCALL } from './lab1sol'
import {
  alpha,
  Arrow,
  C,
  Cells,
  Chip,
  CodeBox,
  Col,
  KIND,
  Logo,
  Row,
  Seq,
  slide,
  Struct,
  Terms,
  Term,
  Zone,
  type SeqActor,
  type SeqMsg,
} from '@/viz/kit'

const KR = '#e88fb0'

/* ------------------------------------------------------------------ */
/* FdMap: bảng fd (ofile[]) nối sang bảng chung ftable                  */
/* ------------------------------------------------------------------ */
interface FdRow {
  fd: number
  to: number
}
interface Entry {
  label: string
  ref: number
}
function FdMap({
  left,
  right,
  entries,
  hotEntries = [],
  hotLeft = [],
  leftTitle = 'ofile[ ] của cha',
  rightTitle = 'ofile[ ] của con',
}: {
  left: FdRow[]
  right?: FdRow[]
  entries: Entry[]
  hotEntries?: number[]
  hotLeft?: number[]
  leftTitle?: string
  rightTitle?: string
}) {
  const rowH = 46
  const entH = 82
  const top = 46
  const colW = 150
  const entW = 230
  const W = right ? 860 : 600
  const H = top + Math.max(left.length * rowH, entries.length * entH) + 8
  const ex = (W - entW) / 2
  const af = KIND.array.c
  const ff = KIND.file.c
  const yL = (i: number) => top + i * rowH + rowH / 2
  const yE = (j: number) => top + j * entH + entH / 2
  const col = (rows: FdRow[], x: number, side: 'l' | 'r', title: string, hots: number[]) => (
    <>
      <div className="absolute flex items-center gap-2" style={{ left: x, top: 0 }}>
        <Logo kind="array" size={22} />
        <span className="mono text-[14px] font-semibold" style={{ color: af }}>
          {title}
        </span>
      </div>
      {rows.map((r, i) => (
        <motion.div
          key={`${side}${r.fd}`}
          className="mono absolute flex items-center justify-center rounded-[6px] text-[16px]"
          style={{ left: x, top: top + i * rowH, width: colW, height: rowH - 6, border: `1.5px solid ${alpha(af, 0.6)}` }}
          initial={{ opacity: 0, x: side === 'l' ? -10 : 10 }}
          animate={{ opacity: 1, x: 0, backgroundColor: alpha(af, hots.includes(r.fd) ? 0.4 : 0.1) }}
        >
          fd {r.fd}
        </motion.div>
      ))}
    </>
  )
  return (
    <div className="relative" style={{ width: W, height: H }}>
      <svg className="absolute inset-0" width={W} height={H}>
        {left.map((r, i) => (
          <motion.path
            key={`pl${r.fd}`}
            d={`M ${colW} ${yL(i)} C ${colW + 70} ${yL(i)}, ${ex - 70} ${yE(r.to)}, ${ex} ${yE(r.to)}`}
            fill="none"
            stroke={hotLeft.includes(r.fd) ? T.accent : alpha(af, 0.7)}
            strokeWidth={hotLeft.includes(r.fd) ? 3 : 1.8}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5 }}
          />
        ))}
        {right?.map((r, i) => (
          <motion.path
            key={`pr${r.fd}`}
            d={`M ${W - colW} ${yL(i)} C ${W - colW - 70} ${yL(i)}, ${ex + entW + 70} ${yE(r.to)}, ${ex + entW} ${yE(r.to)}`}
            fill="none"
            stroke={T.accent}
            strokeWidth={1.8}
            strokeDasharray="6 4"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          />
        ))}
      </svg>
      {col(left, 0, 'l', leftTitle, hotLeft)}
      {right && col(right, W - colW, 'r', rightTitle, [])}
      {entries.map((e, j) => (
        <div key={e.label} className="absolute" style={{ left: ex, top: top + j * entH, width: entW }}>
          <Struct kind="file" name={e.label} hot={hotEntries.includes(j)} pad>
            <div className="mono text-[18px]">
              ref = <span style={{ color: hotEntries.includes(j) ? T.accent : T.ink, fontWeight: 700 }}>{e.ref}</span>
            </div>
          </Struct>
        </div>
      ))}
      <div className="absolute flex items-center gap-2" style={{ left: ex, top: 0 }}>
        <Logo kind="file" size={22} />
        <span className="mono text-[14px] font-semibold" style={{ color: ff }}>
          ftable.file[ ] (chung)
        </span>
      </div>
    </div>
  )
}

const pill = (label: string, tone: string, on?: boolean) => (
  <span
    key={label}
    className="mono rounded-full border px-3 py-1 text-[15px] font-semibold"
    style={{ color: tone, borderColor: alpha(tone, on ? 1 : 0.5), background: alpha(tone, on ? 0.25 : 0.08) }}
  >
    {label}
  </span>
)

/* ------------------------------------------------------------------ */
/* Thuật ngữ Lab 1                                                     */
/* ------------------------------------------------------------------ */
const TERMS = slide({
  id: 'lab1-terms',
  section: 'lab1',
  title: 'Lab 1: những thuật ngữ cần nhớ',
  zoom: 1.15,
  labels: ['1. File', '2. Tiến trình', '3. Đồng bộ và sysinfo'],
  notes: [
    'Lab 1 gồm hai nửa: To investigate (ofile[], ftable, open, dup/fork, các trường của proc, fork, scheduler) và To implement (sysinfo).',
  ],
  body: (s) => (
    <div className="w-[1080px]">
      <Terms
        items={
          s === 0
            ? [
                { abbr: 'ofile[ ]', full: 'Open files of a process', vi: 'bảng riêng, NOFILE = 16 ô con trỏ struct file', src: 'kernel/proc.h' },
                { abbr: 'ftable', full: 'File table', vi: 'bảng chung hệ thống, NFILE = 100 struct file', src: 'kernel/file.c' },
                { abbr: 'struct file', full: 'Open file description', vi: 'loại, quyền, offset, ref', src: 'kernel/file.h' },
                { abbr: 'ref', full: 'Reference count', vi: 'số fd (của mọi tiến trình) trỏ tới struct file', src: 'kernel/file.h' },
                { abbr: 'FD_INODE', full: 'File kind: inode', vi: 'còn FD_PIPE là ống, FD_DEVICE là thiết bị (console)', src: 'kernel/file.h' },
                { abbr: 'dup(fd)', full: 'Duplicate fd', vi: 'thêm một fd cùng trỏ struct file đó', src: 'user/user.h' },
              ]
            : s === 1
              ? [
                  { abbr: 'proc[ ]', full: 'Process table', vi: 'NPROC = 64 ô, mỗi ô một struct proc', src: 'kernel/proc.c' },
                  { abbr: 'state', full: 'Process state', vi: 'UNUSED, USED, SLEEPING, RUNNABLE, RUNNING, ZOMBIE', src: 'kernel/proc.h' },
                  { abbr: 'hart', full: 'Hardware thread', vi: 'một lõi CPU; xv6 chạy 3 hart (CPUS = 3)', src: 'Makefile' },
                  { abbr: 'context', full: 'Kernel context', vi: '14 thanh ghi (ra, sp, s0-s11) cất khi chuyển tiến trình', src: 'kernel/proc.h' },
                  { abbr: 'swtch()', full: 'Switch context', vi: 'hàm hợp ngữ hoán đổi hai context', src: 'kernel/swtch.S' },
                  { abbr: 'scheduler()', full: 'Scheduler', vi: 'vòng lặp mỗi hart: chọn tiến trình RUNNABLE', src: 'kernel/proc.c' },
                ]
              : [
                  { abbr: 'spinlock', full: 'Spin lock', vi: 'khóa xoay chờ, tắt ngắt; cho đoạn rất ngắn', src: 'kernel/spinlock.c' },
                  { abbr: 'sleeplock', full: 'Sleep lock', vi: 'khóa ngủ, giữ được lâu', src: 'kernel/sleeplock.c' },
                  { abbr: 'copyout()', full: 'Copy to user', vi: 'chép dữ liệu từ nhân sang địa chỉ ảo của user', src: 'kernel/vm.c' },
                  { abbr: 'struct sysinfo', full: 'System info', vi: 'kết quả syscall sysinfo: danh sách file và tiến trình', src: 'kernel/sysinfo.h' },
                  { abbr: 'nsched', full: 'Scheduling count', vi: 'số lần tiến trình được chọn chạy; trường mới của proc', src: 'kernel/proc.h' },
                ]
        }
      />
    </div>
  ),
})

/* ------------------------------------------------------------------ */
/* A1. Bài toán file                                                   */
/* ------------------------------------------------------------------ */
const FILE_PROB = slide({
  id: 'lab1-file-problem',
  section: 'lab1',
  phase: 'problem',
  title: 'Bài toán (1): hai bảng file của xv6',
  zoom: 1.2,
  labels: ['1. Bảng riêng và bảng chung', '2. fd 0, 1, 2 là gì', '3. Đề hỏi gì'],
  say: [
    'Mỗi tiến trình có ofile[16], đánh số fd từ 0. Nhân có một ftable[100] chung cho cả hệ thống.',
    'init mở console làm fd 0, rồi dup hai lần ra fd 1 và 2. Cả ba trỏ về cùng một struct file.',
    'Đề (To investigate) hỏi: open tạo gì, dup và fork khác nhau chỗ nào, ref đếm cái gì.',
  ],
  notes: [
    'To investigate của đề: field ofile[] của struct proc và file[] của ftable; trace syscall open; so sánh fd trong open(), dup(), fork().',
    'Lúc khởi động, init mở console làm fd 0 rồi dup(0) hai lần cho fd 1 và 2; sau khi fork, sh và sysinfotest cũng giữ ba fd này nên console có ref = 9 (3 tiến trình x 3 fd).',
    'pipe(p) cấp hai struct file riêng (đầu đọc và đầu ghi) nối vào một struct pipe 512 byte.',
  ],
  body: (s) =>
    s === 2 ? (
      <Col gap={14}>
        {['open() tạo ra gì trong hai bảng?', 'dup(fd) và fork() chia sẻ gì với nhau?', 'ref đếm số fd hay số tiến trình?'].map((q, i) => (
          <motion.div
            key={q}
            className="rounded-[10px] border px-6 py-3 text-[22px]"
            style={{ borderColor: T.accent, background: alpha(T.accent, 0.08) }}
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.15 }}
          >
            {i + 1}. {q}
          </motion.div>
        ))}
      </Col>
    ) : (
      <FdMap
        left={s === 0 ? [{ fd: 0, to: 0 }] : [{ fd: 0, to: 0 }, { fd: 1, to: 0 }, { fd: 2, to: 0 }]}
        entries={[{ label: 'console', ref: s === 0 ? 1 : 3 }]}
        hotEntries={[0]}
        leftTitle="ofile[ ] của init"
      />
    ),
})

/* ------------------------------------------------------------------ */
/* A2. open() đi qua đâu                                               */
/* ------------------------------------------------------------------ */
const OPEN_ACTORS: SeqActor[] = [
  { id: 'u', kind: 'proc', name: 'Tiến trình', sub: 'open("a.txt")' },
  { id: 'open', kind: 'kfn', name: 'sys_open()', sub: 'sysfile.c' },
  { id: 'fs', kind: 'disk', name: 'Hệ file', sub: 'namei, inode' },
  { id: 'ft', kind: 'file', name: 'ftable', sub: 'filealloc()' },
  { id: 'of', kind: 'array', name: 'ofile[ ]', sub: 'fdalloc()' },
]
const OPEN_MSGS: SeqMsg[] = [
  { from: 'u', to: 'open', text: 'open("a.txt", O_RDONLY)', why: 'syscall, đối số lấy bằng argstr/argint', tone: T.accent },
  { from: 'open', to: 'fs', text: 'begin_op, namei("a.txt")', why: 'mở giao dịch log, tìm inode theo tên', tone: KR },
  { from: 'fs', to: 'open', text: 'ip (inode), ilock(ip)', why: 'khóa ngủ bảo vệ nội dung inode', tone: KR, ret: true },
  { from: 'open', to: 'ft', text: 'filealloc()', why: 'chiếm một struct file trống, ref = 1', tone: KR },
  { from: 'open', to: 'of', text: 'fdalloc(f)', why: 'gắn vào ô trống nhỏ nhất của ofile[]', tone: KR },
  { from: 'open', to: 'u', text: 'trả về fd', why: 'điền type, off = 0, quyền; iunlock; end_op', tone: T.sage, ret: true },
]
const OPEN = slide({
  id: 'lab1-xv6-open',
  section: 'lab1',
  phase: 'xv6',
  title: 'xv6 có sẵn: open() đi qua những đâu',
  zoom: 1.2,
  labels: ['1. Gọi open', '2. Tìm inode', '3. Khóa inode', '4. Lấy struct file', '5. Lấy fd', '6. Trả fd'],
  say: [
    'Tiến trình gọi open. Syscall đi vào sys_open() trong nhân.',
    'sys_open() mở giao dịch log rồi dùng namei() tìm inode của file theo tên.',
    'Khóa inode lại để đọc thông tin file an toàn.',
    'filealloc() lấy một ô trống trong ftable. ref bắt đầu bằng 1.',
    'fdalloc() gắn ô đó vào chỗ trống đầu tiên của ofile[].',
    'Điền offset = 0, quyền đọc/ghi, mở khóa, đóng giao dịch, rồi trả fd.',
  ],
  notes: [
    'sys_open(): begin_op()/end_op() bao giao dịch nhật ký; namei() hoặc create() trả inode; ilock() giữ sleeplock của inode (khác với ip->ref).',
    'filealloc() tìm struct file có ref == 0 trong ftable và đặt ref = 1; fdalloc() chọn ô NULL đầu tiên trong p->ofile[].',
    'Cuối cùng gán f->type, f->off = 0, f->ip, f->readable, f->writable; iunlock(ip); end_op(); return fd.',
  ],
  body: (s) => <Seq actors={OPEN_ACTORS} msgs={OPEN_MSGS} upto={s + 1} rowH={58} width={1060} />,
})

/* ------------------------------------------------------------------ */
/* A3. open x2 / dup / fork                                            */
/* ------------------------------------------------------------------ */
const E0 = { label: 'console', ref: 3 }
const DUPFORK = slide({
  id: 'lab1-xv6-dup-fork',
  section: 'lab1',
  phase: 'xv6',
  title: 'xv6 có sẵn: open hai lần, dup và fork khác nhau thế nào',
  zoom: 1.15,
  labels: ['1. open hai lần', '2. dup(3)', '3. fork'],
  say: [
    'open hai lần cho hai struct file riêng. Mỗi cái có offset riêng, ref = 1.',
    'dup(3) chỉ thêm fd 5 trỏ cùng struct file với fd 3. Không tạo struct file mới, ref = 2.',
    'fork chép cả 6 fd sang con. Mỗi struct file được cộng thêm số fd của cha đang trỏ tới nó.',
  ],
  notes: [
    'open() hai lần gọi filealloc() hai lần: hai struct file, mỗi cái ref = 1, offset độc lập.',
    'sys_dup(fd): lấy f = p->ofile[fd], fdalloc(f) cấp fd mới, filedup(f) tăng ref; số tiến trình giữ file vẫn là 1.',
    'kfork(): với mỗi p->ofile[i] khác NULL, np->ofile[i] = filedup(p->ofile[i]). Cha có 6 fd nên console (3 fd) tăng 3, a.txt thứ nhất (2 fd: fd 3 và 5) tăng 2, a.txt thứ hai (1 fd) tăng 1.',
    'Bất biến: f->ref >= số tiến trình giữ file; bằng nhau chỉ khi mỗi tiến trình giữ đúng một fd tới file đó.',
  ],
  body: (s) => {
    const base: FdRow[] = [
      { fd: 0, to: 0 },
      { fd: 1, to: 0 },
      { fd: 2, to: 0 },
      { fd: 3, to: 1 },
      { fd: 4, to: 2 },
    ]
    if (s === 0)
      return (
        <FdMap
          left={base}
          entries={[E0, { label: 'a.txt (lần 1)', ref: 1 }, { label: 'a.txt (lần 2)', ref: 1 }]}
          hotEntries={[1, 2]}
          hotLeft={[3, 4]}
        />
      )
    const parent = [...base, { fd: 5, to: 1 }]
    if (s === 1)
      return (
        <FdMap
          left={parent}
          entries={[E0, { label: 'a.txt (lần 1)', ref: 2 }, { label: 'a.txt (lần 2)', ref: 1 }]}
          hotEntries={[1]}
          hotLeft={[3, 5]}
        />
      )
    return (
      <FdMap
        left={parent}
        right={parent}
        entries={[
          { label: 'console', ref: 6 },
          { label: 'a.txt (lần 1)', ref: 4 },
          { label: 'a.txt (lần 2)', ref: 2 },
        ]}
        hotEntries={[0, 1, 2]}
      />
    )
  },
})

/* ------------------------------------------------------------------ */
/* B1. Bài toán process                                                */
/* ------------------------------------------------------------------ */
const PROC_PROB = slide({
  id: 'lab1-proc-problem',
  section: 'lab1',
  phase: 'problem',
  title: 'Bài toán (2): nhiều CPU cùng chọn tiến trình',
  zoom: 1.2,
  labels: ['1. Hart 0 khởi động', '2. Ba hart cùng chạy', '3. Đề hỏi gì'],
  say: [
    'Hart 0 khởi tạo nhân (procinit, userinit...). Hart 1 và 2 đợi cờ started.',
    'Sau đó cả ba hart chạy scheduler(), cùng quét một mảng proc[64]. Mỗi ô có khóa p->lock riêng.',
    'Đề hỏi các trường pid, state, context; luồng fork; và scheduler, sched, yield. Phần làm: đếm số lần mỗi tiến trình được chạy.',
  ],
  notes: [
    'main.c: hart 0 chạy procinit(), sysinfoinit(), userinit(), rồi started = 1; hart 1, 2 chờ started, rồi bật phân trang và vector ngắt.',
    'Cuối main() cả ba hart vào scheduler() và quét chung proc[NPROC] với p->lock bảo vệ từng ô.',
  ],
  body: (s) => (
    <Col gap={26}>
      <Row gap={30}>
        {[0, 1, 2].map((h) => (
          <Struct key={h} kind="cpu" name={`hart ${h}`} w={230} hot={s === 0 ? h === 0 : s === 1}>
            <p className="text-[16px]">{s === 0 ? (h === 0 ? 'khởi tạo nhân' : 'đợi started') : 'scheduler()'}</p>
          </Struct>
        ))}
      </Row>
      {s >= 1 && <Arrow dir="down" why="cùng quét, p->lock bảo vệ từng ô" tone={T.accent} active len={40} />}
      <Struct kind="array" name="proc[ ] (64 ô)">
        <Cells items={['sh', 'init', '·', 'grep', 'ls', '·', '·', '…']} cw={90} ch={40} hot={s >= 1 ? [0, 1, 3] : []} size={15} />
      </Struct>
      {s === 2 && <Chip tone={T.accent}>Phần làm: p-&gt;nsched đếm số lần được chọn chạy, kể cả khi nhảy giữa các hart</Chip>}
    </Col>
  ),
})

/* ------------------------------------------------------------------ */
/* B2. Trạng thái tiến trình                                           */
/* ------------------------------------------------------------------ */
const STATES = slide({
  id: 'lab1-xv6-states',
  section: 'lab1',
  phase: 'xv6',
  title: 'xv6 có sẵn: vòng đời trạng thái của một tiến trình',
  zoom: 1.45,
  labels: ['1. Sinh ra đến chạy', '2. Hết giờ: yield', '3. Chờ sự kiện: sleep', '4. Kết thúc'],
  say: [
    'allocproc lấy ô UNUSED sang USED. kfork chuẩn bị xong thì đặt RUNNABLE. scheduler chọn thì thành RUNNING.',
    'Hết lát thời gian: yield() đưa RUNNING về RUNNABLE để tiến trình khác được chạy.',
    'Chờ sự kiện: sleep() chuyển sang SLEEPING. wakeup() đưa về RUNNABLE.',
    'kexit đóng file và thành ZOMBIE. Cha gọi kwait, freeproc trả ô về UNUSED.',
  ],
  notes: [
    'allocproc(): UNUSED -> USED; kfork() xong đặt RUNNABLE; scheduler() đặt RUNNING; yield() về RUNNABLE.',
    'sleep_prepare(chan) ghi p->chan trước khi nhả khóa điều kiện; wakeup(chan) xóa chan; sleep() chỉ chuyển SLEEPING nếu p->chan còn khác 0, nhờ vậy không mất tín hiệu đánh thức (lost wakeup).',
    'kexit(): đóng mọi file, thành ZOMBIE; kwait() của cha đọc xstate và gọi freeproc().',
  ],
  body: (s) => {
    const St = ({ n, on }: { n: string; on?: boolean }) => <span className="text-[20px]">{pill(n, T.yellow, on)}</span>
    return (
      <Col gap={34}>
        <Row gap={6}>
          <St n="UNUSED" on={s === 3} />
          <Arrow why="allocproc" len={50} tone={T.accent} active={s === 0} />
          <St n="USED" on={s === 0} />
          <Arrow why="kfork xong" len={50} tone={T.accent} active={s === 0} />
          <St n="RUNNABLE" on={s === 1 || s === 2} />
          <Arrow why="scheduler" len={50} tone={T.accent} active={s === 0} />
          <St n="RUNNING" on={s === 0} />
        </Row>
        {s === 1 && (
          <Row gap={16}>
            {pill('RUNNING', T.accent, true)}
            <Arrow why="yield: hết giờ" len={110} tone={T.accent} active />
            {pill('RUNNABLE', T.accent, true)}
          </Row>
        )}
        {s === 2 && (
          <Row gap={16}>
            {pill('RUNNING', T.accent)}
            <Arrow why="sleep(chan)" len={100} tone={T.link} active />
            {pill('SLEEPING', T.link, true)}
            <Arrow why="wakeup(chan)" len={100} tone={T.sage} active />
            {pill('RUNNABLE', T.sage)}
          </Row>
        )}
        {s === 3 && (
          <Row gap={16}>
            {pill('RUNNING', T.accent)}
            <Arrow why="kexit" len={90} tone={T.accent} active />
            {pill('ZOMBIE', T.red, true)}
            <Arrow why="cha: kwait, freeproc" len={140} tone={T.sage} active />
            {pill('UNUSED', T.sage)}
          </Row>
        )}
      </Col>
    )
  },
})

/* ------------------------------------------------------------------ */
/* B3. fork                                                            */
/* ------------------------------------------------------------------ */
const FORK_ACTORS: SeqActor[] = [
  { id: 'p', kind: 'proc', name: 'Tiến trình cha', sub: 'gọi fork()' },
  { id: 'k', kind: 'kfn', name: 'kfork()', sub: 'kernel/proc.c' },
  { id: 'c', kind: 'proc', name: 'Tiến trình con', sub: 'mới sinh' },
]
const FORK_MSGS: SeqMsg[] = [
  { from: 'p', to: 'k', text: 'sys_fork() gọi kfork()', why: 'syscall như mọi syscall', tone: T.accent },
  { from: 'k', to: 'c', text: 'allocproc()', why: 'ô UNUSED, pid mới, trapframe, bảng trang rỗng', tone: KR },
  { from: 'k', to: 'c', text: 'uvmcopy()', why: 'chép toàn bộ bộ nhớ user của cha', tone: KR },
  { from: 'k', to: 'c', text: 'chép trapframe, rồi a0 = 0', why: 'để con thấy fork() trả 0', tone: KR },
  { from: 'k', to: 'c', text: 'filedup() từng ofile[i]', why: 'chia sẻ file đang mở, ref cộng 1', tone: KR },
  { from: 'k', to: 'c', text: 'state = RUNNABLE', why: 'chờ scheduler chọn; chạy đầu tiên ở forkret', tone: KR },
  { from: 'k', to: 'p', text: 'trả pid của con', why: 'cha thấy fork() trả pid > 0', tone: T.sage, ret: true },
]
const FORK = slide({
  id: 'lab1-xv6-fork',
  section: 'lab1',
  phase: 'xv6',
  title: 'xv6 có sẵn: kfork() dựng tiến trình con',
  zoom: 1.2,
  labels: ['1. Gọi', '2. Cấp ô', '3. Chép bộ nhớ', '4. Chép thanh ghi', '5. Chia sẻ file', '6. Sẵn sàng', '7. Trả pid'],
  say: [
    'fork là một syscall, vào nhân và chạy kfork().',
    'allocproc lấy một ô trống, cấp pid, trapframe và bảng trang rỗng.',
    'uvmcopy cấp trang mới và chép toàn bộ bộ nhớ user của cha.',
    'Con chép nguyên trapframe của cha, rồi sửa a0 = 0. Vì vậy cùng một lời gọi fork() mà cha nhận pid, con nhận 0.',
    'filedup tăng ref mọi file đang mở: cha và con dùng chung struct file.',
    'Đặt RUNNABLE. Lần đầu con được chạy sẽ vào forkret rồi quay về user.',
    'kfork trả pid của con về cho cha.',
  ],
  notes: [
    'allocproc gán sẵn context.ra = forkret nên lần swtch() đầu tiên vào con sẽ nhảy thẳng vào forkret().',
    'Thứ tự khóa: nhả np->lock, lấy wait_lock gán np->parent = p, rồi mới lấy lại np->lock đặt RUNNABLE.',
    'Trong nhánh này tên hàm lõi là kfork(); fork() chỉ là stub ở user.',
  ],
  body: (s) => <Seq actors={FORK_ACTORS} msgs={FORK_MSGS} upto={s + 1} rowH={50} width={1000} />,
})

/* ------------------------------------------------------------------ */
/* B4. yield -> sched -> scheduler                                     */
/* ------------------------------------------------------------------ */
const SCH_ACTORS: SeqActor[] = [
  { id: 'a', kind: 'proc', name: 'Tiến trình A', sub: 'đang chạy' },
  { id: 'y', kind: 'kfn', name: 'yield / sched', sub: 'chạy trên stack của A' },
  { id: 's', kind: 'cpu', name: 'scheduler()', sub: 'context của hart' },
  { id: 'b', kind: 'proc', name: 'Tiến trình B', sub: 'đang RUNNABLE' },
]
const SCH_MSGS: SeqMsg[] = [
  { from: 'a', to: 'y', text: 'ngắt đồng hồ, yield()', why: 'A hết giờ: lấy p->lock, A thành RUNNABLE', tone: T.accent },
  { from: 'y', to: 's', text: 'swtch(A.context → hart)', why: 'cất 14 thanh ghi nhân của A; giữ nguyên p->lock', tone: KR },
  { from: 's', to: 's', text: 'nhả khóa A, quét tìm B RUNNABLE', why: 'B thành RUNNING, nsched++', tone: KR },
  { from: 's', to: 'b', text: 'swtch(hart → B.context)', why: 'nạp 14 thanh ghi của B; giữ p->lock của B', tone: KR },
  { from: 'b', to: 'b', text: 'B nhả p->lock của mình', why: 'bàn giao khóa qua swtch: bên kia nhả', tone: T.sage },
  { from: 'b', to: 'b', text: 'userret: về lại user', why: 'khôi phục 31 thanh ghi của B từ trapframe', tone: T.sage },
]
const SCHED = slide({
  id: 'lab1-xv6-sched-loop',
  section: 'lab1',
  phase: 'xv6',
  title: 'xv6 có sẵn: yield, sched, scheduler đổi tiến trình thế nào',
  zoom: 1.2,
  labels: ['1. A hết giờ', '2. Cất context A', '3. Chọn B', '4. Nạp context B', '5. B nhả khóa', '6. B chạy'],
  say: [
    'Ngắt đồng hồ đưa A vào nhân. yield() lấy khóa của A và đặt A thành RUNNABLE.',
    'sched() gọi swtch để cất 14 thanh ghi nhân của A, giữ nguyên khóa p->lock của A.',
    'scheduler() lấy lại CPU, nhả khóa A, tìm tiến trình RUNNABLE kế tiếp là B, đặt RUNNING và tăng nsched.',
    'swtch nạp context của B. Khóa của B vẫn đang được giữ.',
    'Khóa được bàn giao qua swtch: chính B, khi tỉnh dậy, mới nhả khóa của mình.',
    'Cuối cùng B trở về user với 31 thanh ghi của chính nó.',
  ],
  notes: [
    'sched() kiểm tra 4 bất biến: đang giữ p->lock, noff == 1, state != RUNNING, ngắt đang tắt.',
    'Nếu B mới tạo thì nó bắt đầu từ forkret(); forkret nhả p->lock rồi quay về user.',
  ],
  body: (s) => <Seq actors={SCH_ACTORS} msgs={SCH_MSGS} upto={s + 1} rowH={56} width={1060} />,
})

/* ------------------------------------------------------------------ */
/* B5. swtch                                                           */
/* ------------------------------------------------------------------ */
const REGS = ['ra', 'sp', 's0', 's1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10', 's11']
const SWTCH = slide({
  id: 'lab1-xv6-swtch',
  section: 'lab1',
  phase: 'xv6',
  title: 'xv6 có sẵn: swtch() đổi 14 thanh ghi',
  zoom: 1.0,
  labels: ['1. Hai context', '2. Cất vào cũ', '3. Nạp từ mới', '4. ret'],
  say: [
    'swtch(old, new) nhận hai con trỏ context. Context chỉ gồm 14 thanh ghi: ra, sp và s0 đến s11.',
    '14 lệnh sd cất thanh ghi của CPU vào context cũ.',
    '14 lệnh ld nạp thanh ghi từ context mới. Nạp sp là CPU đã sang stack nhân của tiến trình mới.',
    'ret nhảy tới địa chỉ trong ra mới: forkret nếu là tiến trình mới, hoặc ngay sau swtch cũ.',
  ],
  notes: [
    'Chỉ cần 14 thanh ghi vì swtch là lời gọi hàm: các thanh ghi caller-saved đã được trình biên dịch cất ở chỗ gọi.',
    '14 thanh ghi x 8 byte = 112 byte mỗi context. Khác trapframe: trapframe cất 31 thanh ghi của user.',
  ],
  body: (s) => (
    <Row gap={50} className="items-start">
      <Col gap={6}>
        <Struct kind="reg" name="old context (A)">
          <Cells items={REGS.slice(0, 7)} kind="reg" cw={66} ch={38} size={14} hot={s === 1 ? [0, 1, 2, 3, 4, 5, 6] : []} index={false} />
          <div className="h-2" />
          <Cells items={REGS.slice(7)} kind="reg" cw={66} ch={38} size={14} hot={s === 1 ? [0, 1, 2, 3, 4, 5, 6] : []} index={false} />
        </Struct>
        {s === 1 && <Arrow dir="up" why="14 lệnh sd: CPU → cũ" tone={T.accent} active len={34} />}
      </Col>
      <Col gap={8}>
        <Struct kind="cpu" name="CPU">
          <p className="mono text-[15px]">ra · sp · s0..s11</p>
        </Struct>
        {s === 3 && <Chip tone={T.accent}>ret → địa chỉ trong ra mới</Chip>}
      </Col>
      <Col gap={6}>
        <Struct kind="reg" name="new context (B)">
          <Cells items={REGS.slice(0, 7)} kind="reg" cw={66} ch={38} size={14} hot={s === 2 ? [0, 1, 2, 3, 4, 5, 6] : []} index={false} />
          <div className="h-2" />
          <Cells items={REGS.slice(7)} kind="reg" cw={66} ch={38} size={14} hot={s === 2 ? [0, 1, 2, 3, 4, 5, 6] : []} index={false} />
        </Struct>
        {s === 2 && <Arrow dir="up" why="14 lệnh ld: mới → CPU" tone={T.accent} active len={34} />}
      </Col>
    </Row>
  ),
})

/* ------------------------------------------------------------------ */
/* B6. nsched                                                          */
/* ------------------------------------------------------------------ */
const NSCHED = slide({
  id: 'lab1-sol-nsched',
  section: 'lab1',
  phase: 'solution',
  title: 'Nhóm làm: đếm nsched trong scheduler()',
  zoom: 1.2,
  labels: ['1. Thêm trường', '2. Đếm khi được chọn', '3. Về 0 khi cấp lại'],
  say: [
    'struct proc thêm nsched: số lần tiến trình được chọn chạy.',
    'scheduler() đã giữ p->lock lúc đổi sang RUNNING, nên p->nsched++ nằm ngay đó. Không hart nào chọn trùng và đếm lệch.',
    'allocproc đặt nsched = 0 khi cấp lại ô, để tiến trình mới không thừa số đếm cũ.',
  ],
  notes: [
    'scheduler() quét proc[0..NPROC-1], acquire(&p->lock) rồi mới kiểm tra RUNNABLE; sau khi chọn: p->state = RUNNING; p->nsched++; c->proc = p; swtch(...).',
    'allocproc() đặt p->nsched = 0.',
  ],
  body: (s) =>
    s === 0 ? (
      <Struct kind="proc" name="struct proc" w={360}>
        <div className="mono text-[17px]">… pid, state, context …<br /><span style={{ color: T.accent, fontWeight: 700 }}>uint64 nsched;  (mới)</span></div>
      </Struct>
    ) : s === 1 ? (
      <CodeBox
        title="kernel/proc.c · scheduler()"
        zone="kernel"
        w={560}
        lines={[
          { t: 'acquire(&p->lock);' },
          { t: 'if (p->state == RUNNABLE) {' },
          { t: '  p->state = RUNNING;' },
          { t: '  p->nsched++;', note: 'mới, dưới p->lock' },
          { t: '  c->proc = p;' },
          { t: '  swtch(&c->context, &p->context);' },
          { t: '}' },
        ]}
        hot={[3]}
      />
    ) : (
      <Row gap={20}>
        {pill('freeproc → UNUSED', T.muted)}
        <Arrow why="allocproc" tone={T.accent} active len={110} />
        {pill('nsched = 0', T.accent, true)}
      </Row>
    ),
})

/* ------------------------------------------------------------------ */
/* C1. Bài toán sysinfo                                                */
/* ------------------------------------------------------------------ */
function Bar({ label, bytes, max, tone }: { label: string; bytes: number; max: number; tone: string }) {
  return (
    <div className="flex items-center gap-4">
      <span className="mono w-[210px] text-right text-[15px]" style={{ color: T.muted }}>
        {label}
      </span>
      <motion.div
        className="h-[34px] rounded-[6px]"
        style={{ background: alpha(tone, 0.45), border: `1.5px solid ${tone}` }}
        initial={{ width: 0 }}
        animate={{ width: Math.max(8, (bytes / max) * 700) }}
        transition={{ duration: 0.6 }}
      />
      <span className="mono text-[16px] font-bold" style={{ color: tone }}>
        {bytes.toLocaleString('vi-VN')} B
      </span>
    </div>
  )
}
const SYS_PROB = slide({
  id: 'lab1-sysinfo-problem',
  section: 'lab1',
  phase: 'problem',
  title: 'Bài toán (3): sysinfo gom danh sách file và tiến trình',
  zoom: 1.15,
  labels: ['1. Cần trả về gì', '2. Vấn đề kích thước', '3. Vấn đề khóa'],
  say: [
    'sysinfo(&info) trả hai danh sách: các file đang mở (loại, quyền, ref, ai đang giữ) và các tiến trình khác UNUSED (pid, state, cha, nsched, file đang mở).',
    'struct sysinfo nặng 8 + 100 x 288 + 64 x 96 = 34.952 byte. Kernel stack chỉ 4.096 byte: khai báo biến cục bộ là đè stack.',
    'Phải đọc ftable và proc[] khi các hart khác vẫn đang chạy, mà không deadlock và không giữ spinlock lúc copyout.',
  ],
  notes: [
    'Đề: số file đang mở và danh sách (type, mode, ref, các tiến trình tham chiếu); số tiến trình khác UNUSED và danh sách (pid, state, pid cha, số lần schedule, các file đang mở).',
    'struct sysinfo = 8 + 100 x 288 + 64 x 96 = 34.952 byte, gấp khoảng 8,5 lần kernel stack 4.096 byte.',
  ],
  body: (s) =>
    s === 0 ? (
      <Row gap={30} className="items-start">
        <Struct kind="file" name="files[ ] · tối đa 100" w={400}>
          <p className="mono text-[16px] leading-relaxed">type · quyền đọc/ghi<br />ref · n_procs<br />pids[ ]: ai đang giữ</p>
        </Struct>
        <Struct kind="proc" name="processes[ ] · tối đa 64" w={400}>
          <p className="mono text-[16px] leading-relaxed">pid · state · pid cha<br />sched_events (nsched)<br />ofiles[ ]: file đang mở</p>
        </Struct>
      </Row>
    ) : s === 1 ? (
      <Col gap={18}>
        <Bar label="kernel stack" bytes={4096} max={34952} tone={T.red} />
        <Bar label="header (2 int)" bytes={8} max={34952} tone={T.muted} />
        <Bar label="files[100] x 288" bytes={28800} max={34952} tone={KIND.file.c} />
        <Bar label="processes[64] x 96" bytes={6144} max={34952} tone={KIND.proc.c} />
        <Bar label="struct sysinfo" bytes={34952} max={34952} tone={T.accent} />
      </Col>
    ) : (
      <Row gap={26}>
        {[
          ['Race', 'hart khác open/close lúc mình đọc'],
          ['Deadlock', 'hai nơi lấy khóa ngược chiều'],
          ['copyout dưới spinlock', 'có thể ngủ, và giữ ngắt quá lâu'],
        ].map(([a, b]) => (
          <Struct key={a} kind="lock" name={a} w={290}>
            <p className="text-[17px]">{b}</p>
          </Struct>
        ))}
      </Row>
    ),
})

/* ------------------------------------------------------------------ */
/* C2. Khóa                                                            */
/* ------------------------------------------------------------------ */
const LOCKS = slide({
  id: 'lab1-xv6-locks',
  section: 'lab1',
  phase: 'xv6',
  title: 'xv6 có sẵn: spinlock, sleeplock và vì sao không copyout dưới spinlock',
  zoom: 1.2,
  labels: ['1. Hai loại khóa', '2. Lý do 1', '3. Lý do 2', '4. Một chiều khóa'],
  say: [
    'Spinlock xoay chờ và tắt ngắt, dùng cho đoạn rất ngắn. Sleeplock cho tiến trình ngủ, dùng được lâu.',
    'copyout có thể gặp trang chưa cấp (lazy), phải gọi kalloc và khóa khác. Giữ spinlock lúc đó dễ deadlock.',
    'Chép gần 35 KB nghĩa là rất lâu. Giữ spinlock suốt thời gian đó, ngắt tắt và các hart khác xoay chờ phí CPU.',
    'Cần nhiều spinlock thì luôn lấy theo cùng một chiều: wait_lock rồi tới p->lock.',
  ],
  notes: [
    'Spinlock dùng push_off() tắt ngắt; sleeplock dùng một spinlock ngắn bên trong rồi cho tiến trình ngủ.',
    'copyout() có thể gọi vmfault() rồi kalloc() khi gặp trang cấp phát lười chưa ánh xạ.',
    'collect_procs() lấy wait_lock trước rồi p->lock, đúng chiều của kwait() và kexit().',
  ],
  body: (s) =>
    s === 0 ? (
      <Row gap={40}>
        <Struct kind="lock" name="spinlock" w={360}>
          <p className="text-[18px]">xoay chờ · tắt ngắt<br />đoạn rất ngắn</p>
        </Struct>
        <Struct kind="lock" name="sleeplock" w={360}>
          <p className="text-[18px]">ngủ chờ · giữ được lâu<br />vd: sysinfo_lock</p>
        </Struct>
      </Row>
    ) : s === 1 ? (
      <Row gap={24}>
        {pill('giữ spinlock', T.yellow, true)}
        <Arrow why="copyout gặp trang chưa cấp" tone={T.red} active len={170} />
        {pill('kalloc / khóa khác', T.red, true)}
        <Arrow why="deadlock" tone={T.red} active len={90} />
      </Row>
    ) : s === 2 ? (
      <Col gap={14}>
        <Bar label="chép 34.952 byte" bytes={34952} max={34952} tone={T.red} />
        <p className="text-[18px]" style={{ color: T.muted }}>trong lúc đó: ngắt tắt, các hart khác xoay chờ</p>
      </Col>
    ) : (
      <Row gap={20}>
        {pill('wait_lock', T.accent, true)}
        <Arrow why="luôn theo chiều này" tone={T.accent} active len={140} />
        {pill('p->lock', T.accent, true)}
      </Row>
    ),
})

/* ------------------------------------------------------------------ */
/* C3. Vùng đệm tĩnh                                                   */
/* ------------------------------------------------------------------ */
const BUFFER = slide({
  id: 'lab1-sol-buffer',
  section: 'lab1',
  phase: 'solution',
  title: 'Nhóm làm (1): vùng đệm tĩnh trong .bss',
  zoom: 1.2,
  labels: ['1. Cấu trúc kết quả', '2. Đặt ở đâu', '3. Khóa vùng đệm'],
  say: [
    'struct sysinfo có hai int ở đầu rồi hai mảng: files[100] và processes[64].',
    'Biến cục bộ nằm trên stack nhân 4 KB nên không vừa. Nhóm dùng static struct sysinfo sysinfo_buf trong .bss.',
    'Một vùng đệm chung thì cần khóa. Dùng sleeplock sysinfo_lock, khởi tạo trong sysinfoinit() lúc boot.',
  ],
  notes: [
    'kernel/sysinfo.h: struct fileinfo (id = địa chỉ struct file, type, readable, writable, ref, n_procs, pids[NPROC]); struct processinfo (pid, state, p_pid, sched_events, n_files, ofiles[NOFILE]).',
    'sysinfoinit() gọi initsleeplock(&sysinfo_lock, "sysinfo") trong main.c trên hart 0.',
  ],
  body: (s) =>
    s === 0 ? (
      <CodeBox
        title="kernel/sysinfo.h"
        zone="kernel"
        w={560}
        lines={[
          { t: 'struct sysinfo {' },
          { t: '  int o_files, n_procs;', note: '8 B' },
          { t: '  struct fileinfo files[NFILE];', note: '100 x 288 B' },
          { t: '  struct processinfo processes[NPROC];', note: '64 x 96 B' },
          { t: '};' },
        ]}
        hot={[1, 2, 3]}
      />
    ) : s === 1 ? (
      <Row gap={30} className="items-start">
        <Struct kind="mem" name="kernel stack · 4 KB" w={260}>
          <p className="text-[16px]" style={{ color: T.red }}>34.952 B không vừa</p>
        </Struct>
        <Arrow why="đặt chỗ khác" tone={T.accent} active len={100} />
        <Struct kind="mem" name=".bss của nhân" w={380} hot>
          <C>static struct sysinfo sysinfo_buf;</C>
        </Struct>
      </Row>
    ) : (
      <Row gap={20}>
        <Struct kind="lock" name="sysinfo_lock · sleeplock" w={380} hot>
          <p className="text-[16px]">chỉ một tiến trình dùng sysinfo_buf cùng lúc</p>
        </Struct>
        <Arrow why="khởi tạo ở boot" tone={T.accent} active len={110} />
        <Struct kind="kfn" name="sysinfoinit()" w={260}>
          <p className="text-[15px]">main.c, hart 0</p>
        </Struct>
      </Row>
    ),
})

/* ------------------------------------------------------------------ */
/* C4. Ba pha khóa                                                     */
/* ------------------------------------------------------------------ */
const PHASES = slide({
  id: 'lab1-sol-lock-order',
  section: 'lab1',
  phase: 'solution',
  title: 'Nhóm làm (2): ba pha, mỗi pha một nhóm khóa',
  zoom: 1.1,
  labels: ['1. Vào sys_sysinfo', '2. Pha 1: file', '3. Pha 2: tiến trình', '4. Pha 3: copyout', '5. Đánh đổi'],
  say: [
    'Khóa sleeplock trước, đặt hai bộ đếm về 0.',
    'Pha 1: giữ ftable.lock, ghi các file đang mở vào vùng đệm, rồi nhả hẳn.',
    'Pha 2: giữ wait_lock, lần lượt lấy và nhả p->lock từng tiến trình. Cùng chiều khóa với kwait và kexit.',
    'Pha 3: mọi spinlock đã nhả, mới copyout cho user, rồi nhả sleeplock.',
    'Đánh đổi: giữa pha 1 và 2 hart khác có thể open/close, nên ảnh chụp không nguyên tử. Bù lại không deadlock.',
  ],
  notes: [
    'sys_sysinfo(): acquiresleep(&sysinfo_lock); o_files = n_procs = 0; collect_files(); collect_procs(); releasesleep sau copyout.',
    'Không có thời điểm nào giữ đồng thời ftable.lock và p->lock.',
    'Snapshot không nguyên tử: f->ref và ofiles[] có thể lệch tạm nếu lõi khác gọi open/close đúng khe hở giữa hai pha.',
  ],
  body: (s) => (
    <Col gap={12}>
      <Zone title="sysinfo_lock (sleeplock) giữ suốt cả ba pha" tone={T.yellow}>
        <Row gap={18} className="items-stretch">
          <Struct kind="kfn" name="Pha 1 · collect_files" w={300} hot={s === 1}>
            <p className="mono text-[15px]">giữ ftable.lock</p>
            <p className="text-[14px]" style={{ color: T.muted }}>xong thì nhả</p>
          </Struct>
          <Struct kind="kfn" name="Pha 2 · collect_procs" w={330} hot={s === 2}>
            <p className="mono text-[15px]">wait_lock → p-&gt;lock</p>
            <p className="text-[14px]" style={{ color: T.muted }}>lấy rồi nhả từng ô</p>
          </Struct>
          <Struct kind="kfn" name="Pha 3 · copyout" w={300} hot={s === 3}>
            <p className="mono text-[15px]">không giữ spinlock</p>
            <p className="text-[14px]" style={{ color: T.muted }}>chép 34.952 B ra user</p>
          </Struct>
        </Row>
      </Zone>
      {s === 4 && <Chip tone={T.accent}>khe hở giữa pha 1 và 2 = ảnh chụp không nguyên tử, đổi lấy không deadlock</Chip>}
    </Col>
  ),
})

/* ------------------------------------------------------------------ */
/* C5. Khớp file với tiến trình                                        */
/* ------------------------------------------------------------------ */
const MATCH = slide({
  id: 'lab1-sol-match',
  section: 'lab1',
  phase: 'solution',
  title: 'Nhóm làm (3): nối tiến trình với file bằng địa chỉ',
  zoom: 1.2,
  labels: ['1. Mã định danh file', '2. Tìm chỉ số j', '3. ofiles lưu j, không phải fd', '4. Mỗi pid một lần'],
  say: [
    'Pha 1: mỗi fileinfo có id = địa chỉ của struct file. Địa chỉ duy nhất nên làm mã định danh.',
    'Pha 2: với mỗi fd của tiến trình, so (uint64) p->ofile[i] với id để tìm chỉ số j trong files[].',
    'Chú ý: ofiles[k] lưu j, không phải số fd. "files=0 0 0" nghĩa là fd 0, 1, 2 cùng trỏ files[0], tức console.',
    'dup khiến nhiều fd khớp cùng một file. Chỉ cần so pid cuối của file đó để không ghi trùng pid.',
  ],
  notes: [
    'collect_files(): fi->id = (uint64)f. collect_procs(): với mỗi p khác UNUSED duyệt p->ofile[0..15], tìm j thỏa s->files[j].id == (uint64)p->ofile[i].',
    'Khử trùng pid trong O(1): vòng ngoài duyệt từng tiến trình một lần nên chỉ cần fi->pids[fi->n_procs - 1] != p->pid.',
  ],
  body: (s) => (
    <Row gap={50} className="items-start">
      <Col gap={8}>
        <Struct kind="proc" name="tiến trình pid 5">
          <div className="mono text-[16px] leading-relaxed">
            ofile[0] ofile[1] ofile[2] → struct file <span style={{ color: T.accent }}>#A</span>
          </div>
        </Struct>
        {s >= 1 && <Arrow dir="down" why="so địa chỉ với id" tone={T.accent} active={s === 1} len={36} />}
        <Struct kind="array" name="s->files[ ]">
          <Cells items={['id = #A', '…']} cw={130} ch={42} size={15} hot={s >= 1 ? [0] : []} />
        </Struct>
      </Col>
      {s >= 2 && (
        <Struct kind="array" name="processes[k].ofiles[ ]" hot={s === 2}>
          <Cells items={[0, 0, 0]} labels={['fd 0', 'fd 1', 'fd 2']} cw={70} ch={42} hot={[0, 1, 2]} />
          <p className="mono mt-2 text-[14px]" style={{ color: T.muted }}>giá trị = chỉ số j trong files[]</p>
        </Struct>
      )}
      {s === 3 && (
        <Struct kind="array" name="files[0].pids[ ]" hot>
          <Cells items={[1, 2, 5]} cw={70} ch={42} hot={[2]} index={false} />
          <p className="mono mt-2 text-[14px]" style={{ color: T.muted }}>pid 5 đã có, không ghi lần nữa</p>
        </Struct>
      )}
    </Row>
  ),
})

/* ------------------------------------------------------------------ */
/* D. Kiểm thử                                                         */
/* ------------------------------------------------------------------ */
const TEST_OVERVIEW = slide({
  id: 'lab1-test-overview',
  section: 'lab1',
  phase: 'verify',
  title: 'sysinfotest: cách chạy một bài test',
  zoom: 1.15,
  labels: ['1. Khuôn chung', '2. Hàm trợ giúp', '3. Ví dụ: Test dup', '4. Tổng kết'],
  say: [
    'Mọi test cùng một khuôn: chụp trước, làm một thao tác, chụp sau, rồi so sánh bằng check().',
    'Năm hàm trợ giúp dùng ở mọi test. snap() chụp, find_* tìm trong ảnh chụp, check() in PASS hoặc FAIL.',
    'Test dup: open, chụp; dup, chụp; rồi kiểm tra o_files không đổi và ref = 2.',
    'main() chạy chín nhóm test, đếm total và failed, cuối cùng in tổng số PASS.',
  ],
  notes: [
    'user/sysinfotest.c khai báo static struct sysinfo before, after (35 KB không đặt trên stack user).',
    'snap(&s) gọi sysinfo(&s). find_proc(), find_file(), n_files_of() tìm trong ảnh chụp. check(ok, msg) tăng total, tăng failed nếu sai, in dòng [PASS] hoặc [FAIL].',
    'Chín nhóm: open/close, dup, pipe, fork, zombie, số lần scheduling, mở nhiều file, địa chỉ sai, nhất quán ref.',
  ],
  body: (s) =>
    s === 0 ? (
      <Row gap={10}>
        {[
          ['snap(&before)', 'ảnh chụp trước'],
          ['thao tác', 'open, dup, fork...'],
          ['snap(&after)', 'ảnh chụp sau'],
          ['check(ok, msg)', 'so sánh, in PASS/FAIL'],
        ].map(([a, b], i) => (
          <Row key={a} gap={10}>
            {i > 0 && <Arrow why={['rồi', 'rồi', 'so'][i - 1]} len={36} tone={T.accent} />}
            <Struct kind={i === 1 ? 'proc' : 'kfn'} name={a} w={210}>
              <p className="text-[16px]">{b}</p>
            </Struct>
          </Row>
        ))}
      </Row>
    ) : s === 1 ? (
      <Col gap={10} className="items-stretch">
        {[
          ['snap(s)', 'gọi sysinfo(s), thoát nếu lỗi'],
          ['find_proc(s, pid)', 'tìm processinfo của pid trong ảnh chụp'],
          ['find_file(s, id)', 'tìm fileinfo theo địa chỉ struct file'],
          ['n_files_of(s, pid)', 'số fd đang mở của pid'],
          ['check(ok, msg)', 'total++, nếu sai failed++, in [PASS]/[FAIL] msg'],
        ].map(([a, b]) => (
          <div key={a} className="flex items-center gap-4">
            <span className="w-[280px]">{pill(a, KR)}</span>
            <span className="text-[17px]">{b}</span>
          </div>
        ))}
      </Col>
    ) : s === 2 ? (
      <CodeBox
        title="user/sysinfotest.c · test_dup() (rút gọn)"
        w={640}
        lines={[
          { t: 'int fd = open("README", O_RDONLY);' },
          { t: 'snap(&after);  /* before = after */', note: 'chụp sau open' },
          { t: 'int fd2 = dup(fd);' },
          { t: 'snap(&after);', note: 'chụp sau dup' },
          { t: 'check(after.o_files == before.o_files, "dup: khong them struct file");' },
          { t: 'check(f && f->ref == 2, "ref = 2 (hai fd)");' },
        ]}
        hot={[4, 5]}
      />
    ) : (
      <Col gap={14}>
        <Cells
          items={[8, 7, 4, 8, 3, 1, 2, 3, 2]}
          labels={['open', 'dup', 'pipe', 'fork', 'zombie', 'sched', 'nhiều file', 'địa chỉ sai', 'ref']}
          cw={104}
          ch={44}
          kind="file"
        />
        <p className="mono text-[28px] font-bold" style={{ color: T.sage }}>37/37 PASS</p>
      </Col>
    ),
})

const VERIFY = slide({
  id: 'lab1-verify',
  section: 'lab1',
  phase: 'verify',
  title: 'Kiểm thử Lab 1: kết quả thật trên QEMU',
  zoom: 1.2,
  labels: ['1. Ảnh chụp lúc boot', '2. Test 1-3: file', '3. Test 4-5: fork, zombie', '4. Test 6-9', '5. Tổng'],
  say: [
    'Ảnh chụp đầu tiên: console là file 0 với ref = 9 (3 tiến trình x 3 fd), cả ba tiến trình đều "files=0 0 0".',
    'open hai lần ra hai struct file. dup tăng ref lên 2 mà n_procs vẫn là 1. pipe cấp hai struct file, một đầu đọc một đầu ghi.',
    'fork: ref = 2 và pids có cả cha lẫn con. Tiến trình ZOMBIE đã đóng hết file.',
    'sched_events tăng 17 lên 22 sau 5 lần pause(1). Ba địa chỉ sai đều trả -1. ref khớp số fd trên toàn bảng.',
    '9 nhóm, 37 kiểm tra, 37 PASS.',
  ],
  notes: [
    'Đầu ra thật lưu ở src/content/outputs/sysinfotest_lab1.txt.',
    'Ba địa chỉ sai trong Test 8: sát MAXVA, địa chỉ 0 (thiếu PTE_W) và vượt sz; sysinfo phải trả -1 và không làm hỏng nhân.',
  ],
  body: (s) => {
    const L = [
      [
        { t: 'Open files: 1', k: 'out' as const },
        { t: 'file 0: type=3 mode=rw ref=9 pids=1 2 5', k: 'hot' as const },
        { t: 'Processes: 3', k: 'out' as const },
        { t: 'pid 1: state=2 ppid=0 sched=24 files=0 0 0', k: 'out' as const },
        { t: 'pid 2: state=2 ppid=1 sched=17 files=0 0 0', k: 'out' as const },
        { t: 'pid 5: state=4 ppid=2 sched=12 files=0 0 0', k: 'out' as const },
      ],
      [
        { t: 'Test 1: open / close', k: 'cmd' as const },
        { t: '[PASS] open lan 2: tao struct file khac', k: 'out' as const },
        { t: 'Test 2: dup', k: 'cmd' as const },
        { t: '[PASS] ref = 2 (hai fd)', k: 'hot' as const },
        { t: '[PASS] n_procs = 1 (van la mot process)', k: 'hot' as const },
        { t: 'Test 3: pipe', k: 'cmd' as const },
        { t: '[PASS] mot dau doc, mot dau ghi', k: 'out' as const },
      ],
      [
        { t: 'Test 4: fork', k: 'cmd' as const },
        { t: '[PASS] ref = 2 (cha + con)', k: 'hot' as const },
        { t: '[PASS] pids gom ca cha va con', k: 'out' as const },
        { t: '[PASS] sau wait: con bien mat', k: 'out' as const },
        { t: 'Test 5: zombie', k: 'cmd' as const },
        { t: '[PASS] ...', k: 'out' as const },
      ],
      [
        { t: 'Test 6: so lan scheduling', k: 'cmd' as const },
        { t: 'sched_events: 17 -> 22 sau 5 lan pause(1)', k: 'hot' as const },
        { t: 'Test 8: dia chi sai', k: 'cmd' as const },
        { t: '[PASS] dia chi vuot qua sz: -1', k: 'out' as const },
        { t: 'Test 9: nhat quan ref', k: 'cmd' as const },
        { t: '[PASS] ref == so fd tro toi file', k: 'out' as const },
      ],
      [{ t: '37/37 PASS', k: 'hot' as const }],
    ]
    return <Term w={720} lines={L[s]} title="sysinfotest" />
  },
})
const QA = LAB1_SLIDES.find((s) => s.id === 'lab1-qa')!

export const LAB1_V2 = [
  TERMS,
  OVERVIEW,
  FILE_PROB,
  INV_OFILE,
  OPEN,
  INV_OPEN,
  INV_CMP,
  DUPFORK,
  PROC_PROB,
  INV_PROC,
  STATES,
  FORK,
  INV_FORK,
  SCHED,
  INV_SCHED,
  SWTCH,
  SYS_PROB,
  SOL_OVERVIEW,
  SOL_PLUMBING,
  NSCHED,
  BUFFER,
  LOCKS,
  PHASES,
  SOL_SYSCALL,
  SOL_FILES,
  SOL_PROCS,
  MATCH,
  TEST_OVERVIEW,
  VERIFY,
  QA,
]
