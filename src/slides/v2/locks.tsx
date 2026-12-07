// Primer về khóa: vì sao cần, spinlock, push_off, sleeplock, và khóa nào dùng ở đâu trong 3 lab.
import { motion } from 'motion/react'
import { T } from '@/diagram/tokens'
import { alpha, Arrow, Chip, CodeBox, Col, KIND, Row, slide, Struct } from '@/viz/kit'

const LK = KIND.lock.c

const pill = (label: string, tone: string, on?: boolean) => (
  <span
    key={label}
    className="mono rounded-full border px-3 py-1 text-[16px] font-semibold"
    style={{ color: tone, borderColor: alpha(tone, on ? 1 : 0.5), background: alpha(tone, on ? 0.25 : 0.08) }}
  >
    {label}
  </span>
)

function CpuBox({ name, lines, tone = T.link, hot }: { name: string; lines: string[]; tone?: string; hot?: boolean }) {
  return (
    <Struct kind="cpu" name={name} w={250} hot={hot}>
      <div className="mono flex min-h-[64px] flex-col gap-1 text-[16px]" style={{ color: tone }}>
        {lines.map((l, i) => (
          <span key={i}>{l || ' '}</span>
        ))}
      </div>
    </Struct>
  )
}

/* ------------------------------------------------------------------ */
const WHY = slide({
  id: 'locks-why',
  section: 'lab1',
  phase: 'xv6',
  title: 'Khóa: vì sao hai CPU cần chờ nhau',
  zoom: 1.3,
  labels: ['1. Hai CPU cùng gọi kalloc', '2. CPU 0 đọc', '3. CPU 1 đọc', '4. Không khóa: cấp trùng', '5. Có khóa: lần lượt'],
  say: [
    'Danh sách trang trống: freelist trỏ A, A trỏ B. Hai CPU cùng gọi kalloc() một lúc.',
    'CPU 0 đọc r = freelist, được A. Nó chưa kịp dời freelist.',
    'CPU 1 chen vào đọc r = freelist, cũng được A, vì freelist vẫn chưa đổi.',
    'Cả hai dời freelist sang B và trả về A: một trang cấp cho hai nơi. Dữ liệu ghi đè lên nhau.',
    'Có khóa: CPU 1 phải chờ ở acquire. CPU 0 xong, CPU 1 mới đọc và được B.',
  ],
  notes: [
    'Đây là race condition: kết quả phụ thuộc thứ tự xen kẽ của hai luồng. kalloc() của xv6 bọc đoạn đọc và dời freelist trong acquire(&kmem.lock) / release(&kmem.lock).',
    'Đoạn mã giữa acquire và release gọi là critical section.',
  ],
  body: (s) => {
    const r0 = s === 0 ? '' : s === 4 ? 'r = A (trong khóa)' : 'r = A'
    const r1 = s <= 1 ? '' : s === 2 ? 'r = A' : s === 3 ? 'r = A (trùng!)' : 'r = B (sau CPU 0)'
    const head = s >= 3 ? 'B' : 'A'
    return (
      <Col gap={26}>
        <Struct kind="lock" name="kmem.freelist" w={260}>
          <p className="mono text-[17px]">→ {head} → {head === 'A' ? 'B → …' : '…'}</p>
        </Struct>
        <Row gap={50} className="items-start">
          <CpuBox name="CPU 0" lines={['kalloc()', r0]} hot={s === 1 || s === 4} />
          <CpuBox name="CPU 1" lines={[s === 4 ? 'acquire: xoay chờ...' : 'kalloc()', r1]} tone={s === 3 ? T.red : T.link} hot={s === 2 || s === 3} />
        </Row>
        {s === 3 && <Chip tone={T.red}>cả hai giữ trang A: lỗi</Chip>}
        {s === 4 && <Chip tone={T.sage}>mỗi lần chỉ một CPU trong critical section</Chip>}
      </Col>
    )
  },
})

/* ------------------------------------------------------------------ */
const SPIN_CODE = [
  { t: 'void acquire(struct spinlock *lk) {' },
  { t: '  push_off();', note: 'tắt ngắt' },
  { t: '  if (holding(lk)) panic("acquire");' },
  { t: '  while (__atomic_exchange_n(&lk->locked, 1,' },
  { t: '                             __ATOMIC_ACQUIRE) != 0)', note: 'amoswap' },
  { t: '    ;', note: 'xoay chờ' },
  { t: '  lk->cpu = mycpu();' },
  { t: '}' },
  { t: 'void release(struct spinlock *lk) {' },
  { t: '  lk->cpu = 0;' },
  { t: '  __atomic_store_n(&lk->locked, 0, __ATOMIC_RELEASE);', note: 'mở khóa' },
  { t: '  pop_off();' },
  { t: '}' },
]
const SPIN = slide({
  id: 'locks-spinlock',
  section: 'lab1',
  phase: 'xv6',
  title: 'Spinlock: acquire và release (kernel/spinlock.c)',
  zoom: 1.2,
  labels: ['1. Khóa là một biến', '2. Tắt ngắt', '3. CPU 0 giành', '4. CPU 1 xoay chờ', '5. release'],
  say: [
    'struct spinlock chỉ có biến locked: 0 là rảnh, 1 là đang bị giữ.',
    'acquire đầu tiên tắt ngắt bằng push_off. Nếu ngắt xảy ra giữa chừng và handler cũng xin khóa này, CPU tự chờ chính mình mãi.',
    'amoswap đổi locked thành 1 và trả giá trị cũ trong một lệnh không thể chen ngang. Cũ bằng 0: CPU 0 giành được.',
    'CPU 1 cũng swap, nhận cũ bằng 1, nên vòng while lặp lại. Đó là "spin", xoay chờ.',
    'release ghi locked = 0 bằng một lệnh store, rồi pop_off. Lần swap tiếp theo của CPU 1 trả 0 và nó vào.',
  ],
  notes: [
    'Code trích rút gọn (bỏ chú thích gốc). __atomic_exchange_n biên dịch thành amoswap.w.aq; __atomic_store_n thành fence rw,w rồi sw zero.',
    'ACQUIRE/RELEASE ngăn trình biên dịch và CPU dời các lệnh load/store của critical section ra ngoài khóa.',
  ],
  body: (s) => {
    const hot = [[0], [1], [3, 4], [3, 4, 5], [9, 10, 11]][s]
    const locked = s === 0 || s === 4 ? 0 : 1
    return (
      <Row gap={34} className="items-start">
        <CodeBox title="kernel/spinlock.c" zone="kernel" w={600} lines={SPIN_CODE} hot={hot} />
        <Col gap={16}>
          <Struct kind="lock" name="lk->locked" w={260} hot={s >= 2 && s <= 4}>
            <motion.p key={locked} className="mono text-[34px] font-bold" initial={{ scale: 1.4 }} animate={{ scale: 1 }} style={{ color: locked ? T.red : T.sage }}>
              {locked}
            </motion.p>
          </Struct>
          <CpuBox name="CPU 0" lines={[s >= 2 && s <= 3 ? 'giữ khóa' : s === 4 ? 'đã release' : '-', s === 1 ? 'ngắt: TẮT' : '']} tone={T.sage} hot={s === 2} />
          <CpuBox name="CPU 1" lines={[s === 3 ? 'swap → cũ = 1: lặp' : s === 4 ? 'swap → cũ = 0: vào' : '-']} tone={s === 3 ? T.red : T.link} hot={s === 3} />
        </Col>
      </Row>
    )
  },
})

/* ------------------------------------------------------------------ */
const PUSH_CODE = [
  { t: 'void push_off(void) {' },
  { t: '  int old = !!(rc_sstatus(SSTATUS_SIE) & SSTATUS_SIE);', note: 'đọc SIE' },
  { t: '  if (mycpu()->noff == 0)' },
  { t: '    mycpu()->intena = old;', note: 'nhớ lại' },
  { t: '  mycpu()->noff += 1;' },
  { t: '}' },
  { t: 'void pop_off(void) {' },
  { t: '  c->noff -= 1;' },
  { t: '  if (c->noff == 0 && c->intena)' },
  { t: '    intr_on();', note: 'bật lại' },
  { t: '}' },
]
const PUSHOFF = slide({
  id: 'locks-pushoff',
  section: 'lab1',
  phase: 'xv6',
  title: 'push_off và pop_off: tắt ngắt có đếm lồng nhau',
  zoom: 1.2,
  labels: ['1. acquire(A)', '2. acquire(B)', '3. release(B)', '4. release(A)'],
  say: [
    'acquire(A): noff từ 0 lên 1. Lần đầu nên nhớ ngắt đang bật (intena = 1) rồi tắt ngắt.',
    'acquire(B) khi đang giữ A: noff lên 2, ngắt vẫn tắt.',
    'release(B): noff về 1. Vẫn còn giữ A nên ngắt phải tiếp tục tắt.',
    'release(A): noff về 0 và intena = 1 nên pop_off bật lại ngắt.',
  ],
  notes: ['push_off/pop_off khác intr_off/intr_on ở chỗ chúng đếm: hai push_off cần hai pop_off. Nếu ngắt vốn đã tắt lúc đầu thì sau pop_off vẫn tắt.'],
  body: (s) => {
    const noff = [1, 2, 1, 0][s]
    const hot = [[2, 3, 4], [4], [7], [7, 8, 9]][s]
    return (
      <Row gap={34} className="items-start">
        <CodeBox title="kernel/spinlock.c" zone="kernel" w={640} lines={PUSH_CODE} hot={hot} />
        <Col gap={16}>
          <Struct kind="cpu" name="mycpu()" w={260}>
            <div className="mono flex flex-col gap-2 text-[18px]">
              <span>noff = <b style={{ color: T.accent }}>{noff}</b></span>
              <span>intena = 1</span>
              <span style={{ color: noff > 0 ? T.red : T.sage }}>ngắt: {noff > 0 ? 'TẮT' : 'BẬT'}</span>
            </div>
          </Struct>
          <Row gap={8}>
            {pill('A', LK, s === 0 || s === 1 || s === 2)}
            {pill('B', LK, s === 1)}
          </Row>
        </Col>
      </Row>
    )
  },
})

/* ------------------------------------------------------------------ */
const SLEEP_CODE = [
  { t: 'void acquiresleep(struct sleeplock *lk) {' },
  { t: '  acquire(&lk->lk);', note: 'spinlock ngắn' },
  { t: '  while (lk->locked) {' },
  { t: '    sleep_prepare(lk);', note: 'đăng ký chờ' },
  { t: '    release(&lk->lk);' },
  { t: '    sleep();', note: 'nhường CPU' },
  { t: '    acquire(&lk->lk);' },
  { t: '  }' },
  { t: '  lk->locked = 1; lk->pid = myproc()->pid;' },
  { t: '  release(&lk->lk);' },
  { t: '}' },
  { t: 'void releasesleep(struct sleeplock *lk) {' },
  { t: '  acquire(&lk->lk);  lk->locked = 0;' },
  { t: '  wakeup(lk);', note: 'đánh thức' },
  { t: '  release(&lk->lk);' },
  { t: '}' },
]
const SLEEPLOCK = slide({
  id: 'locks-sleeplock',
  section: 'lab1',
  phase: 'xv6',
  title: 'Sleeplock: chờ bằng cách ngủ (kernel/sleeplock.c)',
  zoom: 1.1,
  labels: ['1. Cấu trúc', '2. A giữ khóa', '3. B xin, phải ngủ', '4. A release', '5. B vào'],
  say: [
    'sleeplock gồm biến locked, một spinlock lk bảo vệ biến đó, và pid của người đang giữ.',
    'Tiến trình A acquiresleep: locked = 0 nên đặt locked = 1, pid = A. Giữ bao lâu cũng được.',
    'B xin khi locked = 1: đăng ký chờ trên kênh lk rồi sleep(). B chuyển SLEEPING và CPU rảnh để chạy việc khác, không xoay.',
    'A releasesleep: locked = 0 rồi wakeup(lk). B thành RUNNABLE.',
    'B được lập lịch, vòng while thấy locked = 0, đặt locked = 1 và vào.',
  ],
  notes: [
    'Dùng khi giữ khóa lâu hoặc có thể ngủ (đọc đĩa với inode, sysinfo_buf 35 KB). Không dùng trong trình xử lý ngắt vì ngắt không được ngủ.',
    'Bản xv6 của nhóm dùng cặp sleep_prepare(chan) rồi sleep() thay cho sleep(chan, lock) của bản gốc; ý tưởng giống nhau.',
  ],
  body: (s) => {
    const hot = [[0], [8], [2, 3, 4, 5], [11, 12, 13], [2, 8]][s]
    const locked = s === 0 || s === 3 ? 0 : 1
    const bState = s <= 1 ? '-' : s === 2 ? 'SLEEPING' : s === 3 ? 'RUNNABLE' : 'RUNNING'
    return (
      <Row gap={30} className="items-start">
        <CodeBox title="kernel/sleeplock.c" zone="kernel" w={600} lines={SLEEP_CODE} hot={hot} />
        <Col gap={14}>
          <Struct kind="lock" name="sleeplock" w={270} hot={s === 1 || s === 3}>
            <div className="mono text-[17px] leading-relaxed">
              locked = <b style={{ color: locked ? T.red : T.sage }}>{locked}</b>
              <br />
              pid = {s === 1 || s === 2 ? 'A' : s === 4 ? 'B' : '0'}
            </div>
          </Struct>
          <Struct kind="proc" name="A" w={270}>
            <p className="mono text-[16px]">{s === 0 ? '-' : s <= 2 ? 'RUNNING, giữ khóa' : s === 3 ? 'vừa release' : 'tiếp tục'}</p>
          </Struct>
          <Struct kind="proc" name="B" w={270} hot={s >= 2}>
            <p className="mono text-[16px]" style={{ color: s === 2 ? T.red : T.ink }}>{bState}</p>
          </Struct>
        </Col>
      </Row>
    )
  },
})

/* ------------------------------------------------------------------ */
const ROWS: { name: string; kind: 'spin' | 'sleep'; guards: string; used: string }[] = [
  { name: 'pr.lock', kind: 'spin', guards: 'printk (một dòng in)', used: 'Lab 0: trace in "syscall ..."' },
  { name: 'pid_lock', kind: 'spin', guards: 'nextpid', used: 'Lab 1: allocpid trong kfork' },
  { name: 'p->lock', kind: 'spin', guards: 'state, chan, pid', used: 'Lab 1: scheduler, collect_procs' },
  { name: 'wait_lock', kind: 'spin', guards: 'p->parent', used: 'Lab 1: kfork, collect_procs' },
  { name: 'ftable.lock', kind: 'spin', guards: 'file[], f->ref', used: 'Lab 1: filealloc, collect_files' },
  { name: 'ip->lock', kind: 'sleep', guards: 'nội dung inode', used: 'Lab 1: sys_open: ilock(ip)' },
  { name: 'sysinfo_lock', kind: 'sleep', guards: 'sysinfo_buf (35 KB)', used: 'Lab 1: sys_sysinfo (nhóm thêm)' },
  { name: 'kmem.lock', kind: 'spin', guards: 'kmem.freelist', used: 'Lab 2: đếm free_ram; kalloc ở kfork' },
]
const WHERE = slide({
  id: 'locks-where',
  section: 'lab1',
  phase: 'xv6',
  title: 'Các khóa dùng trong 3 lab và dùng ở đâu',
  zoom: 1.2,
  labels: ['1. Khóa dùng trong lab', '2. Ba quy tắc'],
  say: [
    'Khóa ngắn bảo vệ dữ liệu nhỏ là spinlock. Khóa giữ lâu hoặc có thể ngủ là sleeplock.',
    'Ba quy tắc: lấy theo một chiều cố định, không ngủ khi giữ spinlock, và nhóm không copyout lượng lớn khi giữ spinlock.',
  ],
  notes: [
    'Chiều khóa của nhóm: wait_lock rồi p->lock, giống kwait() và kexit(). Hai chỗ lấy ngược chiều có thể deadlock.',
    'kwait() gốc của xv6 vẫn copyout 4 byte (xstate) khi giữ wait_lock và pp->lock vì lượng chép nhỏ; sysinfo chép 35 KB nên phải copyout sau khi nhả mọi spinlock.',
    'collect_files() chỉ giữ ftable.lock trong lúc đọc file[], nhả trước khi collect_procs().',
  ],
  body: (s) =>
    s === 0 ? (
      <div className="flex flex-col gap-2">
        <div className="mono grid grid-cols-[170px_100px_220px_380px] gap-x-4 px-3 text-[14px]" style={{ color: T.soft }}>
          <span>khóa</span><span>loại</span><span>bảo vệ</span><span>dùng ở</span>
        </div>
        {ROWS.map((r, i) => (
          <motion.div
            key={r.name}
            className="mono grid grid-cols-[170px_100px_220px_380px] items-center gap-x-4 rounded-[8px] border px-3 py-2 text-[17px]"
            style={{ borderColor: alpha(LK, 0.45), background: alpha(r.kind === 'spin' ? LK : T.link, 0.1) }}
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
          >
            <b>{r.name}</b>
            <span style={{ color: r.kind === 'spin' ? LK : T.link }}>{r.kind === 'spin' ? 'spinlock' : 'sleeplock'}</span>
            <span style={{ color: T.muted }}>{r.guards}</span>
            <span style={{ color: T.muted }}>{r.used}</span>
          </motion.div>
        ))}
      </div>
    ) : (
      <Col gap={18}>
        <Row gap={14}>{pill('wait_lock', LK, true)}<Arrow why="luôn lấy theo chiều này" tone={T.accent} active len={170} />{pill('p->lock', LK, true)}</Row>
        <Chip tone={T.red}>không sleep khi đang giữ spinlock</Chip>
        <Chip tone={T.red}>nhóm tránh copyout khi giữ spinlock (chép lớn, có thể ngủ)</Chip>
      </Col>
    ),
})


/* ------------------------------------------------------------------ */
const PLOCK_CODE = [
  { t: '// proc.h: struct proc' },
  { t: '  struct spinlock lock;', note: 'p->lock' },
  { t: '  // p->lock must be held when using:' },
  { t: '  state, chan, killed, xstate, pid' },
  { t: '// scheduler()' },
  { t: '  acquire(&p->lock);' },
  { t: '  p->state = RUNNING;  swtch(&c->context, &p->context);', note: 'vẫn giữ khóa' },
  { t: '// yield()  (chạy trên p, sau khi p được chọn lại)' },
  { t: '  acquire(&p->lock);  p->state = RUNNABLE;' },
  { t: '  sched();' },
  { t: '  release(&p->lock);', note: 'p nhả khóa của scheduler' },
]
const PLOCK = slide({
  id: 'locks-plock',
  section: 'lab1',
  phase: 'xv6',
  title: 'p->lock: khóa của từng tiến trình, giữ xuyên swtch',
  zoom: 1.15,
  labels: ['1. Bảo vệ gì', '2. scheduler giữ khóa', '3. Giữ qua swtch', '4. Tiến trình nhả'],
  say: [
    'Mỗi struct proc có một khóa p->lock. Đổi state, chan, killed, xstate, pid đều phải giữ nó.',
    'scheduler lấy p->lock trước khi xét state của p. Nhờ vậy hai CPU không cùng chọn một tiến trình RUNNABLE.',
    'Lạ ở chỗ: scheduler vẫn giữ khóa khi swtch sang p. Khóa này đi theo luồng điều khiển chứ không gắn với một hàm.',
    'p chạy tiếp, tới chỗ nhả: forkret (tiến trình mới) hoặc cuối yield. Cùng một khóa được acquire ở scheduler và release ở p.',
  ],
  notes: [
    'sched() kiểm tra holding(&p->lock) và mycpu()->noff == 1: đúng một spinlock đang giữ, chính là p->lock. Có thêm khóa nào khác thì panic("sched locks").',
    'collect_procs của nhóm cũng lấy p->lock để đọc state và nsched nhất quán.',
  ],
  body: (s) => {
    const hot = [[1, 2, 3], [5, 6], [6], [8, 9, 10]][s]
    return (
      <Row gap={28} className="items-start">
        <CodeBox title="proc.h, proc.c" zone="kernel" w={650} lines={PLOCK_CODE} hot={hot} />
        <Col gap={12}>
          <Struct kind="lock" name="p->lock" w={290} hot>
            <p className="mono text-[17px]" style={{ color: s === 3 ? T.sage : T.red }}>{s === 3 ? 'đã nhả bởi p' : 'đang giữ'}</p>
          </Struct>
          <Struct kind="cpu" name="ai giữ" w={290}>
            <p className="mono text-[16px]">{s === 0 ? '-' : s === 1 ? 'scheduler' : s === 2 ? 'scheduler → swtch → p' : 'p (yield/forkret)'}</p>
          </Struct>
        </Col>
      </Row>
    )
  },
})

/* ------------------------------------------------------------------ */
const WAIT_CODE = [
  { t: '// kexit: con kết thúc' },
  { t: '  acquire(&wait_lock);' },
  { t: '  reparent(p);', note: 'con của p giao init' },
  { t: '  wakeup(p->parent);', note: 'đánh thức cha' },
  { t: '  acquire(&p->lock);  p->state = ZOMBIE;' },
  { t: '  release(&wait_lock);  sched();' },
  { t: '// kwait: cha chờ con' },
  { t: '  acquire(&wait_lock);' },
  { t: '  for (pp...) if (pp->parent == p) {', note: 'đọc p->parent' },
  { t: '    acquire(&pp->lock);  if (ZOMBIE) return pid;' },
  { t: '  sleep_prepare(p);  release(&wait_lock);  sleep();', note: 'chờ' },
]
const WAIT = slide({
  id: 'locks-wait',
  section: 'lab1',
  phase: 'xv6',
  title: 'wait_lock: một khóa chung cho quan hệ cha - con',
  zoom: 1.1,
  labels: ['1. Ai đụng vào p->parent', '2. kexit', '3. kwait', '4. Vì sao thứ tự này'],
  say: [
    'p->parent bị nhiều nơi đụng: kfork ghi, kexit giao con cho init, kwait đọc, collect_procs của nhóm đọc. Cha và con mỗi bên một p->lock nên không đủ.',
    'kexit lấy wait_lock, giao con cho init, đánh thức cha, rồi mới lấy p->lock và đặt ZOMBIE.',
    'kwait lấy wait_lock, quét tìm con có parent == p, lấy pp->lock để xem state. Không có con ZOMBIE thì sleep_prepare, nhả wait_lock, ngủ.',
    'Luôn wait_lock rồi p->lock. Đổi chiều có thể deadlock. Cha kiểm tra và đi ngủ dưới wait_lock nên wakeup của con không bị lọt khe.',
  ],
  notes: [
    'Nếu không có wait_lock: cha xem con chưa ZOMBIE, chưa kịp ngủ; con exit và wakeup đúng lúc đó; cha ngủ mãi (lost wakeup). Giữ wait_lock từ lúc kiểm tra tới lúc đăng ký ngủ chặn khe hở đó.',
    'collect_procs của nhóm lấy wait_lock trước p->lock, cùng chiều với hai hàm này.',
  ],
  body: (s) => {
    const hot = [[8], [1, 2, 3, 4, 5], [7, 8, 9, 10], [1, 4, 7, 9]][s]
    return (
      <Row gap={28} className="items-start">
        <CodeBox title="kernel/proc.c" zone="kernel" w={680} lines={WAIT_CODE} hot={hot} />
        <Col gap={12}>
          <Struct kind="lock" name="wait_lock" w={290} hot>
            <p className="mono text-[16px] leading-relaxed">
              {s === 0 ? 'bảo vệ p->parent' : s === 1 ? 'kexit giữ' : s === 2 ? 'kwait giữ, nhả trước khi ngủ' : 'wait_lock → p->lock'}
            </p>
          </Struct>
          {s === 0 && (
            <Col gap={6}>
              {['kfork: ghi', 'kexit/reparent: ghi', 'kwait: đọc', 'collect_procs: đọc'].map((t) => (
                <Chip key={t} tone={LK}>{t}</Chip>
              ))}
            </Col>
          )}
        </Col>
      </Row>
    )
  },
})

export const LOCKS_V2 = [WHY, SPIN, PUSHOFF, SLEEPLOCK, PLOCK, WAIT, WHERE]
