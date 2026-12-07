// Lab 1, phần nhóm giải sysinfo: đề gợi ý gì, nhóm sửa file nào, rồi từng hàm trích code kèm animation.
import { motion } from 'motion/react'
import { T } from '@/diagram/tokens'
import { alpha, Cells, Chip, CodeBox, Col, KIND, Row, slide, Struct } from '@/viz/kit'

const FC = KIND.file.c
const PC = KIND.proc.c

/* ------------------------------------------------------------------ */
export const SOL_OVERVIEW = slide({
  id: 'lab1-sol-overview',
  section: 'lab1',
  phase: 'solution',
  title: 'Nhóm giải sysinfo: từ gợi ý của đề đến ý tưởng',
  zoom: 1.2,
  labels: ['1. Gợi ý của đề', '2. Ý tưởng của nhóm', '3. Các file nhóm sửa'],
  say: [
    'Đề gợi ý ba điều: tham số là con trỏ struct sysinfo, kernel điền xong rồi copy về user, và phải khai báo struct sysinfo trước trong user.h.',
    'Nhóm: một vùng đệm tĩnh, hai hàm collect_files và collect_procs, khóa theo ba pha, nối tiến trình với file bằng địa chỉ struct file.',
    'Phần kernel nằm ở sáu file, phần user ở ba file. Các slide sau đi qua từng file theo thứ tự này.',
  ],
  notes: [
    'Hint của đề: sysinfo nhận một đối số là con trỏ struct sysinfo (định nghĩa trong kernel/sysinfo.h); kernel điền vào struct sysinfo rồi copy về không gian user; user.h cần dự khai báo struct sysinfo; sysinfotest.c gọi sysinfo nhiều lần để thử nhiều tình huống.',
  ],
  body: (s) =>
    s === 0 ? (
      <Col gap={10}>
        {['sysinfo(struct sysinfo *): một đối số là con trỏ', 'kernel điền vào struct sysinfo rồi copyout về user', 'user.h: struct sysinfo; rồi int sysinfo(struct sysinfo *);'].map((t, i) => (
          <motion.div
            key={t}
            className="mono w-[760px] rounded-[8px] border px-4 py-3 text-[18px]"
            style={{ borderColor: alpha(T.link, 0.5), background: alpha(T.link, 0.08) }}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            {t}
          </motion.div>
        ))}
      </Col>
    ) : s === 1 ? (
      <Row gap={16} className="items-stretch">
        <Struct kind="mem" name="vùng đệm tĩnh" w={210}><p className="text-[16px]">35 KB không vừa stack nhân</p></Struct>
        <Struct kind="file" name="collect_files" w={210}><p className="text-[16px]">duyệt ftable</p></Struct>
        <Struct kind="proc" name="collect_procs" w={210}><p className="text-[16px]">duyệt proc[], khớp file</p></Struct>
        <Struct kind="lock" name="ba pha khóa" w={210}><p className="text-[16px]">không deadlock</p></Struct>
      </Row>
    ) : (
      <Row gap={30} className="items-start">
        <Struct kind="kfn" name="kernel/" w={380}>
          <div className="mono text-[16px] leading-relaxed">sysinfo.h (mới)<br />syscall.h, syscall.c<br />sysproc.c: sys_sysinfo<br />file.c: collect_files<br />proc.c: collect_procs, nsched<br />defs.h, main.c</div>
        </Struct>
        <Struct kind="ufn" name="user/ + Makefile" w={380}>
          <div className="mono text-[16px] leading-relaxed">user.h: struct sysinfo;<br />usys.pl: entry("sysinfo")<br />sysinfotest.c (mới)<br />Makefile: _sysinfotest</div>
        </Struct>
      </Row>
    ),
})

/* ------------------------------------------------------------------ */
const PLUMB: { file: string; zone: 'user' | 'kernel'; lines: { t: string; note?: string }[]; why: string }[] = [
  {
    file: 'kernel/syscall.h',
    zone: 'kernel',
    lines: [{ t: '#define SYS_trace   23' }, { t: '#define SYS_sysinfo 24', note: 'số mới' }],
    why: 'a7 = 24 là cách kernel biết user gọi sysinfo',
  },
  {
    file: 'kernel/syscall.c',
    zone: 'kernel',
    lines: [
      { t: 'extern uint64 sys_sysinfo(void);', note: 'khai báo' },
      { t: 'static uint64 (*syscalls[])(void) = {' },
      { t: '  [SYS_sysinfo] = sys_sysinfo,', note: 'số 24 → hàm' },
      { t: '};' },
    ],
    why: 'syscall() tra bảng này bằng a7 rồi gọi hàm',
  },
  {
    file: 'user/user.h, user/usys.pl',
    zone: 'user',
    lines: [
      { t: 'struct sysinfo;', note: 'user.h: khai báo trước' },
      { t: 'int sysinfo(struct sysinfo *);', note: 'user.h' },
      { t: 'entry("sysinfo");', note: 'usys.pl → li a7, 24; ecall' },
    ],
    why: 'usys.pl sinh hàm sysinfo() ở user: nạp a7 rồi ecall',
  },
  {
    file: 'Makefile, kernel/main.c',
    zone: 'kernel',
    lines: [
      { t: '$U/_sysinfotest\\', note: 'Makefile: build chương trình test' },
      { t: 'sysinfoinit();', note: 'main.c: khởi tạo sysinfo_lock' },
    ],
    why: 'test phải có trong fs.img; sleeplock phải được khởi tạo lúc boot',
  },
]
export const SOL_PLUMBING = slide({
  id: 'lab1-sol-plumbing',
  section: 'lab1',
  phase: 'solution',
  title: 'Nhóm làm (1): nối syscall sysinfo vào xv6',
  zoom: 1.3,
  labels: ['1. Số syscall', '2. Bảng syscalls[]', '3. Phía user', '4. Build và khởi tạo'],
  say: PLUMB.map((p) => p.why),
  notes: [
    'Giống Lab 0: số syscall, bảng con trỏ hàm, usys.pl, user.h, Makefile. Khác Lab 0: sysinfoinit() trong main.c vì có sleeplock cần khởi tạo.',
  ],
  body: (s) => (
    <Col gap={14}>
      <CodeBox title={PLUMB[s].file} zone={PLUMB[s].zone} w={620} lines={PLUMB[s].lines} hot={PLUMB[s].lines.map((_, i) => i).filter((i) => PLUMB[s].lines[i].note)} />
    </Col>
  ),
})

/* ------------------------------------------------------------------ */
const SYS_CODE = [
  { t: 'uint64 sys_sysinfo(void) {' },
  { t: '  argaddr(0, &addr);', note: 'địa chỉ buffer của user' },
  { t: '  acquiresleep(&sysinfo_lock);', note: 'một người dùng vùng đệm' },
  { t: '  sysinfo_buf.o_files = 0;  sysinfo_buf.n_procs = 0;' },
  { t: '  collect_files(&sysinfo_buf);', note: 'pha 1' },
  { t: '  collect_procs(&sysinfo_buf);', note: 'pha 2' },
  { t: '  r = copyout(myproc()->pagetable, myproc()->sz, addr,' },
  { t: '              (char *)&sysinfo_buf, sizeof(sysinfo_buf));', note: 'pha 3' },
  { t: '  releasesleep(&sysinfo_lock);' },
  { t: '  return r < 0 ? -1 : 0;' },
  { t: '}' },
]
export const SOL_SYSCALL = slide({
  id: 'lab1-sol-sys-sysinfo',
  section: 'lab1',
  phase: 'solution',
  title: 'Nhóm làm (2): sys_sysinfo từng dòng (kernel/sysproc.c)',
  zoom: 1.1,
  labels: ['1. Lấy địa chỉ', '2. Khóa vùng đệm', '3. Gom file', '4. Gom tiến trình', '5. copyout', '6. Nhả khóa'],
  say: [
    'argaddr đọc đối số 0 từ trapframe: địa chỉ ảo của struct sysinfo mà user chuẩn bị.',
    'Cần sleeplock vì vùng đệm tĩnh dùng chung. Hai tiến trình gọi cùng lúc thì người sau ngủ chờ.',
    'Đặt hai bộ đếm về 0 rồi collect_files ghi các file đang mở vào vùng đệm.',
    'collect_procs ghi các tiến trình khác UNUSED và nối chúng với file bằng địa chỉ.',
    'copyout chép 34.952 byte từ vùng đệm sang địa chỉ user. Lúc này không còn giữ spinlock nào.',
    'Nhả sleeplock, trả 0 nếu copyout thành công, -1 nếu lỗi (ví dụ địa chỉ sai).',
  ],
  notes: [
    'copyout nhận pagetable, giới hạn sz (bản xv6 của nhóm), địa chỉ đích user, nguồn kernel, độ dài. Địa chỉ sai thì trả lỗi thay vì panic: kiểm thử nhóm 8 xác nhận điều này.',
  ],
  body: (s) => {
    const hot = [[1], [2], [3, 4], [5], [6, 7], [8, 9]][s]
    return (
      <Row gap={26} className="items-start">
        <CodeBox title="kernel/sysproc.c" zone="kernel" w={650} lines={SYS_CODE} hot={hot} />
        <Col gap={14}>
          <Struct kind="mem" name="sysinfo_buf (.bss)" w={300} hot={s >= 1 && s <= 3}>
            <div className="mono text-[16px] leading-relaxed">
              o_files = {s >= 2 ? '5' : '0'}
              <br />
              n_procs = {s >= 3 ? '3' : '0'}
              <br />
              <span style={{ color: s === 1 ? T.accent : T.muted }}>{s === 1 ? 'sysinfo_lock: đã giữ' : s >= 5 ? 'sysinfo_lock: đã nhả' : ''}</span>
            </div>
          </Struct>
          <Struct kind="proc" name="bộ nhớ user" w={300} hot={s === 4}>
            <p className="mono text-[16px]">{s >= 4 ? 'struct sysinfo: đã có dữ liệu' : 'struct sysinfo: trống'}</p>
          </Struct>
        </Col>
      </Row>
    )
  },
})

/* ------------------------------------------------------------------ */
const FILES_CODE = [
  { t: 'void collect_files(struct sysinfo *s) {' },
  { t: '  acquire(&ftable.lock);', note: 'chặn open/close' },
  { t: '  for (f = ftable.file; f < ftable.file + NFILE; f++) {' },
  { t: '    if (f->ref == 0) continue;', note: 'ô trống' },
  { t: '    fi = &s->files[s->o_files++];' },
  { t: '    fi->id = (uint64)f;', note: 'địa chỉ làm id' },
  { t: '    fi->type = f->type;  fi->ref = f->ref;' },
  { t: '    fi->readable = f->readable;  fi->writable = f->writable;' },
  { t: '    fi->n_procs = 0;' },
  { t: '  }' },
  { t: '  release(&ftable.lock);' },
  { t: '}' },
]
export const SOL_FILES = slide({
  id: 'lab1-sol-collect-files',
  section: 'lab1',
  phase: 'solution',
  title: 'Nhóm làm (3): collect_files duyệt ftable (kernel/file.c)',
  zoom: 1.1,
  labels: ['1. Giữ ftable.lock', '2. Bỏ ô trống', '3. Ghi một fileinfo', '4. Nhả khóa'],
  say: [
    'Giữ ftable.lock: trong lúc đọc, không ai open hay close làm ref đổi giữa chừng.',
    'Với mỗi struct file, ref = 0 là ô trống: bỏ qua. Chỉ file đang mở mới được ghi.',
    'Ghi id (địa chỉ), type, ref, quyền đọc ghi. n_procs đặt về 0 để collect_procs điền sau.',
    'Duyệt xong, nhả khóa ngay. Việc tìm tiến trình nào giữ file dành cho bước sau, không giữ ftable.lock.',
  ],
  notes: ['o_files tăng mỗi file đang mở. Với boot snapshot: file 0 là console có ref = 9.'],
  body: (s) => {
    const hot = [[1], [2, 3], [4, 5, 6, 7, 8], [10]][s]
    return (
      <Row gap={26} className="items-start">
        <CodeBox title="kernel/file.c" zone="kernel" w={680} lines={FILES_CODE} hot={hot} />
        <Col gap={14}>
          <Struct kind="array" name="ftable.file[ ] · ref" w={330} hot={s === 1}>
            <Cells items={['f0', 'f1', 'f2', 'f3']} cw={62} ch={38} labels={['9', '1', '0', '2']} hot={s === 1 ? [2] : s === 2 ? [0, 1, 3] : []} />
          </Struct>
          <Struct kind="array" name="s->files[ ]" w={330} hot={s === 2}>
            <Cells items={s >= 2 ? ['#f0', '#f1', '#f3', ''] : ['', '', '', '']} cw={62} ch={38} hot={s === 2 ? [0, 1, 2] : []} />
          </Struct>
          <Chip tone={FC}>{s === 0 ? 'ftable.lock: giữ' : s === 3 ? 'ftable.lock: đã nhả' : s === 2 ? 'o_files = 3' : 'ref = 0: bỏ'}</Chip>
        </Col>
      </Row>
    )
  },
})

/* ------------------------------------------------------------------ */
const PROCS_CODE = [
  { t: 'void collect_procs(struct sysinfo *s) {' },
  { t: '  acquire(&wait_lock);', note: 'bảo vệ p->parent' },
  { t: '  for (p = proc; p < &proc[NPROC]; p++) {' },
  { t: '    acquire(&p->lock);', note: 'bảo vệ state, nsched' },
  { t: '    if (p->state == UNUSED) { release(&p->lock); continue; }' },
  { t: '    pi = &s->processes[s->n_procs++];' },
  { t: '    pi->pid = p->pid;  pi->state = p->state;' },
  { t: '    pi->p_pid = p->parent ? p->parent->pid : 0;' },
  { t: '    pi->sched_events = p->nsched;' },
  { t: '    for (i = 0; i < NOFILE; i++)  if (p->ofile[i]) {' },
  { t: '      j = chỉ số file có id == (uint64)p->ofile[i];', note: 'khớp địa chỉ' },
  { t: '      pi->ofiles[pi->n_files++] = j;  thêm p->pid vào files[j].pids' },
  { t: '    }' },
  { t: '    release(&p->lock);' },
  { t: '  }  release(&wait_lock);' },
  { t: '}' },
]
export const SOL_PROCS = slide({
  id: 'lab1-sol-collect-procs',
  section: 'lab1',
  phase: 'solution',
  title: 'Nhóm làm (4): collect_procs duyệt proc[] (kernel/proc.c)',
  zoom: 1.05,
  labels: ['1. wait_lock', '2. Khóa từng p->lock', '3. Bỏ UNUSED', '4. Ghi processinfo', '5. Khớp file', '6. Nhả khóa'],
  say: [
    'Lấy wait_lock trước: nó bảo vệ p->parent, cần để đọc pid của cha.',
    'Với mỗi slot, lấy p->lock: nó bảo vệ state và nsched. Luôn lấy sau wait_lock, đúng chiều của kwait và kexit.',
    'state = UNUSED là slot trống: nhả khóa, bỏ qua. Đề chỉ muốn tiến trình khác UNUSED.',
    'Ghi pid, state, pid cha (0 nếu không có), và nsched vào processinfo.',
    'Với mỗi fd đang mở, tìm file có cùng địa chỉ trong files[]. Lưu chỉ số j, thêm pid vào danh sách pids của file đó.',
    'Nhả p->lock cho từng slot, cuối cùng nhả wait_lock.',
  ],
  notes: [
    'Code rút gọn ở hai dòng khớp file: bản thật dùng vòng for j duyệt s->files, so fi->id, và khử trùng pid bằng so với pids[n_procs - 1].',
    'collect_procs phải chạy sau collect_files vì cần s->files có sẵn id để khớp.',
  ],
  body: (s) => {
    const hot = [[1], [2, 3], [4], [5, 6, 7, 8], [9, 10, 11], [13, 14]][s]
    return (
      <Row gap={26} className="items-start">
        <CodeBox title="kernel/proc.c" zone="kernel" w={700} lines={PROCS_CODE} hot={hot} />
        <Col gap={14}>
          <Struct kind="array" name="proc[ ].state" w={330} hot={s === 2}>
            <Cells items={['RUN', 'SLP', '', 'ZMB']} cw={72} ch={38} size={14} labels={['p0', 'p1', 'p2', 'p3']} hot={s === 2 ? [2] : s === 3 ? [0, 1, 3] : []} />
          </Struct>
          <Struct kind="array" name="s->processes[ ]" w={330} hot={s >= 3}>
            <Cells items={s >= 3 ? ['pid 1', 'pid 2', 'pid 5', ''] : ['', '', '', '']} cw={72} ch={38} size={14} hot={s === 3 ? [0, 1, 2] : []} />
          </Struct>
          <Chip tone={PC}>{s === 0 ? 'wait_lock: giữ' : s === 5 ? 'đã nhả hết' : s === 2 ? 'p2 UNUSED: bỏ' : s === 4 ? 'ofiles[ ] = chỉ số j' : 'p->lock: từng slot'}</Chip>
        </Col>
      </Row>
    )
  },
})

export const LAB1_SOLUTION_V2 = [SOL_OVERVIEW, SOL_PLUMBING, SOL_SYSCALL, SOL_FILES, SOL_PROCS]
