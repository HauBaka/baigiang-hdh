// Mở đầu + kiến thức nền. Mỗi slide: một ý, một hình, một câu nói.
import { T } from '@/diagram/tokens'
import {
  alpha,
  Arrow,
  C,
  Cells,
  CodeBox,
  Col,
  Fields,
  MemMap,
  Reveal,
  Row,
  Seq,
  slide,
  Struct,
  Terms,
  Zone,
  type SeqActor,
  type SeqMsg,
  type TermDef,
} from '@/viz/kit'

/* ------------------------------------------------------------------ */
/* 3. Ba mức đặc quyền                                                 */
/* ------------------------------------------------------------------ */
const PRIV = slide({
  id: 'intro-priv',
  zoom: 1.5,
  section: 'intro',
  phase: 'xv6',
  title: 'Ba mức đặc quyền của CPU',
  labels: ['1. Ba tầng', '2. Đi lên: ecall', '3. Đi xuống: sret', '4. Tầng M: lúc khởi động'],
  say: [
    'Chương trình chạy ở U-mode. Nhân xv6 chạy ở S-mode.',
    'U-mode không được tự đụng phần cứng. Muốn nhờ nhân thì phải ecall.',
    'Nhân làm xong thì sret để trả CPU về U-mode.',
    'M-mode chỉ chạy lúc bật máy: start() rồi mret sang S-mode, chạy main().',
  ],
  notes: [
    'Ba mức đặc quyền của RISC-V: M (cao nhất, firmware), S (nhân), U (chương trình người dùng).',
    'xv6 chỉ dùng M-mode lúc khởi động trong kernel/start.c; sau mret thì nhân chạy mãi ở S-mode.',
    'U-mode chạm vào thanh ghi đặc quyền (satp, stvec...) sẽ bị CPU chặn bằng ngoại lệ lệnh không hợp lệ, scause = 2.',
    'Đường duy nhất từ U lên S là lệnh ecall; đường về là sret.',
  ],
  body: (s) => (
    <Col gap={6}>
      <Struct kind="cpu" name="M-mode · tầng 3" w={560} hot={s === 3}>
        <p className="text-[18px]">
          start.c: cấu hình rồi <C>mret</C>
        </p>
      </Struct>
      <Reveal when={s >= 3}>
        <Arrow dir="down" why="mret: chỉ lúc bật máy" tone={T.yellow} len={s >= 3 ? 34 : 10} active={s === 3} show={s >= 3} />
      </Reveal>
      <Struct kind="kfn" name="S-mode · tầng 2 · nhân xv6" w={560} hot={s === 1 || s === 2}>
        <p className="text-[18px]">Toàn quyền: bảng trang, RAM, thiết bị</p>
      </Struct>
      <Row gap={70} className="py-2">
        <Arrow dir="up" why="ecall: xin nhân giúp" tone={T.accent} len={44} active={s === 1} show={s >= 1} />
        <Arrow dir="down" why="sret: trả quyền" tone={T.sage} len={44} active={s === 2} show={s >= 2} />
      </Row>
      <Struct kind="ufn" name="U-mode · tầng 1 · chương trình" w={560} hot={s === 1}>
        <p className="text-[18px]">sh, ls, grep, trace... Bị cách ly</p>
      </Struct>
    </Col>
  ),
})

/* ------------------------------------------------------------------ */
/* 4. Khuôn mẫu mỗi bài lab                                            */
/* ------------------------------------------------------------------ */
function Phase({ n, title, sub, hot }: { n: number; title: string; sub: string; hot?: boolean }) {
  return (
    <div
      className="w-[190px] rounded-[10px] px-3 py-3 text-center"
      style={{ border: `1.5px solid ${hot ? T.accent : T.ruleSolid}`, background: alpha(T.accent, hot ? 0.14 : 0.04) }}
    >
      <span
        className="mono mx-auto mb-1.5 grid size-[26px] place-items-center rounded-full text-[14px] font-bold"
        style={{ background: T.accent, color: T.inkStrong }}
      >
        {n}
      </span>
      <div className="text-[18px] font-semibold">{title}</div>
      <div className="text-[14px]" style={{ color: T.muted }}>
        {sub}
      </div>
    </div>
  )
}

const ROADMAP = slide({
  id: 'intro-roadmap',
  zoom: 1.0,
  section: 'intro',
  title: 'Mỗi bài lab đi theo cùng một khuôn',
  labels: ['1. Khuôn 5 bước', '2. Ba bài lab'],
  say: [
    'Lab nào cũng đi: đề bài, cái xv6 có sẵn, cách nhóm giải, chạy minh họa, rồi kiểm thử.',
    'Ba bài lab xếp từ nhỏ đến lớn: thêm syscall, đọc file và process, đọc bộ nhớ.',
  ],
  notes: [
    'Khuôn 5 bước khớp với yêu cầu của đề: To investigate and report (xv6 có sẵn) rồi To implement and report (nhóm tự làm).',
    'Trước mỗi lab có một slide nhắc lại thuật ngữ dùng trong lab đó.',
  ],
  body: (s) =>
    s === 0 ? (
      <Row gap={10}>
        <Phase n={1} title="Bài toán" sub="đề yêu cầu gì" />
        <Arrow why="cần gì?" len={40} tone={T.accent} />
        <Phase n={2} title="xv6 có sẵn" sub="hàm, struct đề gợi ý" />
        <Arrow why="áp vào" len={40} tone={T.accent} />
        <Phase n={3} title="Nhóm giải" sub="sửa file nào, vì sao" hot />
        <Arrow why="chạy thử" len={40} tone={T.accent} />
        <Phase n={4} title="Minh họa" sub="xem nó chạy từng bước" />
        <Arrow why="đúng chưa?" len={40} tone={T.accent} />
        <Phase n={5} title="Kiểm thử" sub="test và kết quả thật" />
      </Row>
    ) : (
      <Row gap={30} className="items-stretch">
        <Struct kind="kfn" name="Lab 0 · trace" w={400}>
          <p className="text-[20px] leading-snug">Thêm một syscall mới, in ra mỗi lần chương trình gọi nó.</p>
          <p className="mt-3 text-[16px]" style={{ color: T.muted }}>
            Học: syscall đi từ user vào nhân thế nào.
          </p>
        </Struct>
        <Struct kind="file" name="Lab 1 · sysinfo" w={400}>
          <p className="text-[20px] leading-snug">Đọc bảng file và bảng tiến trình, gửi về cho user.</p>
          <p className="mt-3 text-[16px]" style={{ color: T.muted }}>
            Học: ofile[], ftable, proc[], fork, lập lịch.
          </p>
        </Struct>
        <Struct kind="pt" name="Lab 2 · bộ nhớ" w={400}>
          <p className="text-[20px] leading-snug">Đếm RAM trống, in bảng trang, biết trang nào vừa được dùng.</p>
          <p className="mt-3 text-[16px]" style={{ color: T.muted }}>
            Học: Sv39, PTE, cờ A, TLB.
          </p>
        </Struct>
      </Row>
    ),
})

/* ------------------------------------------------------------------ */
/* 5. Bảng thuật ngữ                                                   */
/* ------------------------------------------------------------------ */
export const GLOSSARY: Record<string, TermDef[]> = {
  addr: [
    { abbr: 'VA', full: 'Virtual Address', vi: 'địa chỉ chương trình nhìn thấy', src: 'kernel/riscv.h' },
    { abbr: 'PA', full: 'Physical Address', vi: 'địa chỉ ô nhớ RAM thật', src: 'kernel/memlayout.h' },
    { abbr: 'PTE', full: 'Page Table Entry', vi: 'một ô 64 bit của bảng trang', src: 'kernel/riscv.h' },
    { abbr: 'PPN', full: 'Physical Page Number', vi: 'số trang vật lý, nằm trong PTE', src: 'kernel/riscv.h' },
    { abbr: 'PGSIZE', full: 'Page Size', vi: '4096 byte mỗi trang', src: 'kernel/riscv.h' },
    { abbr: 'Sv39', full: 'Supervisor Virtual 39-bit', vi: 'VA 39 bit: 3 tầng x 9 bit + 12 bit offset', src: 'kernel/riscv.h' },
    { abbr: 'TLB', full: 'Translation Lookaside Buffer', vi: 'bộ đệm bản dịch VA sang PA', src: 'kernel/riscv.h' },
    { abbr: 'satp', full: 'Supervisor Address Translation and Protection', vi: 'thanh ghi trỏ gốc bảng trang', src: 'kernel/riscv.h' },
  ],
  pte: [
    { abbr: 'PTE_V', full: 'Valid (bit 0)', vi: 'ô này có hiệu lực', src: 'kernel/riscv.h' },
    { abbr: 'PTE_R', full: 'Readable (bit 1)', vi: 'được đọc', src: 'kernel/riscv.h' },
    { abbr: 'PTE_W', full: 'Writable (bit 2)', vi: 'được ghi', src: 'kernel/riscv.h' },
    { abbr: 'PTE_X', full: 'Executable (bit 3)', vi: 'được chạy như mã', src: 'kernel/riscv.h' },
    { abbr: 'PTE_U', full: 'User (bit 4)', vi: 'chương trình user được chạm vào', src: 'kernel/riscv.h' },
    { abbr: 'PTE_A', full: 'Accessed (bit 6)', vi: 'phần cứng bật khi trang được dùng; Lab 2 tự định nghĩa', src: 'kernel/riscv.h' },
  ],
  proc: [
    { abbr: 'PID', full: 'Process ID', vi: 'số hiệu tiến trình', src: 'kernel/proc.h' },
    { abbr: 'struct proc', full: 'Process control block', vi: 'hồ sơ của một tiến trình', src: 'kernel/proc.h' },
    { abbr: 'ofile[]', full: 'Open files of a process', vi: 'bảng riêng: NOFILE con trỏ file', src: 'kernel/proc.h' },
    { abbr: 'FD', full: 'File Descriptor', vi: 'chỉ số trong ofile[] (0 stdin, 1 stdout, 2 stderr)', src: 'kernel/proc.h' },
    { abbr: 'ftable', full: 'File Table', vi: 'bảng chung cả hệ thống: file[NFILE]', src: 'kernel/file.c' },
    { abbr: 'struct file', full: 'Open file description', vi: 'một lần mở file, có đếm ref', src: 'kernel/file.h' },
    { abbr: 'ref', full: 'Reference count', vi: 'số FD đang trỏ tới struct file này', src: 'kernel/file.h' },
    { abbr: 'inode', full: 'Index Node', vi: 'đại diện file trên đĩa', src: 'kernel/file.h' },
  ],
  trap: [
    { abbr: 'ecall', full: 'Environment Call', vi: 'lệnh xin nhân phục vụ', src: 'user/usys.pl' },
    { abbr: 'trap', full: 'Trap (bẫy)', vi: 'CPU nhảy vào nhân: do ecall, lỗi hoặc ngắt', src: 'kernel/trap.c' },
    { abbr: 'trapframe', full: 'Trap frame', vi: 'nơi cất 31 thanh ghi user khi vào nhân', src: 'kernel/proc.h' },
    { abbr: 'scause', full: 'Supervisor Cause', vi: 'lý do bẫy (8 = ecall từ U-mode)', src: 'kernel/riscv.h' },
    { abbr: 'sepc', full: 'Supervisor Exception PC', vi: 'địa chỉ lệnh bị ngắt', src: 'kernel/riscv.h' },
    { abbr: 'stvec', full: 'Supervisor Trap Vector', vi: 'nơi CPU nhảy tới khi bẫy', src: 'kernel/riscv.h' },
    { abbr: 'sret', full: 'Supervisor Return', vi: 'lệnh trả CPU về U-mode', src: 'kernel/trampoline.S' },
    { abbr: 'a0-a7', full: 'Argument registers', vi: 'a0..a5 đối số, a0 cũng là kết quả, a7 = số syscall', src: 'user/usys.pl' },
  ],
  consts: [
    { abbr: 'NPROC', full: '64', vi: 'số tiến trình tối đa', src: 'kernel/param.h' },
    { abbr: 'NOFILE', full: '16', vi: 'số file mở tối đa của một tiến trình', src: 'kernel/param.h' },
    { abbr: 'NFILE', full: '100', vi: 'số file mở tối đa cả hệ thống', src: 'kernel/param.h' },
    { abbr: 'NCPU', full: '8', vi: 'số CPU tối đa', src: 'kernel/param.h' },
    { abbr: 'KERNBASE', full: '0x80000000', vi: 'RAM bắt đầu, nhân nằm từ đây', src: 'kernel/memlayout.h' },
    { abbr: 'PHYSTOP', full: 'KERNBASE + 128 MB', vi: 'hết RAM', src: 'kernel/memlayout.h' },
    { abbr: 'TRAMPOLINE', full: 'MAXVA - PGSIZE', vi: 'trang cuối của VA, chứa mã vào/ra nhân', src: 'kernel/memlayout.h' },
    { abbr: 'TRAPFRAME', full: 'TRAMPOLINE - PGSIZE', vi: 'trang ngay dưới, chứa trapframe', src: 'kernel/memlayout.h' },
  ],
}
const GLOSS_KEYS = ['addr', 'pte', 'proc', 'trap', 'consts'] as const

const GLOSSARY_SLIDE = slide({
  id: 'primer-glossary',
  zoom: 1.2,
  section: 'intro',
  title: 'Bảng thuật ngữ',
  subtitle: 'Mỗi thuật ngữ có tên đầy đủ và file nguồn',
  labels: ['1. Địa chỉ', '2. Cờ trong PTE', '3. Tiến trình và file', '4. Bẫy và thanh ghi', '5. Hằng số'],
  notes: [
    'Mỗi dòng gồm: viết tắt, tên tiếng Anh đầy đủ, nghĩa ngắn, và file xv6 định nghĩa nó.',
    'Trước mỗi lab sẽ có slide nhắc lại đúng những thuật ngữ lab đó cần.',
    'NPROC, NOFILE, NFILE, NCPU lấy từ kernel/param.h; TRAMPOLINE và TRAPFRAME từ kernel/memlayout.h.',
  ],
  body: (s) => (
    <div key={s} className="w-[1080px]">
      <Terms items={GLOSSARY[GLOSS_KEYS[s]]} />
    </div>
  ),
})

/* ------------------------------------------------------------------ */
/* 6. Thanh ghi RISC-V có ví dụ                                        */
/* ------------------------------------------------------------------ */
function Reg({ name, v, hot, w = 150 }: { name: string; v: string; hot?: boolean; w?: number }) {
  return (
    <Struct kind="reg" name={name} hot={hot} w={w}>
      <div className="mono text-center text-[22px] font-bold" style={{ color: hot ? T.accent : T.ink }}>
        {v}
      </div>
    </Struct>
  )
}

const ABI = slide({
  id: 'primer-riscv-abi',
  zoom: 1.3,
  section: 'intro',
  title: 'Thanh ghi RISC-V: gọi hàm và gọi syscall',
  labels: ['1. Thanh ghi để làm gì', '2. Gọi trace(32)', '3. Stub nạp a7', '4. Kết quả về a0'],
  say: [
    'Thanh ghi là biến của CPU. Đối số đi vào a0..a7, kết quả quay ra ở a0.',
    'trace(32) là lời gọi hàm thường: trình biên dịch đặt 32 vào a0.',
    'Stub nạp thêm số hiệu syscall vào a7, rồi ecall. Nhân đọc a7 để biết gọi hàm nào.',
    'Nhân ghi kết quả vào a0, ret quay về, và chương trình đọc kết quả từ a0.',
  ],
  notes: [
    'a0..a7 là thanh ghi đối số; a0 và a1 cũng chứa giá trị trả về. ra giữ địa chỉ quay về, sp là đỉnh stack.',
    's0..s11 hàm được gọi phải giữ nguyên (callee-saved); t0..t6 là thanh ghi tạm, hàm gọi không được trông chờ chúng còn nguyên.',
    'Với syscall, quy ước của xv6: số hiệu trong a7, đối số a0..a5, kết quả trong a0. Stub do user/usys.pl sinh ra.',
  ],
  body: (s) =>
    s === 0 ? (
      <Row gap={24} className="flex-wrap">
        <Struct kind="reg" name="a0 - a7" w={300}>
          <p className="text-[18px]">
            đối số vào
            <br />a0 cũng là kết quả ra
            <br />a7 = số hiệu syscall
          </p>
        </Struct>
        <Struct kind="reg" name="ra" w={230}>
          <p className="text-[18px]">địa chỉ quay về sau ret</p>
        </Struct>
        <Struct kind="reg" name="sp" w={230}>
          <p className="text-[18px]">đỉnh stack hiện tại</p>
        </Struct>
        <Struct kind="reg" name="s0 - s11" w={260}>
          <p className="text-[18px]">hàm được gọi phải giữ nguyên</p>
        </Struct>
        <Struct kind="reg" name="t0 - t6" w={260}>
          <p className="text-[18px]">tạm, dùng xong là bỏ</p>
        </Struct>
      </Row>
    ) : (
      <Row gap={30}>
        <Col gap={16}>
          {s === 1 && <CodeBox title="user/trace.c" lines={[{ t: 'trace(32);', note: 'gọi hàm thường' }]} hot={[0]} w={420} />}
          {s === 2 && (
            <CodeBox
              title="user/usys.S (sinh từ usys.pl)"
              w={470}
              lines={[{ t: 'trace:' }, { t: '  li a7, 23', note: 'a7 = SYS_trace' }, { t: '  ecall', note: 'xin nhân' }, { t: '  ret', note: 'về, a0 = kết quả' }]}
              hot={[1, 2]}
            />
          )}
          {s === 3 && <CodeBox title="user/trace.c" w={470} lines={[{ t: 'int r = trace(32);', note: 'r lấy từ a0' }]} hot={[0]} />}
        </Col>
        <Arrow why={s === 3 ? 'ret mang a0 về' : 'đặt vào thanh ghi'} tone={T.accent} active len={110} dir={s === 3 ? 'left' : 'right'} />
        <Col gap={14}>
          <Reg name="a0" v={s === 3 ? '0' : '32'} hot={s !== 2} />
          <Reg name="a7" v={s >= 2 ? '23' : '·'} hot={s === 2} />
        </Col>
      </Row>
    ),
})

/* ------------------------------------------------------------------ */
/* 7-8. Vòng đời một syscall (chiều vào / chiều ra)                    */
/* ------------------------------------------------------------------ */
export const LIFE_ACTORS: SeqActor[] = [
  { id: 'app', kind: 'ufn', name: 'Chương trình', sub: 'gọi trace(32)' },
  { id: 'stub', kind: 'ufn', name: 'Stub', sub: 'user/usys.S' },
  { id: 'cpu', kind: 'cpu', name: 'CPU', sub: 'phần cứng' },
  { id: 'tramp', kind: 'kfn', name: 'Trampoline + trap', sub: 'uservec, usertrap' },
  { id: 'sys', kind: 'kfn', name: 'syscall()', sub: 'kernel/syscall.c' },
  { id: 'impl', kind: 'kfn', name: 'sys_trace()', sub: 'kernel/sysproc.c' },
]
const K = '#e88fb0'
export const LIFE_IN: SeqMsg[] = [
  { from: 'app', to: 'stub', text: 'trace(32)', why: 'gọi hàm thường, a0 = 32', zone: 'USER', tone: T.link },
  { from: 'stub', to: 'stub', text: 'li a7, 23', why: 'ghi số hiệu syscall', zone: 'USER', tone: T.link },
  { from: 'stub', to: 'cpu', text: 'ecall', why: 'xin nhân phục vụ', zone: 'USER', tone: T.accent },
  { from: 'cpu', to: 'tramp', text: 'bẫy: nhảy tới stvec', why: 'lên S-mode, sepc = chỗ ecall', zone: 'KERNEL', tone: T.accent },
  { from: 'tramp', to: 'tramp', text: 'uservec: lưu 31 thanh ghi', why: 'vào trapframe để lát khôi phục', zone: 'KERNEL', tone: K },
  { from: 'tramp', to: 'sys', text: 'usertrap() gọi syscall()', why: 'scause = 8: là ecall', zone: 'KERNEL', tone: K },
  { from: 'sys', to: 'impl', text: 'syscalls[a7]()', why: 'a7 = 23: tra bảng ra sys_trace', zone: 'KERNEL', tone: K },
]
export const LIFE_OUT: SeqMsg[] = [
  { from: 'impl', to: 'sys', text: 'return 0', why: 'kết quả của sys_trace', zone: 'KERNEL', tone: K, ret: true },
  { from: 'sys', to: 'sys', text: 'trapframe->a0 = 0', why: 'chỗ user sẽ đọc kết quả', zone: 'KERNEL', tone: K },
  { from: 'sys', to: 'tramp', text: 'usertrap() xong, userret', why: 'đổi lại bảng trang user, nạp lại 31 thanh ghi', zone: 'KERNEL', tone: K, ret: true },
  { from: 'tramp', to: 'cpu', text: 'sret', why: 'hạ về U-mode, nhảy tới sepc (sau ecall)', zone: 'KERNEL', tone: T.sage },
  { from: 'cpu', to: 'stub', text: 'chạy tiếp lệnh sau ecall', why: 'đã ở U-mode', zone: 'USER', tone: T.sage, ret: true },
  { from: 'stub', to: 'app', text: 'ret: trace() trả a0', why: 'chương trình đọc a0 = 0', zone: 'USER', tone: T.sage, ret: true },
]

const LIFE_IN_SLIDE = slide({
  id: 'primer-life-in',
  zoom: 1.2,
  section: 'intro',
  phase: 'xv6',
  title: 'Vòng đời một syscall (1): từ user vào nhân',
  labels: ['1. Gọi hàm', '2. Nạp a7', '3. ecall', '4. CPU bẫy', '5. Lưu thanh ghi', '6. usertrap', '7. Tra bảng'],
  say: [
    'Chương trình gọi trace(32) như gọi hàm C bình thường.',
    'Stub ghi 23, số hiệu của trace, vào a7.',
    'ecall: lệnh duy nhất cho phép nhờ nhân.',
    'CPU tự lên S-mode và nhảy tới địa chỉ trong stvec. Không có chương trình nào cần làm gì.',
    'Mã trampoline cất 31 thanh ghi vào trapframe để lát nữa trả lại y nguyên.',
    'usertrap() thấy scause = 8 nên biết đây là syscall, gọi syscall().',
    'syscall() lấy a7 làm chỉ số vào bảng syscalls[] và gọi đúng hàm.',
  ],
  notes: [
    'Hàm trace() trong user là stub do user/usys.pl sinh: li a7, SYS_trace; ecall; ret.',
    'ecall làm CPU: đặt scause = 8, lưu sepc, lên S-mode, nhảy tới stvec. Trong xv6 stvec trỏ tới uservec ở trampoline.S.',
    'uservec dùng sscratch để lấy được một thanh ghi trống, lưu 31 thanh ghi vào trapframe, đổi sang stack và bảng trang của nhân rồi nhảy vào usertrap().',
    'usertrap() cộng epc thêm 4 để quay về lệnh sau ecall, rồi gọi syscall(); syscall() tra syscalls[a7].',
  ],
  body: (s) => <Seq actors={LIFE_ACTORS} msgs={LIFE_IN} upto={s + 1} rowH={46} />,
})

const LIFE_OUT_SLIDE = slide({
  id: 'primer-life-out',
  zoom: 1.2,
  section: 'intro',
  phase: 'xv6',
  title: 'Vòng đời một syscall (2): từ nhân trở về user',
  labels: ['1. Trả kết quả', '2. Ghi a0', '3. userret', '4. sret', '5. Chạy tiếp', '6. ret'],
  say: [
    'sys_trace chạy xong và trả về một số.',
    'syscall() ghi số đó vào a0 của trapframe, vì lát nữa userret sẽ nạp a0 từ đây.',
    'usertrap() xong thì userret đổi lại bảng trang user và khôi phục 31 thanh ghi.',
    'sret hạ CPU về U-mode và nhảy tới sepc, đã được cộng 4 nên là lệnh sau ecall.',
    'CPU chạy tiếp trong stub, lúc này đã là U-mode.',
    'ret quay về chương trình. Kết quả nằm sẵn trong a0.',
  ],
  notes: [
    'Chiều về: kết quả của syscalls[num]() được gán vào p->trapframe->a0.',
    'prepare_return() tắt ngắt và đặt lại stvec; userret đổi satp về bảng trang user, nạp 31 thanh ghi từ trapframe, rồi sret.',
    'Vì epc đã cộng 4 lúc vào, sret quay về lệnh ngay sau ecall, tức lệnh ret của stub.',
  ],
  body: (s) => <Seq actors={LIFE_ACTORS} msgs={LIFE_OUT} upto={s + 1} rowH={52} />,
})

/* ------------------------------------------------------------------ */
/* 7b. Vì sao đường vào nhân phải dài: ecall, trampoline, trapframe    */
/* ------------------------------------------------------------------ */
const ECALL_MIN = slide({
  id: 'primer-ecall-min',
  zoom: 1.2,
  section: 'intro',
  phase: 'xv6',
  title: 'ecall: CPU chỉ làm tối thiểu',
  labels: ['1. Ngay trước ecall', '2. CPU tự làm', '3. CPU không làm', '4. Vì sao chia như vậy'],
  say: [
    'Giả sử chương trình gọi read(fd, buf, 10). Stub đã xếp sẵn a7 = 5, a0, a1, a2 là đối số.',
    'ecall chỉ làm vài việc nhỏ: lên S-mode, ghi sepc và scause, rồi nhảy tới stvec.',
    'Nhưng CPU không đổi bảng trang, không đổi stack, không lưu thanh ghi nào. Lúc này CPU là S-mode mà vẫn dùng bảng trang của user.',
    'Phần cứng giữ lệnh đơn giản. Cách lưu trạng thái và tổ chức xử lý để phần mềm nhân tự quyết.',
  ],
  notes: [
    'Khi ecall từ U-mode, phần cứng: scause = 8; sepc = địa chỉ của chính lệnh ecall; sstatus.SPP = 0 (mức trước là U), SPIE = SIE rồi SIE = 0 (tắt ngắt); chuyển lên S-mode; pc = stvec.',
    'Ngay sau ecall: satp vẫn là bảng trang user, sp vẫn là stack user, 31 thanh ghi vẫn mang dữ liệu của user. Nếu nhân ghi đè bất kỳ thanh ghi nào trước khi lưu, chương trình user mất trạng thái.',
    'Chính vì vậy uservec phải làm tiếp: lưu thanh ghi vào trapframe, đổi sp và satp, rồi mới nhảy vào mã C.',
    'stvec do nhân đặt: trong user trỏ uservec (trampoline.S); khi đã ở nhân, usertrap() đặt lại thành kernelvec.',
  ],
  body: (s) =>
    s === 0 ? (
      <Struct kind="reg" name="Ngay trước ecall" w={560}>
        <Fields
          keyW={170}
          rows={[
            { k: 'privilege', v: 'U-mode' },
            { k: 'satp', v: 'bảng trang user' },
            { k: 'sp', v: 'stack user' },
            { k: 'a7', v: '5 (SYS_read)', hot: true },
            { k: 'a0, a1, a2', v: 'fd, buf, 10', hot: true },
          ]}
        />
      </Struct>
    ) : (
      <Col gap={14}>
        <Row gap={26} className="items-stretch">
          <Zone title="CPU TỰ LÀM" tone={T.sage} className="w-[470px]">
            <Fields
              keyW={150}
              size={17}
              rows={[
                { k: 'privilege', v: 'U lên S', hot: s === 1 },
                { k: 'sepc', v: 'địa chỉ lệnh ecall', hot: s === 1 },
                { k: 'scause', v: '8 (ecall từ U)', hot: s === 1 },
                { k: 'sstatus', v: 'SPP = U, tắt ngắt', hot: s === 1 },
                { k: 'pc', v: 'stvec = uservec', hot: s === 1 },
              ]}
            />
          </Zone>
          <Zone title="CPU KHÔNG LÀM" tone={T.accent} className="w-[470px]">
            <Fields
              keyW={150}
              size={17}
              rows={[
                { k: 'satp', v: 'vẫn bảng trang user', hot: s >= 2 },
                { k: 'sp', v: 'vẫn stack user', hot: s >= 2 },
                { k: 'a0..a7, ra...', v: 'chưa lưu gì', hot: s >= 2 },
              ]}
            />
          </Zone>
        </Row>
        <Reveal when={s === 3}>
          <p className="text-[19px]" style={{ color: T.muted }}>
            Phần cứng giữ lệnh đơn giản; nhân tự quyết cách lưu trạng thái và đổi môi trường.
          </p>
        </Reveal>
      </Col>
    ),
})

const TRAMP_WHY = slide({
  id: 'primer-trampoline-why',
  zoom: 1.2,
  section: 'intro',
  phase: 'xv6',
  title: 'Vì sao cần trampoline',
  labels: ['1. Bài toán', '2. Cùng một địa chỉ ảo', '3. Đổi satp vẫn chạy tiếp', '4. User không chạm được'],
  say: [
    'Sau ecall CPU là S-mode nhưng satp vẫn là bảng user, nên nhân chưa thấy được bộ nhớ của mình.',
    'Giải pháp: một trang mã được ánh xạ ở cùng địa chỉ ảo TRAMPOLINE trong cả bảng user lẫn bảng nhân.',
    'Lệnh csrw satp đổi bảng trang ngay giữa chừng. Lệnh kế tiếp vẫn nằm đúng địa chỉ cũ, nên CPU lấy lệnh được.',
    'Trong bảng user, trang này không có cờ U, nên chương trình user không đọc hay chạy được nó.',
  ],
  notes: [
    'Nếu mã đổi satp nằm ở địa chỉ X mà bảng nhân không có X, thì ngay sau csrw satp CPU không lấy nổi lệnh kế tiếp. Vì vậy hai bảng phải cùng ánh xạ X tới cùng một trang vật lý.',
    'mappages(TRAMPOLINE, PTE_R | PTE_X) cho bảng user: không có PTE_U. Còn TRAPFRAME ánh xạ PTE_R | PTE_W, cũng không có PTE_U.',
    'Trapframe là trang riêng của mỗi process (kalloc cấp) nhưng luôn nằm ở cùng địa chỉ ảo TRAPFRAME, nên uservec dùng li a0, TRAPFRAME mà không cần biết process nào.',
    'trampoline.S: sfence.vma, csrw satp, sfence.vma. Cái đầu chờ các truy cập bộ nhớ trước đó xong, cái sau bỏ các mục cũ trong TLB.',
  ],
  body: (s) => (
    <Col gap={10}>
      <Row gap={22} className="items-center">
        <Struct kind="pt" name="Bảng trang user" w={330} hot={s === 0 || s === 3}>
          <Fields
            keyW={120}
            size={16}
            rows={[
              { k: 'TRAPFRAME', v: 'R W, không U', hot: s === 3 },
              { k: 'TRAMPOLINE', v: 'R X, không U', hot: s >= 1 },
              { k: 'text, data...', v: 'có U', dim: s >= 1 },
            ]}
          />
        </Struct>
        <Arrow dir="right" why={s >= 1 ? 'cùng VA TRAMPOLINE' : 'chưa có gì chung'} tone={T.accent} active={s >= 1} show={s >= 1} len={80} />
        <Struct kind="kfn" name="Trang trampoline (PA)" w={300} hot={s === 1 || s === 2}>
          <p className="mono text-[16px]">uservec / userret</p>
          <p className="mt-1 text-[15px]" style={{ color: T.muted }}>
            một trang vật lý duy nhất
          </p>
        </Struct>
        <Arrow dir="left" why={s >= 1 ? 'cùng VA TRAMPOLINE' : 'chưa có gì chung'} tone={T.accent} active={s >= 1} show={s >= 1} len={80} />
        <Struct kind="pt" name="Bảng trang nhân" w={300} hot={s === 2}>
          <Fields
            keyW={120}
            size={16}
            rows={[
              { k: 'TRAMPOLINE', v: 'R X', hot: s >= 1 },
              { k: 'KERNBASE...', v: 'nhân + RAM' },
            ]}
          />
        </Struct>
      </Row>
      <Reveal when={s === 2}>
        <CodeBox
          title="trampoline.S: uservec"
          w={520}
          lines={[{ t: 'csrw satp, t1', note: 'đổi sang bảng nhân' }, { t: 'sfence.vma zero, zero', note: 'bỏ mục TLB cũ' }, { t: 'jalr t0', note: 'lệnh kế tiếp vẫn lấy được' }]}
          hot={[0]}
        />
      </Reveal>
    </Col>
  ),
})

const TRAP_WHY = slide({
  id: 'primer-trap-why',
  zoom: 1.2,
  section: 'intro',
  phase: 'xv6',
  title: 'Vì sao syscall phải đi đường dài',
  labels: ['1. Nhân chuẩn bị sẵn', '2. Vì sao stack riêng', '3. Vì sao sepc + 4', '4. Năm điều phải giữ'],
  say: [
    'Lần trước khi quay về user, nhân đã ghi sẵn bốn giá trị vào trapframe để uservec đọc ra dùng.',
    'sp đang trỏ stack user, do user kiểm soát. Nhân không được chạy trên stack đó, nên đổi sang kernel stack của process.',
    'ecall để sepc ở chính lệnh ecall. Cộng 4 để sret quay về lệnh kế tiếp, không gọi syscall lặp lại.',
    'Mọi bước của trampoline và trapframe đều phục vụ năm điều này.',
  ],
  notes: [
    'prepare_return() điền kernel_satp, kernel_sp, kernel_trap, kernel_hartid vào trapframe; uservec đọc lại chúng bằng ld ở các offset 0, 8, 16, 32.',
    'kernel_hartid nằm trong thanh ghi tp: uservec nạp lại tp để cpuid() trong nhân đúng, vì user có thể đã dùng tp.',
    'usertrap() cộng epc thêm 4 (độ dài một lệnh RISC-V thường) chỉ trong nhánh scause == 8. Với lỗi trang, epc giữ nguyên để chạy lại lệnh bị lỗi.',
    'Thanh ghi a0 được tạm cất vào sscratch trước, để uservec mượn a0 làm con trỏ tới TRAPFRAME rồi mới lưu a0 thật vào trapframe.',
  ],
  body: (s) =>
    s === 3 ? (
      <Terms
        items={[
          { abbr: '1', full: 'Không mất trạng thái user', vi: 'lưu thanh ghi vào trapframe' },
          { abbr: '2', full: 'Có bảng trang của nhân', vi: 'đổi satp, nhờ trampoline cùng VA' },
          { abbr: '3', full: 'Có stack an toàn', vi: 'đổi sp sang kernel stack' },
          { abbr: '4', full: 'User không chạm vào nhân', vi: 'trampoline không có cờ U' },
          { abbr: '5', full: 'Quay về đúng chỗ', vi: 'epc + 4, userret nạp lại, sret' },
        ]}
      />
    ) : s === 0 ? (
      <Terms
        items={[
          { abbr: 'kernel_satp', full: 'bảng trang của nhân', vi: 'uservec nạp vào satp', src: 'offset 0' },
          { abbr: 'kernel_sp', full: 'đỉnh kernel stack', vi: 'uservec nạp vào sp', src: 'offset 8' },
          { abbr: 'kernel_trap', full: 'địa chỉ usertrap()', vi: 'uservec nhảy tới đây', src: 'offset 16' },
          { abbr: 'kernel_hartid', full: 'số hiệu CPU', vi: 'nạp lại vào tp cho cpuid()', src: 'offset 32' },
        ]}
      />
    ) : s === 1 ? (
      <Row gap={26}>
        <Struct kind="mem" name="stack user" w={330} hot={false}>
          <p className="text-[17px]">do user kiểm soát: có thể trỏ sai chỗ hoặc chứa dữ liệu độc</p>
        </Struct>
        <Arrow dir="right" why="uservec: ld sp, 8(a0)" tone={T.accent} active len={120} />
        <Struct kind="mem" name="kernel stack" w={330} hot>
          <p className="text-[17px]">do nhân cấp riêng cho process: hàm C của nhân chạy ở đây</p>
        </Struct>
      </Row>
    ) : (
      <CodeBox
        title="kernel/trap.c: usertrap()"
        w={640}
        lines={[
          { t: 'if (r_scause() == 8) {', note: 'là syscall' },
          { t: '  p->trapframe->epc += 4;', note: 'lệnh sau ecall' },
          { t: '  intr_on();' },
          { t: '  syscall();' },
          { t: '}' },
        ]}
        hot={[1]}
      />
    ),
})

/* ------------------------------------------------------------------ */
/* 9. Bit và hex                                                       */
/* ------------------------------------------------------------------ */
const bits = (n: number, w = 8) => n.toString(2).padStart(w, '0').split('')
const L8 = [7, 6, 5, 4, 3, 2, 1, 0]
const BITS = slide({
  id: 'primer-bits',
  zoom: 1.35,
  section: 'intro',
  title: 'Bit, bitmask và hệ hex',
  labels: ['1. Bit là công tắc', '2. Bật bit: 1 << 5', '3. Kiểm tra bit: AND', '4. 4 bit = 1 chữ số hex', '5. Đọc cờ của PTE'],
  say: [
    'Một số nguyên là một dãy công tắc. Bit số 5 bật nghĩa là cộng thêm 2 mũ 5 = 32.',
    '1 << 5 là số 1 bị đẩy sang trái 5 chỗ. Kết quả 32 chỉ có đúng bit 5 bật.',
    'AND với mask: còn lại khác 0 thì bit đó đang bật. Syscall số 5 được in, số 2 bị bỏ.',
    'Hex là cách viết gọn: cứ 4 bit thành 1 chữ số. 0001 là 1, 0111 là 7, ghép lại 0x17.',
    '0x17 = bật bit 0, 1, 2, 4 = V, R, W, U: một trang của user, đọc và ghi được.',
  ],
  notes: [
    'tracemask là số nguyên; bit n bật nghĩa là theo dõi syscall số n. trace 32 = 1 << SYS_read (5).',
    'Điều kiện in của syscall(): (1U << num) & p->tracemask khác 0.',
    '0x17 là 0001 0111 nhị phân. Tám bit thấp của PTE là cờ: V R W X U G A D từ bit 0 đến bit 7; riscv.h của xv6 định nghĩa V, R, W, X, U, và Lab 2 thêm A.',
  ],
  body: (s) => {
    const names = ['D', 'A', 'G', 'U', 'X', 'W', 'R', 'V']
    if (s === 0)
      return (
        <Col gap={22}>
          <Struct kind="array" name="mask = 32">
            <Cells items={bits(32)} labels={L8} hot={[2]} cw={74} ch={48} size={22} />
          </Struct>
          <p className="mono text-[22px]" style={{ color: T.muted }}>
            bit 5 bật: 2<sup>5</sup> = 32
          </p>
        </Col>
      )
    if (s === 1)
      return (
        <Col gap={14}>
          <Struct kind="array" name="1">
            <Cells items={bits(1)} labels={L8} hot={[7]} cw={74} ch={44} size={22} />
          </Struct>
          <Arrow dir="down" why="<< 5: dịch trái 5 chỗ" tone={T.accent} active len={44} />
          <Struct kind="array" name="1 << 5 = 32" hot>
            <Cells items={bits(32)} labels={L8} hot={[2]} cw={74} ch={44} size={22} />
          </Struct>
        </Col>
      )
    if (s === 2)
      return (
        <Row gap={40} className="items-start">
          {[5, 2].map((num) => (
            <Struct key={num} kind="array" name={`syscall số ${num}`}>
              <Col gap={6}>
                <Cells items={bits(32)} labels={L8} hot={[2]} cw={54} ch={38} size={18} />
                <span className="mono text-[14px]" style={{ color: T.muted }}>mask</span>
                <Cells items={bits(1 << num)} index={false} hot={[7 - num]} cw={54} ch={38} size={18} />
                <span className="mono text-[14px]" style={{ color: T.muted }}>1 &lt;&lt; {num}</span>
                <Cells items={bits(32 & (1 << num))} index={false} hot={num === 5 ? [2] : []} cw={54} ch={38} size={18} />
                <span className="mono text-[17px] font-bold" style={{ color: num === 5 ? T.accent : T.soft }}>
                  AND = {32 & (1 << num)} {num === 5 ? '→ in ra' : '→ bỏ qua'}
                </span>
              </Col>
            </Struct>
          ))}
        </Row>
      )
    if (s === 3)
      return (
        <Col gap={12}>
          <Struct kind="array" name="bit">
            <Cells items={bits(0x17)} labels={L8} cw={64} ch={44} size={22} hot={[3, 5, 6, 7]} />
          </Struct>
          <Row gap={0} className="mono text-[22px]">
            <span className="w-[256px] text-center" style={{ color: T.accent }}>0001 = 1</span>
            <span className="w-[256px] text-center" style={{ color: T.accent }}>0111 = 7</span>
          </Row>
          <Arrow dir="down" why="ghép lại" tone={T.accent} active len={34} />
          <p className="mono text-[40px] font-bold" style={{ color: T.accent }}>0x17</p>
        </Col>
      )
    return (
      <Col gap={14}>
        <Struct kind="pt" name="PTE: 8 bit cờ, 0x17">
          <Cells items={bits(0x17)} labels={names} hot={[3, 5, 6, 7]} kind="pt" cw={74} ch={46} size={22} />
        </Struct>
        <Row gap={16}>
          <Fields rows={[{ k: 'V', v: 'hợp lệ', hot: true }, { k: 'R', v: 'đọc được', hot: true }, { k: 'W', v: 'ghi được', hot: true }]} keyW={40} />
          <Fields rows={[{ k: 'X', v: 'không chạy được', dim: true }, { k: 'U', v: 'user được dùng', hot: true }, { k: 'A', v: 'chưa truy cập', dim: true }]} keyW={40} />
        </Row>
      </Col>
    )
  },
})

/* ------------------------------------------------------------------ */
/* 10. Bốn kỹ thuật C                                                  */
/* ------------------------------------------------------------------ */
const CPTR = slide({
  id: 'primer-c-kernel',
  zoom: 1.1,
  section: 'intro',
  title: 'Bốn thứ trong C mà nhân xv6 dùng',
  labels: ['1. Bảng con trỏ hàm', '2. Hàm cũng có địa chỉ', '3. Ép kiểu = đổi cách đọc', '4. Padding trong struct'],
  say: [
    'syscalls[] là mảng. Ô số 23 chứa sys_trace. Gọi syscalls[23]() là gọi sys_trace().',
    'Mã hàm nằm trong RAM nên hàm có địa chỉ. (uint64)sys_trace chỉ là số địa chỉ đó.',
    'Ép kiểu không đổi byte nào trong RAM. Nó chỉ nói đọc 4 byte này theo kiểu nào.',
    'uint64 phải nằm ở địa chỉ chia hết cho 8, nên trình biên dịch chèn 4 byte đệm. Cả struct là 16 byte.',
  ],
  notes: [
    'static uint64 (*syscalls[])(void) = { [SYS_trace] = sys_trace, ... } khởi tạo theo chỉ số; ô không gán là NULL nên syscall() kiểm tra syscalls[num] trước khi gọi.',
    'Mọi hàm sys_* cùng kiểu uint64 (void) để đặt chung vào một mảng; đối số được đọc riêng bằng argint(), argaddr().',
    'Ép (int *)p không thay đổi dữ liệu. Với little-endian, 4 byte 01 00 00 00 đọc thành int là 1.',
    'Padding: struct { int a; uint64 b; } có sizeof 16. Quan trọng với struct sysinfo của Lab 1 khi tính kích thước vùng đệm.',
  ],
  body: (s) => {
    if (s === 0)
      return (
        <Row gap={36}>
          <Col gap={14}>
            <Struct kind="array" name="syscalls[ ]  (mảng con trỏ hàm)">
              <Cells items={['', 'sys_trace', 'sys_sysinfo', '', 'sys_pgaccess']} base={22} hot={[1]} cw={118} ch={44} size={15} />
            </Struct>
            <p className="mono text-[15px]" style={{ color: T.muted }}>chỉ số 22 … 26 (rút gọn)</p>
          </Col>
          <Arrow why="syscalls[23]" tone={T.accent} active len={80} />
          <CodeBox
            title="kernel/syscall.c"
            zone="kernel"
            w={470}
            lines={[{ t: 'uint64 (*f)(void);', note: 'f: con trỏ tới hàm' }, { t: 'f = syscalls[23];', note: 'f = sys_trace' }, { t: 'ret = f();', note: 'gọi sys_trace()' }]}
            hot={[0, 1, 2]}
          />
        </Row>
      )
    if (s === 1)
      return (
        <Row gap={30}>
          <Struct kind="mem" name="RAM: mã của sys_trace()" w={380}>
            <Cells items={['·', '·', '·', '·']} labels={['A', 'A+1', 'A+2', 'A+3']} kind="mem" hot={[0]} cw={84} ch={44} />
            <p className="mono mt-2 text-[14px]" style={{ color: T.muted }}>A = địa chỉ byte đầu của hàm</p>
          </Struct>
          <Arrow why="lấy địa chỉ" tone={T.accent} active len={90} />
          <CodeBox title="C" zone="kernel" w={420} lines={[{ t: 'uint64 a = (uint64)sys_trace;', note: 'a = A' }, { t: 'char *p = (char *)a;', note: 'quay lại con trỏ' }]} hot={[0]} />
        </Row>
      )
    if (s === 2)
      return (
        <Row gap={36}>
          <Struct kind="mem" name="RAM: 4 byte" w={340}>
            <Cells items={['01', '00', '00', '00']} labels={['A', 'A+1', 'A+2', 'A+3']} kind="mem" hot={[0, 1, 2, 3]} cw={74} ch={44} />
          </Struct>
          <Col gap={14}>
            <CodeBox title="đọc kiểu int" w={400} lines={[{ t: 'int *p = (int *)A;', note: '*p = 1' }]} hot={[0]} />
            <CodeBox title="đọc kiểu char" w={400} lines={[{ t: 'char *q = (char *)A;', note: 'q[0]=1, q[1]=0 ...' }]} />
          </Col>
        </Row>
      )
    return (
      <Col gap={14}>
        <Struct kind="mem" name="struct { int a; uint64 b; }  = 16 byte">
          <Cells
            items={['a', 'a', 'a', 'a', '', '', '', '', 'b', 'b', 'b', 'b', 'b', 'b', 'b', 'b']}
            kind="mem"
            hot={[8, 9, 10, 11, 12, 13, 14, 15]}
            cw={60}
            ch={42}
          />
        </Struct>
        <p className="text-[18px]" style={{ color: T.muted }}>
          4 byte trống (·) là padding. 4 + 8 = 12 nhưng sizeof = 16
        </p>
      </Col>
    )
  },
})

/* ------------------------------------------------------------------ */
/* 11. Bản đồ bộ nhớ                                                   */
/* ------------------------------------------------------------------ */
const MEMMAP = slide({
  id: 'primer-memmap',
  zoom: 1.2,
  section: 'intro',
  title: 'Bản đồ bộ nhớ: tiến trình và nhân',
  labels: ['1. Hai bản đồ', '2. Lab 0 ở đâu', '3. Lab 1 ở đâu', '4. Lab 2 ở đâu'],
  say: [
    'Trái: không gian ảo của một tiến trình. Phải: RAM vật lý, nơi nhân và mọi trang nằm.',
    'Lab 0: đối số syscall nằm trong trapframe, ngay dưới trampoline ở đỉnh địa chỉ ảo.',
    'Lab 1: proc[], ftable nằm trong vùng dữ liệu của nhân. Đây là thứ sysinfo đọc.',
    'Lab 2: mọi trang user, bảng trang và RAM trống đều lấy từ vùng RAM còn trống. Đây là thứ cần đếm và in.',
  ],
  notes: [
    'Trái là không gian địa chỉ ảo user của xv6: text, data, stack (1 trang + guard), heap, rồi TRAPFRAME và TRAMPOLINE ở đỉnh (MAXVA).',
    'Phải là bản đồ vật lý của QEMU virt: thiết bị ở địa chỉ thấp (UART0 0x10000000, VIRTIO0 0x10001000, PLIC 0x0c000000), RAM bắt đầu ở KERNBASE 0x80000000, kết thúc ở PHYSTOP.',
    'Nhân nằm ở đầu RAM; phần còn lại từ ký hiệu end tới PHYSTOP là trang trống do kalloc() cấp.',
  ],
  body: (s) => (
    <Row gap={50} className="items-start">
      <MemMap
        title="VA của một tiến trình"
        titleKind="proc"
        w={470}
        hot={s === 1 ? ['tf', 'tramp'] : s === 3 ? ['heap', 'stack', 'data'] : []}
        segs={[
          { id: 'tramp', label: 'trampoline', sub: 'mã vào/ra nhân', addr: 'MAXVA', kind: 'kfn' },
          { id: 'tf', label: 'trapframe', sub: '31 thanh ghi user', addr: '-4 KB', kind: 'reg' },
          { id: 'heap', label: 'heap', sub: 'sbrk lớn lên', addr: '', kind: 'mem', h: 34 },
          { id: 'stack', label: 'stack + guard', sub: '1 trang', addr: '', kind: 'mem', h: 34 },
          { id: 'data', label: 'data + bss', addr: '', kind: 'mem', h: 34 },
          { id: 'text', label: 'text (mã)', addr: '0', kind: 'mem', h: 34 },
        ]}
      />
      <MemMap
        title="PA: RAM và thiết bị"
        w={500}
        hot={s === 2 ? ['kdata'] : s === 3 ? ['free'] : []}
        segs={[
          { id: 'free', label: 'RAM trống: các trang 4 KB', sub: 'kalloc cấp', addr: 'PHYSTOP', kind: 'pt', h: 64 },
          { id: 'kdata', label: 'dữ liệu nhân', sub: 'proc[], ftable', addr: 'end', kind: 'file' },
          { id: 'ktext', label: 'mã nhân', addr: 'KERNBASE', kind: 'kfn' },
          { id: 'dev', label: 'UART, virtio, PLIC', sub: 'thiết bị', addr: '0x0c00_0000', kind: 'disk' },
        ]}
      />
    </Row>
  ),
})

export const PRIMER_V2 = [PRIV, ROADMAP, GLOSSARY_SLIDE, ABI, LIFE_IN_SLIDE, LIFE_OUT_SLIDE, ECALL_MIN, TRAMP_WHY, TRAP_WHY, BITS, CPTR, MEMMAP]
