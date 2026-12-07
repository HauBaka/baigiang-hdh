// Lab 1, phần "To investigate and report" của đề: mỗi mục trích code xv6 và chạy animation theo từng dòng.
import { motion } from 'motion/react'
import { T } from '@/diagram/tokens'
import { alpha, Arrow, Cells, Chip, CodeBox, Col, KIND, Row, slide, Struct } from '@/viz/kit'

const FC = KIND.file.c
const PC = KIND.proc.c

const pill = (label: string, tone: string, on?: boolean) => (
  <span
    key={label}
    className="mono rounded-full border px-3 py-1 text-[16px] font-semibold"
    style={{ color: tone, borderColor: alpha(tone, on ? 1 : 0.5), background: alpha(tone, on ? 0.25 : 0.08) }}
  >
    {label}
  </span>
)

/* ------------------------------------------------------------------ */
/* Tổng quan: đề yêu cầu gì, nhóm làm theo thứ tự nào                  */
/* ------------------------------------------------------------------ */
const FLOW = [
  ['1. Tìm hiểu', 'hiểu file và tiến trình trong xv6'],
  ['2. Thiết kế', 'struct sysinfo cần chứa gì'],
  ['3. Nối syscall', 'số 24, bảng syscalls[], usys.pl'],
  ['4. Gom file', 'duyệt ftable dưới ftable.lock'],
  ['5. Gom tiến trình', 'duyệt proc[], khớp file theo địa chỉ'],
  ['6. Trả về', 'copyout, khóa vùng đệm tĩnh'],
  ['7. Kiểm thử', 'sysinfotest: 9 nhóm, 37 kiểm tra'],
]
export const OVERVIEW = slide({
  id: 'lab1-overview',
  section: 'lab1',
  phase: 'problem',
  title: 'Lab 1: đề yêu cầu gì và nhóm làm theo thứ tự nào',
  zoom: 1.2,
  labels: ['1. Đề có hai phần', '2. Bảy bước của nhóm', '3. Vì sao tìm hiểu trước'],
  say: [
    'Đề có hai phần: tìm hiểu và báo cáo sáu mục về file và tiến trình, rồi cài syscall sysinfo.',
    'Nhóm làm theo bảy bước. Sáu mục tìm hiểu là bước 1, vì sysinfo phải đọc đúng các cấu trúc đó.',
    'Cần biết ofile[] và ftable để gom file, biết proc và state để gom tiến trình, biết scheduler để có nsched.',
  ],
  notes: [
    'To investigate and report (đề): ofile[] của struct proc và file[] của ftable; theo dõi sys_open; so sánh dùng fd trong open, dup, fork; trường pid, state, context; theo dõi sys_fork; cơ chế lập lịch scheduler, sched, yield.',
    'To implement: sysinfo trả số file đang mở và danh sách (type, mode, ref, các tiến trình tham chiếu); số tiến trình khác UNUSED và danh sách (pid, state, pid cha, số lần schedule, file đang mở); kèm chương trình sysinfotest.',
  ],
  body: (s) =>
    s === 0 ? (
      <Row gap={26} className="items-start">
        <Struct kind="array" name="To investigate and report" w={460}>
          <ol className="flex list-decimal flex-col gap-1 pl-5 text-[16px]">
            <li>ofile[] của proc, file[] của ftable</li>
            <li>sys_open: luồng chính</li>
            <li>fd trong open, dup, fork</li>
            <li>pid, state, context của proc</li>
            <li>sys_fork: luồng chính</li>
            <li>scheduler, sched, yield</li>
          </ol>
        </Struct>
        <Struct kind="kfn" name="To implement and report" w={440}>
          <p className="text-[17px]">syscall sysinfo: danh sách file đang mở và danh sách tiến trình</p>
          <p className="mt-2 text-[17px]">sysinfotest.c: test nhiều trường hợp</p>
        </Struct>
      </Row>
    ) : s === 1 ? (
      <Col gap={8}>
        {FLOW.map(([a, b], i) => (
          <motion.div
            key={a}
            className="mono flex w-[780px] items-center gap-4 rounded-[8px] border px-4 py-[7px] text-[17px]"
            style={{ borderColor: alpha(i === 0 ? T.accent : T.link, 0.5), background: alpha(i === 0 ? T.accent : T.link, i === 0 ? 0.18 : 0.07) }}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.07 }}
          >
            <b className="w-[190px]" style={{ color: i === 0 ? T.accent : T.ink }}>{a}</b>
            <span style={{ color: T.muted }}>{b}</span>
          </motion.div>
        ))}
      </Col>
    ) : (
      <Row gap={14}>
        {pill('ofile[], ftable', FC, true)}
        <Arrow why="biết chỗ lấy file" tone={T.accent} active len={120} />
        {pill('collect_files', T.accent, true)}
        <Arrow why="biết chỗ lấy tiến trình" tone={T.accent} active len={130} />
        {pill('collect_procs', T.accent, true)}
      </Row>
    ),
})

/* ------------------------------------------------------------------ */
/* Mục 1: ofile[] và ftable                                           */
/* ------------------------------------------------------------------ */
const OFILE_CODE = [
  { t: 'struct proc {                      // proc.h' },
  { t: '  struct file *ofile[NOFILE];', note: 'NOFILE = 16' },
  { t: '};' },
  { t: 'struct file {                      // file.h' },
  { t: '  enum { FD_NONE, FD_PIPE, FD_INODE, FD_DEVICE } type;' },
  { t: '  int ref;', note: 'bao nhiêu fd trỏ tới' },
  { t: '  char readable, writable;' },
  { t: '  struct inode *ip;  uint off;' },
  { t: '};' },
  { t: 'struct {                           // file.c' },
  { t: '  struct spinlock lock;' },
  { t: '  struct file file[NFILE];', note: 'NFILE = 100' },
  { t: '} ftable;' },
]
export const INV_OFILE = slide({
  id: 'lab1-inv-ofile',
  section: 'lab1',
  phase: 'xv6',
  title: 'Tìm hiểu 1: ofile[] của tiến trình và file[] của ftable',
  zoom: 1.1,
  labels: ['1. ofile[]: bảng của tiến trình', '2. struct file', '3. ftable: bảng chung', '4. Hai bảng nối nhau'],
  say: [
    'Mỗi tiến trình có mảng 16 con trỏ ofile[]. Chỉ số trong mảng chính là số fd.',
    'Mỗi phần tử trỏ tới một struct file: loại (pipe, inode, device), ref, quyền đọc ghi, vị trí off.',
    'Toàn hệ thống chỉ có một ftable với 100 struct file, bảo vệ bằng ftable.lock.',
    'ofile[fd] của hai tiến trình có thể trỏ cùng một struct file. Khi đó ref = 2.',
  ],
  notes: [
    'ofile[] là bảng riêng của từng tiến trình; ftable.file[] là bảng chung. Một struct file ứng với một lần open, không phải một tệp trên đĩa.',
    'f->ref đếm số fd (của mọi tiến trình) đang trỏ vào struct file đó; ref = 0 nghĩa là ô trống.',
  ],
  body: (s) => {
    const hot = [[1, 2], [3, 4, 5, 6, 7, 8], [9, 10, 11, 12], [1, 5, 11]][s]
    return (
      <Row gap={30} className="items-start">
        <CodeBox title="kernel/proc.h, file.h, file.c" zone="kernel" w={600} lines={OFILE_CODE} hot={hot} />
        <Col gap={16}>
          {(s === 0 || s === 3) && (
            <Struct kind="array" name={s === 0 ? 'p->ofile[16]' : 'A.ofile[ ]'} w={340}>
              <Cells items={s === 0 ? ['f0', 'f0', 'f0', '', ''] : ['f0', 'f0', 'f0', 'f1', '']} cw={58} ch={38} labels={['fd0', 'fd1', 'fd2', 'fd3', 'fd4']} hot={s === 3 ? [3] : []} />
            </Struct>
          )}
          {s === 3 && (
            <Struct kind="array" name="B.ofile[ ]" w={340}>
              <Cells items={['f0', 'f0', 'f0', '', 'f1']} cw={58} ch={38} labels={['fd0', 'fd1', 'fd2', 'fd3', 'fd4']} hot={[4]} />
            </Struct>
          )}
          {s === 1 && (
            <Struct kind="file" name="struct file" w={340}>
              <div className="mono flex flex-col gap-1 text-[16px]"><span>type = FD_INODE</span><span>ref = 1</span><span>readable = 1, writable = 0</span><span>off = 0</span></div>
            </Struct>
          )}
          {(s === 2 || s === 3) && (
            <Struct kind="array" name="ftable.file[100]" w={340} hot={s === 3}>
              <Cells items={['f0', 'f1', 'f2', 'f3', '']} cw={58} ch={38} hot={s === 3 ? [1] : []} labels={['9', s === 3 ? '2' : '1', '0', '0', '0']} />
              <p className="mono mt-1 text-[12.5px]" style={{ color: T.soft }}>số phía trên = ref</p>
            </Struct>
          )}
          {s === 3 && <Chip tone={FC}>fd3 của A và fd4 của B cùng trỏ f1, nên ref = 2</Chip>}
        </Col>
      </Row>
    )
  },
})

/* ------------------------------------------------------------------ */
/* Mục 2: sys_open                                                     */
/* ------------------------------------------------------------------ */
const OPEN_CODE = [
  { t: 'uint64 sys_open(void) {' },
  { t: '  argint(1, &omode);  argstr(0, path, MAXPATH);', note: 'đọc đối số' },
  { t: '  begin_op();' },
  { t: '  ip = namei(path);', note: 'tên → inode' },
  { t: '  ilock(ip);' },
  { t: '  f = filealloc()', note: 'ô trống ở ftable' },
  { t: '  fd = fdalloc(f)', note: 'ô trống ở ofile[]' },
  { t: '  f->type = FD_INODE;  f->off = 0;' },
  { t: '  f->ip = ip;' },
  { t: '  f->readable = !(omode & O_WRONLY);' },
  { t: '  f->writable = (omode & O_WRONLY) || (omode & O_RDWR);' },
  { t: '  iunlock(ip);  end_op();' },
  { t: '  return fd;' },
  { t: '}' },
]
const OPEN_HOT = [[1], [3, 4], [5], [6], [7, 8, 9, 10], [11, 12]]
export const INV_OPEN = slide({
  id: 'lab1-inv-open-code',
  section: 'lab1',
  phase: 'xv6',
  title: 'Tìm hiểu 2: sys_open từng dòng (kernel/sysfile.c)',
  zoom: 1.1,
  labels: ['1. Đọc đối số', '2. Tìm inode', '3. filealloc', '4. fdalloc', '5. Điền struct file', '6. Trả fd'],
  say: [
    'argstr lấy đường dẫn, argint lấy chế độ mở từ trapframe.',
    'namei đổi tên thành inode, ilock khóa inode đó (sleeplock) trong lúc kiểm tra.',
    'filealloc quét ftable tìm struct file có ref = 0, đặt ref = 1 và trả về.',
    'fdalloc quét ofile[] của tiến trình tìm ô NULL nhỏ nhất, gán con trỏ vào đó. Chỉ số đó là fd.',
    'Điền type, inode, off và quyền đọc ghi vào struct file. Các trường này nằm ở ftable chung.',
    'Nhả khóa inode, kết thúc giao dịch log, trả fd cho user. mở file không đọc dữ liệu gì cả.',
  ],
  notes: [
    'Luồng chính: sys_open → namei/ilock (hệ file) → filealloc (ftable) → fdalloc (ofile[]) → điền struct file. Code trên rút gọn bỏ nhánh O_CREATE, kiểm tra thư mục, thiết bị, O_TRUNC và đường lỗi.',
    'Nếu filealloc hoặc fdalloc hỏng thì fileclose(f), iunlockput(ip), end_op() rồi return -1.',
  ],
  body: (s) => {
    const fdv = s >= 3 ? 3 : null
    return (
      <Row gap={30} className="items-start">
        <CodeBox title="kernel/sysfile.c" zone="kernel" w={640} lines={OPEN_CODE} hot={OPEN_HOT[s]} />
        <Col gap={16}>
          <Struct kind="array" name="ftable.file[ ]" w={330} hot={s === 2}>
            <Cells items={['f0', 'f1', s >= 2 ? 'f2' : '', '']} cw={58} ch={36} labels={['9', '1', s >= 2 ? '1' : '0', '0']} hot={s === 2 ? [2] : []} />
          </Struct>
          <Struct kind="array" name="p->ofile[ ]" w={330} hot={s === 3}>
            <Cells items={['f0', 'f0', 'f0', fdv ? 'f2' : '']} cw={58} ch={36} labels={['fd0', 'fd1', 'fd2', 'fd3']} hot={s === 3 ? [3] : []} />
          </Struct>
          {s === 4 && <Chip tone={FC}>f2.type = FD_INODE, readable = 1</Chip>}
          {s === 5 && <Chip tone={T.sage}>return 3</Chip>}
        </Col>
      </Row>
    )
  },
})

/* ------------------------------------------------------------------ */
/* Mục 3: so sánh fd trong open, dup, fork                            */
/* ------------------------------------------------------------------ */
const CMP_CODE = [
  { t: '// open:  sys_open' },
  { t: '  f = filealloc()', note: 'struct file MỚI, ref = 1' },
  { t: '  fd = fdalloc(f)', note: 'fd = ô trống nhỏ nhất' },
  { t: '// dup:   sys_dup' },
  { t: '  fd = fdalloc(f)', note: 'f là file CŨ của fd gốc' },
  { t: '  filedup(f);', note: 'ref + 1' },
  { t: '// fork:  kfork' },
  { t: '  for (i = 0; i < NOFILE; i++)' },
  { t: '    if (p->ofile[i])' },
  { t: '      np->ofile[i] = filedup(p->ofile[i]);', note: 'cùng chỉ số i, ref + 1' },
]
export const INV_CMP = slide({
  id: 'lab1-inv-compare',
  section: 'lab1',
  phase: 'xv6',
  title: 'Tìm hiểu 3: fd trong open, dup và fork khác nhau chỗ nào',
  zoom: 1.1,
  labels: ['1. open', '2. dup', '3. fork', '4. Bảng so sánh'],
  say: [
    'open tạo struct file mới (ref = 1) và gán vào ô fd trống nhỏ nhất. Hai lần open cùng tệp cho hai struct file khác nhau.',
    'dup không tạo struct file. Nó cho một fd mới trỏ vào struct file cũ rồi tăng ref. Hai fd dùng chung off.',
    'fork chép cả mảng ofile[]: con có đúng các số fd của cha, mỗi struct file tăng ref. Cha và con dùng chung off.',
    'Điểm chung: fd chỉ là chỉ số trong ofile[] riêng. Điểm khác: có tạo struct file mới hay chỉ tăng ref.',
  ],
  notes: [
    'Hậu quả của dùng chung struct file: đọc ở fd này làm dịch off, fd kia đọc tiếp từ chỗ đó. Hai lần open riêng thì mỗi bên có off riêng.',
    'Đây là nội dung câu hỏi vấn đáp thường gặp: ref sau open, dup, fork là bao nhiêu.',
  ],
  body: (s) => {
    const hot = [[0, 1, 2], [3, 4, 5], [6, 7, 8, 9], [1, 5, 9]][s]
    return (
      <Row gap={28} className="items-start">
        <CodeBox title="sysfile.c, proc.c" zone="kernel" w={600} lines={CMP_CODE} hot={hot} />
        <div className="flex flex-col gap-2">
          <div className="mono grid grid-cols-[90px_150px_90px_120px] gap-x-3 px-2 text-[13px]" style={{ color: T.soft }}>
            <span>syscall</span><span>struct file</span><span>ref</span><span>fd</span>
          </div>
          {[
            ['open', 'tạo mới', 'đặt 1', 'nhỏ nhất rảnh'],
            ['dup', 'dùng lại', '+ 1', 'nhỏ nhất rảnh'],
            ['fork', 'dùng lại', '+ 1 mỗi file', 'giữ nguyên số'],
          ].map((r, i) => (
            <motion.div
              key={r[0]}
              className="mono grid grid-cols-[90px_150px_90px_120px] items-center gap-x-3 rounded-[7px] border px-2 py-[7px] text-[15px]"
              animate={{ backgroundColor: alpha(FC, s === i || s === 3 ? 0.22 : 0.05), borderColor: alpha(FC, s === i || s === 3 ? 0.9 : 0.3) }}
            >
              <b>{r[0]}</b><span>{r[1]}</span><span>{r[2]}</span><span style={{ color: T.muted }}>{r[3]}</span>
            </motion.div>
          ))}
        </div>
      </Row>
    )
  },
})

/* ------------------------------------------------------------------ */
/* Mục 4: pid, state, context                                         */
/* ------------------------------------------------------------------ */
const PROC_CODE = [
  { t: 'enum procstate { UNUSED, USED, SLEEPING,' },
  { t: '                 RUNNABLE, RUNNING, ZOMBIE };' },
  { t: 'struct proc {' },
  { t: '  enum procstate state;', note: 'đang ở trạng thái nào' },
  { t: '  int pid;', note: 'số hiệu duy nhất' },
  { t: '  struct context context;', note: 'swtch() vào đây' },
  { t: '};' },
  { t: 'struct context { uint64 ra, sp, s0, s1, ..., s11; };' },
  { t: '// allocproc():' },
  { t: '  p->pid = allocpid();  p->state = USED;' },
  { t: '  p->context.ra = (uint64)forkret;' },
  { t: '  p->context.sp = p->kstack + PGSIZE;' },
]
export const INV_PROC = slide({
  id: 'lab1-inv-proc-fields',
  section: 'lab1',
  phase: 'xv6',
  title: 'Tìm hiểu 4: pid, state và context của struct proc',
  zoom: 1.1,
  labels: ['1. pid', '2. state', '3. context', '4. Tiến trình mới sinh'],
  say: [
    'pid là số hiệu duy nhất. allocpid() lấy số kế tiếp trong khi giữ pid_lock.',
    'state là một trong sáu giá trị. Slot trống là UNUSED, sysinfo bỏ qua nó.',
    'context là 14 thanh ghi của nhân: ra, sp và s0 đến s11. swtch() cất vào đây khi rời CPU, nạp lại khi quay về.',
    'Tiến trình mới: pid mới, state USED, ra trỏ forkret, sp là đỉnh kernel stack. Lần đầu được chọn, swtch nhảy vào forkret.',
  ],
  notes: [
    'context khác trapframe: trapframe giữ 31 thanh ghi của user lúc vào nhân (Lab 0); context giữ 14 thanh ghi callee-saved của nhân lúc đổi tiến trình.',
    'Vì chỉ cần callee-saved: swtch được gọi như một hàm C bình thường, trình biên dịch đã tự cất phần caller-saved.',
  ],
  body: (s) => {
    const hot = [[4], [0, 1, 3], [5, 7], [8, 9, 10, 11]][s]
    return (
      <Row gap={30} className="items-start">
        <CodeBox title="proc.h, proc.c" zone="kernel" w={600} lines={PROC_CODE} hot={hot} />
        <Col gap={14}>
          {s === 0 && <Struct kind="proc" name="pid" w={300}><div className="mono text-[17px]">nextpid = 6<br />pid = 6, nextpid = 7</div></Struct>}
          {s === 1 && (
            <Struct kind="array" name="state" w={380}>
              <Cells items={['UN', 'US', 'SL', 'RB', 'RN', 'ZB']} cw={58} ch={38} hot={[0]} labels={['0', '1', '2', '3', '4', '5']} />
            </Struct>
          )}
          {s === 2 && (
            <Struct kind="array" name="context (14)" w={380}>
              <Cells items={['ra', 'sp', 's0', 's1', '..', 's11']} cw={58} ch={38} hot={[0, 1]} index={false} />
            </Struct>
          )}
          {s === 3 && (
            <Struct kind="proc" name="proc mới" w={340} hot>
              <div className="mono text-[16px] leading-relaxed">pid = 6<br />state = USED<br />context.ra = forkret<br />context.sp = kstack + 4096</div>
            </Struct>
          )}
        </Col>
      </Row>
    )
  },
})

/* ------------------------------------------------------------------ */
/* Mục 5: kfork                                                        */
/* ------------------------------------------------------------------ */
const FORK_CODE = [
  { t: 'int kfork(void) {' },
  { t: '  np = allocproc();', note: 'slot UNUSED → USED, pid mới' },
  { t: '  uvmcopy(p->pagetable, np->pagetable, p->sz);', note: 'chép bộ nhớ user' },
  { t: '  np->tracemask = p->tracemask;', note: 'Lab 0' },
  { t: '  *(np->trapframe) = *(p->trapframe);', note: 'chép thanh ghi' },
  { t: '  np->trapframe->a0 = 0;', note: 'fork trả 0 ở con' },
  { t: '  for (i = 0; i < NOFILE; i++)' },
  { t: '    if (p->ofile[i]) np->ofile[i] = filedup(p->ofile[i]);', note: 'ref + 1' },
  { t: '  np->parent = p;                 // dưới wait_lock' },
  { t: '  np->state = RUNNABLE;', note: 'sẵn sàng chạy' },
  { t: '  return pid;', note: 'cha nhận pid con' },
  { t: '}' },
]
export const INV_FORK = slide({
  id: 'lab1-inv-fork-code',
  section: 'lab1',
  phase: 'xv6',
  title: 'Tìm hiểu 5: kfork từng dòng (kernel/proc.c)',
  zoom: 1.1,
  labels: ['1. allocproc', '2. Chép bộ nhớ', '3. Chép thanh ghi, a0 = 0', '4. Chép fd', '5. Nối cha và RUNNABLE'],
  say: [
    'allocproc tìm slot UNUSED, cấp pid mới và trapframe, đặt state = USED.',
    'uvmcopy chép toàn bộ trang bộ nhớ user của cha sang bảng trang mới của con. Con có bản sao riêng.',
    'Trapframe của con chép từ cha, rồi a0 = 0: khi con quay về user, fork() trả 0.',
    'Mỗi fd của cha được filedup: con có cùng số fd, ref tăng 1. tracemask cũng được chép.',
    'Ghi parent, đặt RUNNABLE. kfork trả pid con cho cha. Scheduler sẽ chọn con ở lần quét sau.',
  ],
  notes: [
    'Code rút gọn: bỏ xử lý lỗi (freeproc khi uvmcopy hỏng), idup(cwd), safestrcpy name và các lệnh acquire/release.',
    'Cha thấy fork trả pid con vì kfork trả pid; con thấy 0 vì a0 trong trapframe của nó bị đặt bằng 0.',
  ],
  body: (s) => {
    const hot = [[1], [2], [4, 5], [6, 7, 3], [8, 9, 10]][s]
    return (
      <Row gap={26} className="items-start">
        <CodeBox title="kernel/proc.c" zone="kernel" w={680} lines={FORK_CODE} hot={hot} />
        <Col gap={14}>
          <Struct kind="proc" name="cha" w={270}><div className="mono text-[15px] leading-relaxed">pid 5, RUNNING<br />fd 0 1 2 → f0</div></Struct>
          <Struct kind="proc" name="con" w={270} hot>
            <div className="mono text-[15px] leading-relaxed" style={{ color: T.ink }}>
              pid 6, {s === 0 ? 'USED' : s === 4 ? 'RUNNABLE' : 'USED'}
              <br />
              {s >= 1 ? 'bộ nhớ: bản sao' : 'bộ nhớ: trống'}
              <br />
              {s >= 2 ? 'a0 = 0' : 'a0: chưa có'}
              <br />
              {s >= 3 ? 'fd 0 1 2 → f0 (ref + 1)' : 'fd: chưa có'}
            </div>
          </Struct>
        </Col>
      </Row>
    )
  },
})

/* ------------------------------------------------------------------ */
/* Mục 6: scheduler, sched, yield                                      */
/* ------------------------------------------------------------------ */
const SCHED_CODE = [
  { t: 'void yield(void) {' },
  { t: '  acquire(&p->lock);  p->state = RUNNABLE;', note: 'A xin nhường' },
  { t: '  sched();' },
  { t: '}' },
  { t: 'void sched(void) {' },
  { t: '  swtch(&p->context, &mycpu()->context);', note: 'A → scheduler' },
  { t: '}' },
  { t: 'void scheduler(void) {' },
  { t: '  for (;;) { for (p = proc; p < &proc[NPROC]; p++) {' },
  { t: '    acquire(&p->lock);' },
  { t: '    if (p->state == RUNNABLE) {', note: 'tìm B' },
  { t: '      p->state = RUNNING;  p->nsched++;', note: 'Lab 1' },
  { t: '      swtch(&c->context, &p->context);', note: 'scheduler → B' },
  { t: '    }  release(&p->lock);  } }' },
  { t: '}' },
]
export const INV_SCHED = slide({
  id: 'lab1-inv-sched-code',
  section: 'lab1',
  phase: 'xv6',
  title: 'Tìm hiểu 6: yield, sched và scheduler (kernel/proc.c)',
  zoom: 1.05,
  labels: ['1. yield', '2. sched: swtch ra', '3. scheduler tìm B', '4. nsched và swtch vào B'],
  say: [
    'A gọi yield (khi hết lượt do ngắt timer): khóa p->lock, đổi A sang RUNNABLE, gọi sched.',
    'sched gọi swtch: cất context của A, nạp context của scheduler (mỗi CPU có một). CPU nhảy sang scheduler.',
    'scheduler quét proc[] từng slot. Gặp B có state RUNNABLE thì chọn B.',
    'Đặt B RUNNING, cộng nsched, rồi swtch cất context scheduler và nạp context của B. B chạy tiếp từ chỗ nó từng dừng.',
  ],
  notes: [
    'Nhóm thêm đúng một dòng p->nsched++ ở scheduler để đếm số lần tiến trình được chọn chạy. nsched khởi tạo 0 trong allocproc.',
    'Khóa p->lock được cầm qua swtch: A giữ khi vào sched, scheduler nhả sau khi quay lại; B nhả khi chạy lại ở yield/forkret.',
    'Code rút gọn: bỏ intr_on/intr_off, wfi khi không có tiến trình, các panic kiểm tra trong sched.',
  ],
  body: (s) => {
    const hot = [[0, 1, 2], [4, 5], [7, 8, 9, 10], [11, 12]][s]
    const sa = s === 0 ? 'RUNNING → RUNNABLE' : 'RUNNABLE'
    const sb = s <= 1 ? 'RUNNABLE' : s === 2 ? 'RUNNABLE ← chọn' : 'RUNNING'
    return (
      <Row gap={26} className="items-start">
        <CodeBox title="kernel/proc.c" zone="kernel" w={640} lines={SCHED_CODE} hot={hot} />
        <Col gap={12}>
          <Struct kind="cpu" name="CPU đang chạy" w={290} hot>
            <p className="mono text-[17px]">{s === 0 ? 'A (user/kernel)' : s === 1 ? 'swtch → scheduler' : s === 2 ? 'scheduler quét' : 'B'}</p>
          </Struct>
          <Struct kind="array" name="proc[ ].state" w={290}>
            <div className="mono flex flex-col gap-1 text-[15px]">
              <span style={{ color: s === 0 ? T.sage : T.muted }}>A: {sa}</span>
              <span style={{ color: s >= 2 ? T.accent : T.muted }}>B: {sb}</span>
              {s === 3 && <span style={{ color: PC }}>B.nsched + 1</span>}
            </div>
          </Struct>
        </Col>
      </Row>
    )
  },
})

export const INVESTIGATE_V2 = [OVERVIEW, INV_OFILE, INV_OPEN, INV_CMP, INV_PROC, INV_FORK, INV_SCHED]
