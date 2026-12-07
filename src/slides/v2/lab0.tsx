// Lab 0: thêm syscall trace. Khuôn: bài toán -> xv6 có sẵn -> nhóm giải -> minh họa -> kiểm thử.
import { T } from '@/diagram/tokens'
import { LAB0_SLIDES } from '../lab0/Lab0Slides'
import {
  Arrow,
  C,
  Cells,
  CodeBox,
  Col,
  Chip,
  Fields,
  Row,
  slide,
  Struct,
  Term,
  Terms,
  Zone,
} from '@/viz/kit'

const KR = '#e88fb0'

function Proc({ name, pid, mask, hotMask, hot, w = 290 }: { name: string; pid: number; mask: number; hotMask?: boolean; hot?: boolean; w?: number }) {
  return (
    <Struct kind="proc" name={`tiến trình ${name}`} w={w} hot={hot}>
      <Fields
        keyW={110}
        rows={[
          { k: 'pid', v: pid },
          { k: 'name', v: name },
          { k: 'tracemask', v: mask, hot: hotMask },
        ]}
      />
    </Struct>
  )
}

/* ------------------------------------------------------------------ */
/* Thuật ngữ của Lab 0                                                 */
/* ------------------------------------------------------------------ */
const TERMS = slide({
  id: 'lab0-terms',
  section: 'lab0',
  title: 'Lab 0: những thuật ngữ cần nhớ',
  zoom: 1.2,
  labels: ['1. Thuật ngữ Lab 0'],
  notes: [
    'Nhắc lại đúng những thứ dùng trong Lab 0: syscall, số hiệu, mask, bảng syscalls[], argint(), myproc(), fork/exec.',
    'Trong nhánh xv6-riscv này, hàm lõi trong nhân tên kfork() và kexec(); fork() và exec() chỉ là stub ở user.',
  ],
  body: () => (
    <div className="w-[1080px]">
      <Terms
        items={[
          { abbr: 'syscall', full: 'System call', vi: 'cách chương trình nhờ nhân làm việc', src: 'user/usys.pl' },
          { abbr: 'SYS_trace', full: 'syscall number', vi: 'số hiệu 23 của trace', src: 'kernel/syscall.h' },
          { abbr: 'tracemask', full: 'trace mask', vi: 'số nguyên, bit n bật = theo dõi syscall n; trường mới của struct proc', src: 'kernel/proc.h' },
          { abbr: 'syscalls[]', full: 'dispatch table', vi: 'mảng con trỏ hàm, chỉ số = số hiệu', src: 'kernel/syscall.c' },
          { abbr: 'argint()', full: 'Argument integer', vi: 'đọc đối số số nguyên thứ n của syscall', src: 'kernel/syscall.c' },
          { abbr: 'myproc()', full: 'My process', vi: 'tiến trình đang chạy trên CPU này', src: 'kernel/proc.c' },
          { abbr: 'fork / exec', full: 'tạo con / đổi chương trình', vi: 'trong nhân tên kfork(), kexec()', src: 'kernel/proc.c, exec.c' },
        ]}
      />
    </div>
  ),
})

/* ------------------------------------------------------------------ */
/* 1. Bài toán                                                         */
/* ------------------------------------------------------------------ */
const README_TRACE = [
  { t: 'trace 32 grep hello README', k: 'cmd' as const },
  { t: 'syscall read -> 1023', k: 'hot' as const },
  { t: 'syscall read -> 965', k: 'hot' as const },
  { t: 'syscall read -> 453', k: 'hot' as const },
  { t: 'syscall read -> 0', k: 'hot' as const },
]
const PROBLEM = slide({
  id: 'lab0-problem',
  section: 'lab0',
  phase: 'problem',
  title: 'Bài toán: trace, theo dõi syscall của một chương trình',
  zoom: 1.3,
  labels: ['1. Lệnh cần chạy', '2. grep mở README', '3. grep đọc: có in', '4. Mọi lần đọc', '5. Không trace: im lặng'],
  say: [
    'Đề: thêm syscall trace(mask) và lệnh trace. Chạy một chương trình và in mỗi syscall nằm trong mask, kèm giá trị trả về.',
    'grep mở README bằng open. Bit của open không có trong mask 32 nên không in gì.',
    'grep gọi read: bit 5 bật trong mask 32 nên in dòng "syscall read -> 1023".',
    'Mỗi lần read là một dòng. Giá trị trả về là số byte đọc được, đến 0 là hết file.',
    'Chạy grep không qua trace thì mask của nó là 0, không in gì.',
  ],
  notes: [
    'trace 32 grep hello README: 32 = 1 << 5, mà SYS_read = 5, nên chỉ theo dõi read.',
    'open (15) và close (21) không nằm trong mask nên không in. Mask chỉ gắn với tiến trình grep, không ảnh hưởng shell.',
    'Các giá trị 1023, 965, 453, 0 là kết quả chạy thật trên bản xv6 của nhóm (README của repo này), khác ví dụ trong đề vì README khác độ dài.',
    'Yêu cầu của đề: viết user/trace.c nhận mask và lệnh cần chạy; trace(mask) chỉ bật cho tiến trình gọi, không ảnh hưởng tiến trình khác.',
  ],
  qa: undefined,
  body: (s) => (
    <Col gap={26}>
      <Row gap={22}>
        {s >= 1 && s <= 3 && (
          <>
            <Proc name="grep" pid={3} mask={32} hot={s === 2} />
            <Arrow
              dir="right"
              len={160}
              tone={s === 2 ? T.accent : T.muted}
              active={s >= 1 && s <= 3}
              why={s === 1 ? 'open("README") → fd 3: không in' : 'read(3): bit 5 bật → in'}
            />
            <Struct kind="file" name="README" w={220} hot={s === 1}>
              <p className="text-[17px]">file trên đĩa</p>
              <p className="mono mt-1 text-[14px]" style={{ color: T.muted }}>fd 3 trỏ tới đây</p>
            </Struct>
          </>
        )}
        {s === 4 && (
          <Proc name="grep" pid={4} mask={0} />
        )}
      </Row>
      <Row gap={30} className="items-start">
        <Term
          w={s === 4 ? 420 : 560}
          lines={README_TRACE}
          shown={s === 0 || s === 1 ? 1 : s === 2 ? 2 : 5}
        />
        {s === 4 && <Term w={420} title="terminal (không trace)" lines={[{ t: 'grep hello README', k: 'cmd' }, { t: '(không in gì thêm)', k: 'dim' }]} />}
      </Row>
      {s === 0 && (
        <Row gap={14}>
          <Chip tone={T.accent}>trace = chương trình bọc</Chip>
          <Chip tone={T.link}>32 = mask: bit 5 bật</Chip>
          <Chip tone={T.sage}>grep hello README = chương trình thật</Chip>
        </Row>
      )}
    </Col>
  ),
})

/* ------------------------------------------------------------------ */
/* 2. xv6 có sẵn: công cụ đề gợi ý                                     */
/* ------------------------------------------------------------------ */
const NEED = [
  { need: 'Gọi syscall từ user', tool: 'stub trong user/usys.S, sinh từ usys.pl; khai báo ở user/user.h', from: 'đề, mục 4: "How to add a new System call"' },
  { need: 'Nhân tìm đúng hàm', tool: 'syscall.h (số hiệu) + syscalls[] trong syscall.c', from: 'đề, mục 6: routes in syscall.c' },
  { need: 'Đọc đối số số nguyên', tool: 'argint(n, &x), argaddr(n, &p)', from: 'đề, mục 5, ví dụ sys_fstat()' },
  { need: 'Đọc/ghi vùng nhớ user', tool: 'copyin(), copyout(), fetchstr()', from: 'đề, mục 5, ví dụ filestat()' },
]
const HAVE = slide({
  id: 'lab0-xv6-have',
  section: 'lab0',
  phase: 'xv6',
  title: 'xv6 có sẵn gì để thêm một syscall',
  zoom: 1.1,
  labels: ['1. Gọi từ user', '2. Nhân tìm hàm', '3. Đọc đối số', '4. Đọc vùng nhớ user'],
  say: [
    'Phía user: stub usys.S đã tự sinh từ usys.pl. Mình chỉ thêm một dòng entry.',
    'Phía nhân: số hiệu trong syscall.h và bảng syscalls[] trong syscall.c.',
    'Đối số của syscall không phải đối số C. Nó nằm trong trapframe, lấy bằng argint() và argaddr().',
    'Nếu đối số là con trỏ tới dữ liệu của user thì phải copyin/copyout, nhân không tự đọc thẳng được.',
  ],
  notes: [
    'Mục 5 của đề chỉ ra sys_fstat() và filestat() là ví dụ để đọc cách lấy đối số và trả dữ liệu ngược cho user.',
    'Mọi hàm sys_*(void) cùng chữ ký để xếp vào mảng con trỏ hàm; vì vậy đối số không đi qua tham số C mà đọc từ p->trapframe->a0..a5.',
    'argint() và argaddr() gọi argraw(), lấy thẳng giá trị thanh ghi đã cất trong trapframe.',
    'Khi đối số là con trỏ, đó là địa chỉ ảo của user, vô nghĩa trong bảng trang của nhân; nên phải dùng copyin()/copyout()/fetchstr().',
  ],
  body: (s) => (
    <div className="flex w-[1120px] flex-col gap-3">
      {NEED.map((r, i) => (
        <div
          key={r.need}
          className="grid items-center gap-4 rounded-[10px] border px-4 py-3"
          style={{
            gridTemplateColumns: '260px 1fr 280px',
            borderColor: i === s ? T.accent : T.rule,
            background: i === s ? 'rgba(240,138,89,0.12)' : 'rgba(0,0,0,0.1)',
            opacity: i > s ? 0.25 : 1,
            transition: 'all .3s',
          }}
        >
          <span className="text-[19px] font-semibold">{r.need}</span>
          <span className="mono text-[16px]" style={{ color: T.ink }}>{r.tool}</span>
          <span className="text-[14px]" style={{ color: T.soft }}>{r.from}</span>
        </div>
      ))}
    </div>
  ),
})

/* ------------------------------------------------------------------ */
/* 3. Nối 6 file                                                       */
/* ------------------------------------------------------------------ */
const WIRING = slide({
  id: 'lab0-xv6-wiring',
  section: 'lab0',
  phase: 'solution',
  title: 'Nhóm làm: nối trace() từ user vào nhân bằng 6 file',
  zoom: 1.3,
  labels: ['1. Cho user biên dịch được', '2. Sinh stub', '3. Số hiệu chung', '4. Nối vào hàm thật'],
  say: [
    'Makefile đưa chương trình _trace vào đĩa. user.h khai báo int trace(int) để C chịu biên dịch.',
    'usys.pl có thêm entry("trace"). Khi make, Perl sinh stub li a7, 23; ecall; ret.',
    'syscall.h ghi #define SYS_trace 23. Cả user và nhân dùng chung con số này.',
    'syscall.c đăng ký syscalls[SYS_trace] = sys_trace. sys_trace() nằm trong sysproc.c.',
  ],
  notes: [
    'Sáu file: Makefile (UPROGS += $U/_trace), user/user.h (int trace(int)), user/usys.pl (entry("trace")), kernel/syscall.h (SYS_trace 23), kernel/syscall.c (syscalls[], syscall_names[]), kernel/sysproc.c (sys_trace).',
    'Không sửa tay user/usys.S vì nó được sinh lại mỗi lần make.',
    'Số 23 là chỉ số trong syscalls[]; stub ghi 23 vào a7, nhân dùng a7 để tra bảng.',
  ],
  body: (s) => (
    <Col gap={16}>
      <Zone title="USER SPACE" tone={T.link}>
        <Col gap={14}>
          <Row gap={22}>
            <Struct kind="ufn" name="Makefile" w={420}>
              <C>UPROGS += $U/_trace</C>
            </Struct>
            <Struct kind="ufn" name="user/user.h" w={380}>
              <C>int trace(int);</C>
            </Struct>
          </Row>
          {s >= 1 && (
            <Row gap={22}>
              <Struct kind="ufn" name="user/usys.pl" w={420} hot={s === 1}>
                <C>entry("trace");</C>
              </Struct>
              <Arrow dir="right" why="Perl sinh khi make" tone={T.link} active={s === 1} len={110} />
              <Struct kind="ufn" name="user/usys.S" w={360} hot={s === 1}>
                <C>li a7, 23 · ecall · ret</C>
              </Struct>
            </Row>
          )}
        </Col>
      </Zone>
      {s >= 2 && (
        <Zone title="KERNEL" tone={KR}>
          <Row gap={16}>
            <Struct kind="kfn" name="kernel/syscall.h" w={330} hot={s === 2}>
              <C>#define SYS_trace 23</C>
            </Struct>
            {s >= 3 && (
              <>
                <Arrow dir="right" why="chỉ số bảng" tone={KR} active={s === 3} len={90} />
                <Struct kind="kfn" name="kernel/syscall.c" w={360} hot={s === 3}>
                  <C>[SYS_trace] = sys_trace</C>
                </Struct>
                <Arrow dir="right" why="gọi hàm" tone={KR} active={s === 3} len={90} />
                <Struct kind="kfn" name="kernel/sysproc.c" w={250} hot={s === 3}>
                  <C>sys_trace()</C>
                </Struct>
              </>
            )}
          </Row>
        </Zone>
      )}
    </Col>
  ),
})

/* ------------------------------------------------------------------ */
/* 4. syscall() điều phối                                              */
/* ------------------------------------------------------------------ */
const DISPATCH = slide({
  id: 'lab0-xv6-dispatch',
  section: 'lab0',
  phase: 'xv6',
  title: 'xv6 có sẵn: syscall() đọc a7, gọi hàm, ghi a0',
  zoom: 1.3,
  labels: ['1. a7 chọn hàm', '2. Hàm đọc đối số', '3. Kết quả vào a0', '4. Đối số là con trỏ'],
  say: [
    'syscall() lấy a7 = 23 trong trapframe, rồi chọn ô 23 của syscalls[].',
    'sys_trace() không có tham số C. Nó gọi argint(0) để lấy a0 = 32 từ trapframe.',
    'Giá trị trả về được ghi vào a0 của trapframe. Lát nữa userret nạp a0 này về cho user.',
    'Nếu a0 là địa chỉ ảo của user, nhân không đọc thẳng. copyin và copyout dịch qua bảng trang user.',
  ],
  notes: [
    'syscall() trong kernel/syscall.c: num = p->trapframe->a7; kiểm tra num hợp lệ và syscalls[num] khác NULL; ret = syscalls[num](); p->trapframe->a0 = ret.',
    'Đối số nằm ở a0..a5 của trapframe. argint(n) và argaddr(n) đọc qua argraw(n).',
    'Địa chỉ ảo của user chỉ có nghĩa trong bảng trang của user; lúc chạy trong nhân, satp trỏ tới bảng trang nhân nên không dùng được trực tiếp.',
  ],
  body: (s) =>
    s < 3 ? (
      <Row gap={18}>
        <Struct kind="reg" name="trapframe" w={250} hot>
          <Fields
            keyW={50}
            rows={[
              { k: 'a0', v: s === 2 ? '0' : '32', hot: s === 1 || s === 2 },
              { k: 'a1', v: '·', dim: true },
              { k: 'a7', v: '23', hot: s === 0 },
            ]}
          />
        </Struct>
        <Arrow dir="right" why={s === 0 ? 'num = a7' : s === 1 ? 'argint(0) → 32' : 'a0 = ret'} tone={T.accent} active len={110} />
        <Col gap={10}>
          <Struct kind="array" name="syscalls[ ]">
            <Cells items={['', 'sys_trace', 'sys_sysinfo', '']} base={22} hot={[1]} cw={108} ch={42} size={14} />
          </Struct>
        </Col>
      </Row>
    ) : (
      <Row gap={24}>
        <Struct kind="reg" name="trapframe" w={300}>
          <Fields keyW={50} rows={[{ k: 'a0', v: '0x3fffff0000', hot: true }]} />
        </Struct>
        <Arrow dir="right" why="copyout: dịch VA qua bảng trang user" tone={T.accent} active len={230} />
        <Struct kind="mem" name="RAM của user" w={300}>
          <p className="text-[17px]">dữ liệu nằm ở VA đó</p>
          <p className="mono text-[14px]" style={{ color: T.muted }}>nhân không ghi thẳng *a0</p>
        </Struct>
      </Row>
    ),
})

/* ------------------------------------------------------------------ */
/* 5. Nhóm giải: toàn cảnh (fork -> mask -> exec -> output -> wait)    */
/* ------------------------------------------------------------------ */
const OVERVIEW = slide({
  id: 'lab0-sol-overview',
  section: 'lab0',
  phase: 'solution',
  title: 'Nhóm làm: một lệnh trace chạy từ đầu đến cuối',
  zoom: 1.35,
  labels: ['1. Shell fork', '2. Con chạy trace', '3. trace(32)', '4. exec grep', '5. grep chạy', '6. Cha nhận kết quả'],
  say: [
    'Shell gọi fork. kfork chép tiến trình, và chép luôn tracemask của cha (đang là 0) sang con.',
    'Con exec chương trình trace. Lúc này tiến trình con tên là trace, tracemask vẫn là 0.',
    'trace gọi trace(32): sys_trace() ghi 32 vào tracemask của đúng tiến trình này.',
    'trace gọi exec(grep). exec chỉ thay mã chương trình. tracemask không bị đụng, vẫn là 32.',
    'grep chạy, mỗi lần gọi read thì syscall() thấy bit 5 và in một dòng.',
    'grep exit, shell wait() về. Mask của shell vẫn 0 nên shell không bị trace.',
  ],
  notes: [
    'Dòng đời của mask: sh (0) -> kfork chép np->tracemask = p->tracemask (0) -> trace(32) bật 32 trong con -> kexec không đụng tracemask -> syscall() lọc theo bit -> kexit/freeproc đặt tracemask = 0.',
    'Vì kfork chép mask, các tiến trình con của grep (nếu có) cũng bị trace. Shell không bị vì mask của nó vẫn là 0.',
    'Con là cùng một tiến trình qua exec (cùng pid), exec chỉ thay ảnh bộ nhớ.',
  ],
  body: (s) => (
    <Col gap={22}>
      <Row gap={26}>
        <Proc name="sh" pid={2} mask={0} hot={s === 0 || s === 5} w={250} />
        {s >= 0 && (
          <>
            <Arrow dir={s === 5 ? 'left' : 'right'} why={s === 0 ? 'fork: tạo con, chép mask' : s === 5 ? 'wait() về' : 'cha chờ con'} tone={T.accent} active={s === 0 || s === 5} len={150} />
            <Proc
              name={s <= 1 ? (s === 0 ? 'sh (bản sao)' : 'trace') : s === 2 ? 'trace' : 'grep'}
              pid={3}
              mask={s >= 2 ? 32 : 0}
              hotMask={s === 2}
              hot={s !== 0 && s !== 5}
              w={290}
            />
          </>
        )}
      </Row>
      <Row gap={30}>
        <Term
          w={520}
          lines={[
            { t: 'trace 32 grep hello README', k: 'cmd' },
            { t: 'syscall read -> 1023', k: 'hot' },
            { t: 'syscall read -> 965', k: 'hot' },
            { t: 'syscall read -> 453', k: 'hot' },
            { t: 'syscall read -> 0', k: 'hot' },
            { t: '$', k: 'dim' },
          ]}
          shown={s < 4 ? 1 : s === 4 ? 5 : 6}
        />
        <div className="w-[360px]">
          {s === 0 && <Chip tone={T.accent}>kfork: np-&gt;tracemask = p-&gt;tracemask</Chip>}
          {s === 1 && <Chip tone={T.link}>exec(&quot;trace&quot;): pid không đổi</Chip>}
          {s === 2 && <Chip tone={KR}>sys_trace: tracemask = 32</Chip>}
          {s === 3 && <Chip tone={T.sage}>exec(&quot;grep&quot;): tracemask giữ nguyên</Chip>}
          {s === 4 && <Chip tone={T.accent}>syscall(): (1U &lt;&lt; 5) &amp; 32 ≠ 0</Chip>}
          {s === 5 && <Chip tone={T.sage}>sh: tracemask = 0, im lặng</Chip>}
        </div>
      </Row>
    </Col>
  ),
})

/* ------------------------------------------------------------------ */
/* 6. Lưu mask                                                         */
/* ------------------------------------------------------------------ */
const SOL_MASK = slide({
  id: 'lab0-sol-mask',
  section: 'lab0',
  phase: 'solution',
  title: 'Nhóm làm (1): ghi mask vào struct proc',
  zoom: 1.4,
  labels: ['1. Thêm trường', '2. sys_trace ghi mask'],
  say: [
    'struct proc thêm trường tracemask. Mỗi tiến trình có mask riêng nên không ảnh hưởng nhau.',
    'sys_trace() đọc đối số bằng argint(0), rồi ghi vào tracemask của tiến trình đang gọi.',
  ],
  notes: [
    'kernel/proc.h thêm uint64 tracemask. allocproc/freeproc đặt về 0 để slot được dùng lại không mang mask cũ.',
    'sys_trace(): argint(0, &mask); myproc()->tracemask = mask; return 0.',
  ],
  body: (s) => (
    <Row gap={30}>
      <Struct kind="proc" name="struct proc (kernel/proc.h)" w={380} hot={s === 0}>
        <Fields
          keyW={110}
          rows={[
            { k: 'pid', v: '·' },
            { k: 'state', v: '·' },
            { k: 'ofile[ ]', v: '·' },
            { k: 'tracemask', v: s === 1 ? '32' : '(mới, uint64)', hot: true },
          ]}
        />
      </Struct>
      {s === 1 && (
        <>
          <Arrow dir="left" why="myproc()->tracemask = mask" tone={T.accent} active len={150} />
          <CodeBox
            title="kernel/sysproc.c"
            zone="kernel"
            w={440}
            lines={[
              { t: 'uint64 sys_trace(void) {' },
              { t: '  int mask;' },
              { t: '  argint(0, &mask);', note: 'mask = 32' },
              { t: '  myproc()->tracemask = mask;' },
              { t: '  return 0;' },
              { t: '}' },
            ]}
            hot={[2, 3]}
          />
        </>
      )}
    </Row>
  ),
})

/* ------------------------------------------------------------------ */
/* 7. In trace trong syscall()                                         */
/* ------------------------------------------------------------------ */
const SOL_PRINT = slide({
  id: 'lab0-sol-print',
  section: 'lab0',
  phase: 'solution',
  title: 'Nhóm làm (2): in dòng trace trong syscall()',
  zoom: 1.4,
  labels: ['1. Cần tên để in', '2. Lọc theo bit sau khi chạy', '3. Vì sao trace in cả chính nó'],
  say: [
    'Cần tên syscall để in, nên thêm mảng syscall_names[] cùng chỉ số với syscalls[].',
    'Gọi hàm xong mới biết giá trị trả về, nên in sau lời gọi. In khi bit của num trong mask bật.',
    'Khi mask bật mọi bit, syscall trace tự in dòng của chính nó: lúc sys_trace trả về, mask đã được ghi.',
  ],
  notes: [
    'syscall() trong kernel/syscall.c của nhóm: ret = syscalls[num](); p->trapframe->a0 = ret; nếu ((1U << num) & p->tracemask) thì printk("syscall %s -> %ld\\n", syscall_names[num], ret).',
    'Dùng 1U (unsigned) để tránh hành vi không xác định khi dịch bit 31.',
    'Dòng "syscall exec -> 3" xuất hiện vì exec trả về argc = 3.',
  ],
  body: (s) =>
    s === 0 ? (
      <Struct kind="array" name="syscall_names[ ]  (mới)">
        <Cells items={['', '"trace"', '"sysinfo"', '']} base={22} hot={[1]} cw={130} ch={44} size={16} />
      </Struct>
    ) : s === 1 ? (
      <CodeBox
        title="kernel/syscall.c · syscall()"
        zone="kernel"
        w={700}
        lines={[
          { t: 'uint64 ret = syscalls[num]();', note: '1. gọi hàm thật' },
          { t: 'p->trapframe->a0 = ret;', note: '2. cất kết quả' },
          { t: 'if ((1U << num) & p->tracemask)', note: '3. bit của num bật?' },
          { t: '  printk("syscall %s -> %ld\\n",' },
          { t: '         syscall_names[num], ret);', note: '4. in' },
        ]}
        hot={[2, 3, 4]}
      />
    ) : (
      <Term
        w={560}
        lines={[
          { t: 'trace 2147483647 grep hello README', k: 'cmd' },
          { t: 'syscall trace -> 0', k: 'hot' },
          { t: 'syscall exec -> 3', k: 'out' },
          { t: 'syscall open -> 3', k: 'out' },
          { t: 'syscall read -> 1023', k: 'out' },
          { t: '...', k: 'dim' },
        ]}
      />
    ),
})

/* ------------------------------------------------------------------ */
/* 8. Vòng đời mask qua fork/exec/free                                 */
/* ------------------------------------------------------------------ */
const SOL_LIFE = slide({
  id: 'lab0-sol-lifecycle',
  section: 'lab0',
  phase: 'solution',
  title: 'Nhóm làm (3): mask sống và chết thế nào',
  zoom: 1.4,
  labels: ['1. fork chép mask', '2. exec giữ mask', '3. exit xóa mask'],
  say: [
    'kfork thêm một dòng: np->tracemask = p->tracemask. Con sinh ra giữ mask của cha.',
    'exec chỉ thay mã và bộ nhớ chương trình. Nó không đụng tracemask nên mask còn nguyên.',
    'freeproc đặt tracemask = 0 khi thu hồi slot, nên tiến trình mới dùng lại slot không bị trace nhầm.',
  ],
  notes: [
    'kfork: np->tracemask = p->tracemask (thêm dòng sau np->sz = p->sz).',
    'kexec không có dòng nào ghi p->tracemask, nên lệnh trace 32 grep... theo dõi được grep.',
    'freeproc kết thúc bằng p->tracemask = 0.',
  ],
  body: (s) => (
    <Row gap={20}>
      <Proc name={s === 0 ? 'cha' : s === 1 ? 'trace' : 'grep (đã exit)'} pid={s === 0 ? 2 : 3} mask={s === 0 ? 32 : s === 1 ? 32 : 32} w={270} />
      <Arrow
        dir="right"
        why={s === 0 ? 'kfork: chép mask' : s === 1 ? 'kexec: không đụng mask' : 'freeproc: mask = 0'}
        tone={T.accent}
        active
        len={170}
      />
      <Proc name={s === 0 ? 'con' : s === 1 ? 'grep' : 'slot trống'} pid={s === 2 ? 0 : 3} mask={s === 2 ? 0 : 32} hotMask hot w={270} />
    </Row>
  ),
})

/* ------------------------------------------------------------------ */
/* 9. user/trace.c                                                     */
/* ------------------------------------------------------------------ */
const ARGV = ['"trace"', '"32"', '"grep"', '"hello"', '"README"', 'NULL']
const SOL_USER = slide({
  id: 'lab0-sol-userprog',
  section: 'lab0',
  phase: 'solution',
  title: 'Nhóm làm (4): chương trình user/trace.c',
  zoom: 1.3,
  labels: ['1. Mảng argv', '2. Đổi "32" thành số', '3. Gọi trace(mask)', '4. exec trượt con trỏ'],
  say: [
    'Shell đưa vào argv: argv[1] là mask, argv[2] trở đi là chương trình thật.',
    'atoi("32") cho số 32. Đó là mask truyền vào trace().',
    'trace(32): từ giờ chính tiến trình này mang mask 32.',
    '&argv[2] là địa chỉ phần tử số 2. Với exec, mảng "bắt đầu" từ grep nên chương trình mới thấy argv[0] = "grep".',
  ],
  notes: [
    'user/trace.c: kiểm tra argc >= 3, mask = atoi(argv[1]), trace(mask), rồi exec(argv[2], &argv[2]).',
    '&argv[2] không sao chép gì cả: nó là con trỏ tới phần tử argv[2], coi đó như đầu mảng mới. Kết quả grep nhận argc = 3.',
    'Nếu exec thất bại thì in "trace: exec failed" và thoát với mã 1.',
  ],
  body: (s) => (
    <Col gap={20}>
      <Struct kind="array" name="argv[ ]">
        <Cells items={ARGV} cw={116} ch={44} size={16} hot={s === 0 ? [1, 2] : s === 1 ? [1] : s === 2 ? [] : [2, 3, 4]} />
      </Struct>
      <Row gap={30}>
        <CodeBox
          title="user/trace.c"
          w={520}
          lines={[
            { t: 'int mask = atoi(argv[1]);', note: '32' },
            { t: 'trace(mask);' },
            { t: 'exec(argv[2], &argv[2]);' },
          ]}
          hot={s === 1 ? [0] : s === 2 ? [1] : s === 3 ? [2] : []}
        />
        {s === 3 && <Chip tone={T.accent}>chương trình mới: argc = 3, argv[0] = grep</Chip>}
      </Row>
    </Col>
  ),
})

/* ------------------------------------------------------------------ */
/* 10. Kiểm thử                                                        */
/* ------------------------------------------------------------------ */
const VERIFY = slide({
  id: 'lab0-verify',
  section: 'lab0',
  phase: 'verify',
  title: 'Kiểm thử Lab 0 trên QEMU',
  zoom: 1.3,
  labels: ['1. Cách test', '2. Mask = 32', '3. Vì sao 1023, 965, 453, 0', '4. Mask = mọi bit', '5. Hai dòng đầu'],
  say: [
    'Lab 0 không có file test riêng. Test = chạy ba lệnh của đề trong shell xv6 và so với mẫu.',
    'trace 32: chỉ có các dòng read. Khớp mẫu của đề.',
    'Số khác mẫu (1023, 966, 70, 0) vì README của repo này dài khác. Cấu trúc 1023 ... 0 thì giống.',
    'trace 2147483647: 31 bit thấp bật hết nên thấy cả exec, open, read, close.',
    'trace in -> 0 vì mask vừa bật. exec in -> 3 vì exec trả argc = 3.',
  ],
  notes: [
    'Ba kịch bản của đề: trace 32 grep hello README; trace 2147483647 grep hello README; grep hello README.',
    'grep đọc README bằng bộ đệm 1024 byte nên mỗi lượt đọc tối đa 1023 byte; các lượt sau phụ thuộc độ dài file.',
    'Đầu ra thật lưu ở src/content/outputs/trace_read.txt và trace_all.txt.',
  ],
  body: (s) =>
    s === 0 ? (
      <Col gap={14}>
        <Term
          w={640}
          lines={[
            { t: 'make qemu', k: 'cmd' },
            { t: 'trace 32 grep hello README', k: 'cmd' },
            { t: 'trace 2147483647 grep hello README', k: 'cmd' },
            { t: 'grep hello README', k: 'cmd' },
          ]}
        />
      </Col>
    ) : s <= 2 ? (
      <Term
        w={560}
        lines={[
          { t: 'trace 32 grep hello README', k: 'cmd' },
          { t: 'syscall read -> 1023', k: s === 2 ? 'hot' : 'out' },
          { t: 'syscall read -> 965', k: s === 2 ? 'hot' : 'out' },
          { t: 'syscall read -> 453', k: s === 2 ? 'hot' : 'out' },
          { t: 'syscall read -> 0', k: s === 2 ? 'hot' : 'out' },
        ]}
      />
    ) : (
      <Term
        w={560}
        lines={[
          { t: 'trace 2147483647 grep hello README', k: 'cmd' },
          { t: 'syscall trace -> 0', k: s === 4 ? 'hot' : 'out' },
          { t: 'syscall exec -> 3', k: s === 4 ? 'hot' : 'out' },
          { t: 'syscall open -> 3', k: 'out' },
          { t: 'syscall read -> 1023', k: 'out' },
          { t: 'syscall read -> 965', k: 'out' },
          { t: 'syscall read -> 453', k: 'out' },
          { t: 'syscall read -> 0', k: 'out' },
          { t: 'syscall close -> 0', k: 'out' },
        ]}
      />
    ),
})

const QA = LAB0_SLIDES.find((s) => s.id === 'lab0-qa')!

export const LAB0_V2 = [TERMS, PROBLEM, HAVE, WIRING, DISPATCH, OVERVIEW, SOL_MASK, SOL_PRINT, SOL_LIFE, SOL_USER, VERIFY, QA]
