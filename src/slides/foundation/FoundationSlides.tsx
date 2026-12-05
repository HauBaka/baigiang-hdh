import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { SlideFrame } from '@/deck/SlideFrame'
import type { SlideDef } from '../types'

const mono = 'font-[family-name:var(--font-mono)]'

function Reveal({ i = 0, children, className = '' }: { i?: number; children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: i * 0.05, duration: 0.3 }}
    >
      {children}
    </motion.div>
  )
}

/* ------------------------------------------------------------------ */
/* Glossary                                                           */
/* ------------------------------------------------------------------ */
const GLOSSARY: { group: string; terms: [string, string][] }[] = [
  {
    group: '1. Bộ nhớ ảo',
    terms: [
      ['VA', 'địa chỉ ảo: địa chỉ chương trình nhìn thấy'],
      ['PA', 'địa chỉ vật lý: vị trí thật trong RAM'],
      ['MMU', 'phần cứng dịch VA sang PA qua bảng trang'],
      ['PTE', 'mục bảng trang 64 bit: PPN ở bit 10-53, cờ ở bit 0-9'],
      ['PPN', 'số khung trang vật lý; PA = PPN << 12'],
      ['TLB', 'bộ nhớ đệm bản dịch; sửa PTE xong phải sfence.vma'],
      ['satp', 'thanh ghi trỏ tới bảng trang gốc đang dùng'],
      ['PGSIZE', '4096 byte, kích thước một trang'],
      ['MAXVA', '1 << 38: xv6 chỉ dùng nửa thấp của không gian Sv39'],
      ['RSW', 'bit 8-9 của PTE, dành cho phần mềm, phần cứng bỏ qua'],
    ],
  },
  {
    group: '2. Cờ trong PTE',
    terms: [
      ['PTE_V (bit 0)', 'hợp lệ: PTE có nghĩa'],
      ['PTE_R / W / X (bit 1-3)', 'cho đọc / ghi / chạy lệnh; cả ba bằng 0 thì là PTE nhánh'],
      ['PTE_U (bit 4)', 'cho phép U-mode truy cập'],
      ['PTE_G (bit 5)', 'ánh xạ toàn cục, dùng chung mọi bảng trang'],
      ['PTE_A (bit 6)', 'phần cứng tự bật khi trang được đọc, ghi hoặc chạy'],
      ['PTE_D (bit 7)', 'phần cứng tự bật khi trang bị ghi (xv6 không dùng)'],
    ],
  },
  {
    group: '3. Tiến trình và tập tin',
    terms: [
      ['Chương trình / tiến trình', 'tệp ELF trên đĩa là chương trình; có struct proc và bảng trang riêng mới là tiến trình'],
      ['PCB', 'khối điều khiển tiến trình; trong xv6 là struct proc'],
      ['ELF', 'định dạng tệp chạy; kexec() nạp các đoạn của nó vào RAM'],
      ['trapframe', 'nơi lưu 31 thanh ghi của user khi vào nhân'],
      ['context', 'nơi lưu 14 thanh ghi (ra, sp, s0-s11) khi swtch()'],
      ['fd', 'chỉ số trong p->ofile[], trỏ tới một struct file'],
      ['system call', 'lời gọi qua lệnh ecall; khác hàm thư viện chạy hoàn toàn trong U-mode'],
      ['hart', 'một lõi RISC-V; QEMU chạy -smp 3 nên có 3 hart'],
    ],
  },
  {
    group: '4. Hằng số của xv6',
    terms: [
      ['NPROC = 64', 'số struct proc tối đa trong hệ thống'],
      ['NOFILE = 16', 'số tệp mở tối đa của mỗi tiến trình'],
      ['NFILE = 100', 'số struct file tối đa toàn hệ thống (ftable)'],
      ['NINODE = 50', 'số inode đang hoạt động tối đa'],
      ['NCPU = 8, CPUS = 3', 'giới hạn trong param.h; số lõi QEMU dùng trong Makefile'],
      ['KERNBASE', '0x80000000: RAM bắt đầu; dưới đó là vùng thiết bị MMIO'],
      ['PHYSTOP', 'KERNBASE + 128 MB = 0x88000000'],
      ['TRAMPOLINE', 'MAXVA - PGSIZE: trang mã vào/ra nhân'],
      ['TRAPFRAME', 'TRAMPOLINE - PGSIZE: trang chứa trapframe'],
    ],
  },
]
const GLOSSARY_LABELS = GLOSSARY.map((g) => g.group)

function GlossarySlide({ step }: { step: number }) {
  const g = GLOSSARY[step]
  return (
    <SlideFrame
      section="intro"
      title="Bảng thuật ngữ và hằng số dùng xuyên suốt"
      subtitle="Tra nhanh trước khi vào Lab 0"
      step={step}
      steps={GLOSSARY.length}
      stepLabels={GLOSSARY_LABELS}
    >
      <div key={step} className="grid grid-cols-2 content-start gap-x-8 gap-y-3">
        {g.terms.map(([t, d], i) => (
          <Reveal key={t} i={i} className="rounded-[8px] border border-[var(--rule-solid)] bg-[var(--paper-2)] px-5 py-3">
            <div className={`${mono} text-[22px] font-bold text-[var(--accent)]`}>{t}</div>
            <div className="mt-1 text-[19px] leading-snug text-[var(--ink)]">{d}</div>
          </Reveal>
        ))}
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* RISC-V registers and ABI                                           */
/* ------------------------------------------------------------------ */
const ABI_LABELS = ['1. Các nhóm thanh ghi', '2. Ai giữ giá trị?', '3. Quy ước syscall']
const REG_GROUPS = [
  { regs: 'a0 - a7', role: 'đối số hàm và giá trị trả về', tone: 'var(--accent)' },
  { regs: 't0 - t6', role: 'biến tạm', tone: 'var(--accent)' },
  { regs: 'ra', role: 'địa chỉ quay về sau ret', tone: 'var(--sage)' },
  { regs: 'sp', role: 'con trỏ ngăn xếp', tone: 'var(--sage)' },
  { regs: 's0 - s11', role: 'biến cần sống qua lời gọi hàm', tone: 'var(--sage)' },
  { regs: 'zero', role: 'luôn bằng 0', tone: 'var(--soft)' },
]

function RiscvAbiSlide({ step }: { step: number }) {
  return (
    <SlideFrame
      section="intro"
      title="Thanh ghi RISC-V và quy ước gọi hàm (ABI)"
      subtitle="Nền để đọc usys.S, uservec và swtch.S"
      step={step}
      steps={3}
      stepLabels={ABI_LABELS}
    >
      {step === 0 && (
        <div key="s0" className="grid grid-cols-2 gap-4">
          {REG_GROUPS.map((r, i) => (
            <Reveal key={r.regs} i={i} className="flex items-center gap-5 rounded-[8px] border border-[var(--rule-solid)] bg-[var(--paper-2)] px-6 py-4">
              <span className={`${mono} w-[150px] text-[28px] font-bold`} style={{ color: r.tone }}>
                {r.regs}
              </span>
              <span className="text-[21px] text-[var(--ink)]">{r.role}</span>
            </Reveal>
          ))}
        </div>
      )}
      {step === 1 && (
        <div key="s1" className="grid h-full grid-cols-2 gap-8">
          <Reveal className="rounded-[10px] border border-[var(--accent)] bg-[var(--accent-tint)] p-7">
            <div className={`${mono} text-[26px] font-bold text-[var(--accent)]`}>caller-saved</div>
            <div className={`${mono} mt-1 text-[20px] text-[var(--muted)]`}>a0-a7, t0-t6</div>
            <p className="mt-5 text-[22px] leading-snug">Hàm được gọi có quyền ghi đè. Bên gọi muốn giữ giá trị thì phải tự cất trước khi gọi.</p>
          </Reveal>
          <Reveal i={2} className="rounded-[10px] border border-[var(--sage)] bg-[var(--paper-2)] p-7">
            <div className={`${mono} text-[26px] font-bold text-[var(--sage)]`}>callee-saved</div>
            <div className={`${mono} mt-1 text-[20px] text-[var(--muted)]`}>ra, sp, s0-s11</div>
            <p className="mt-5 text-[22px] leading-snug">Hàm được gọi phải trả nguyên vẹn. Vì vậy swtch() chỉ cần lưu 14 thanh ghi này (ra, sp, s0-s11), không cần lưu cả 31.</p>
          </Reveal>
        </div>
      )}
      {step === 2 && (
        <div key="s2" className="grid h-full grid-cols-2 gap-8">
          <Reveal className="rounded-[10px] border border-[var(--rule-solid)] bg-[var(--paper-3)] p-6">
            <div className={`${mono} text-[15px] uppercase tracking-[0.14em] text-[var(--soft)]`}>user/usys.S (do usys.pl sinh)</div>
            <pre className={`${mono} mt-3 text-[26px] leading-[1.5]`}>{`trace:
  li a7, SYS_trace   # a7 = 23
  ecall              # vào nhân
  ret                # a0 = kết quả`}</pre>
          </Reveal>
          <Reveal i={2} className="rounded-[10px] border border-[var(--rule-solid)] bg-[var(--paper-2)] p-6 text-[22px] leading-snug">
            <div className="font-semibold text-[var(--accent)]">Quy ước</div>
            <ul className="mt-3 space-y-2">
              <li><span className={mono}>a7</span>: số hiệu syscall</li>
              <li><span className={mono}>a0 - a5</span>: đối số</li>
              <li><span className={mono}>a0</span> khi quay về: giá trị trả về</li>
              <li>Nhân đọc đối số từ <span className={mono}>p-&gt;trapframe</span>, không phải từ thanh ghi hiện tại</li>
            </ul>
          </Reveal>
        </div>
      )}
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Bits, mask and hex                                                 */
/* ------------------------------------------------------------------ */
const BITS_LABELS = ['1. Bật bit n', '2. Kiểm tra bit', '3. Hex và nhị phân', '4. Mặt nạ trên PTE']

function BitRow({ bits, hi = [], label }: { bits: string; hi?: number[]; label: string }) {
  return (
    <div className="flex items-center gap-4">
      <span className={`${mono} w-[210px] text-[20px] text-[var(--muted)]`}>{label}</span>
      <div className="flex gap-2">
        {bits.split('').map((b, i) => {
          const idx = bits.length - 1 - i
          const on = hi.includes(idx)
          return (
            <div key={i} className="flex flex-col items-center gap-1">
              <motion.div
                animate={{ scale: on ? 1.12 : 1 }}
                className={`${mono} flex h-[56px] w-[48px] items-center justify-center rounded-[6px] border text-[28px] font-bold`}
                style={{
                  borderColor: on ? 'var(--accent)' : 'var(--rule-solid)',
                  background: on ? 'var(--accent-tint)' : 'var(--paper-2)',
                  color: b === '1' ? 'var(--ink)' : 'var(--soft)',
                }}
              >
                {b}
              </motion.div>
              <span className={`${mono} text-[13px] text-[var(--soft)]`}>{idx}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function BitsSlide({ step }: { step: number }) {
  return (
    <SlideFrame
      section="intro"
      title="Bitmask và hệ hex trong một trang"
      subtitle="Nền cho tracemask, PTE và pgaccess"
      step={step}
      steps={4}
      stepLabels={BITS_LABELS}
    >
      <div key={step} className="flex flex-col gap-6">
        {step === 0 && (
          <>
            <BitRow label="1" bits="00000001" />
            <BitRow label="1 << 5" bits="00100000" hi={[5]} />
            <Reveal i={2} className="text-[24px] leading-snug">
              <span className={mono}>1 &lt;&lt; n</span> chỉ bật bit n. <span className={mono}>1 &lt;&lt; 5 = 32</span>, mà SYS_read = 5, nên <span className={mono}>trace 32</span> là theo dõi syscall read.
            </Reveal>
          </>
        )}
        {step === 1 && (
          <>
            <BitRow label="tracemask = 34" bits="00100010" hi={[5, 1]} />
            <BitRow label="1 << 5 (read)" bits="00100000" hi={[5]} />
            <BitRow label="AND" bits="00100000" hi={[5]} />
            <BitRow label="1 << 2 (wait)" bits="00000100" hi={[2]} />
            <BitRow label="AND" bits="00000000" />
            <Reveal i={2} className="text-[24px] leading-snug">
              <span className={mono}>(1U &lt;&lt; num) &amp; tracemask</span> khác 0 thì in dòng trace. Với num = 5 thì in, với num = 2 thì bỏ qua.
            </Reveal>
          </>
        )}
        {step === 2 && (
          <>
            <BitRow label="0xA5" bits="10100101" />
            <div className={`${mono} ml-[226px] flex gap-[188px] text-[22px] text-[var(--accent)]`}>
              <span>A = 1010</span>
              <span>5 = 0101</span>
            </div>
            <Reveal i={2} className="text-[24px] leading-snug">
              Mỗi chữ số hex là đúng 4 bit. <span className={mono}>2147483647 = 0x7fffffff</span>: 31 bit thấp đều bằng 1, nên <span className={mono}>trace 2147483647</span> bật mọi syscall.
            </Reveal>
          </>
        )}
        {step === 3 && (
          <>
            <div className={`${mono} space-y-3 text-[26px] leading-snug`}>
              <div><span className="text-[var(--accent)]">pte &amp; ~PTE_A</span> : xóa bit 6, giữ nguyên bit còn lại</div>
              <div><span className="text-[var(--accent)]">pte &amp; PTE_A</span> : khác 0 nếu bit 6 đang bật</div>
              <div><span className="text-[var(--accent)]">(pte &gt;&gt; 10) &lt;&lt; 12</span> : bỏ 10 bit cờ, thêm 12 bit offset = 0</div>
            </div>
            <Reveal i={2} className={`${mono} rounded-[8px] border border-[var(--rule-solid)] bg-[var(--paper-3)] p-5 text-[24px]`}>
              0x21fc2801 &gt;&gt; 10 = 0x87f0a, rồi &lt;&lt; 12 = 0x87f0a000
            </Reveal>
          </>
        )}
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Low-level C idioms in the kernel                                   */
/* ------------------------------------------------------------------ */
const C_LABELS = ['1. [SYS_x] = hàm', '2. Ép kiểu con trỏ', '3. .text .data .bss', '4. Padding và volatile']
const C_CARDS = [
  {
    code: `static uint64 (*syscalls[])(void) = {\n  [SYS_read]  sys_read,\n  [SYS_trace] sys_trace,\n};`,
    text: 'Khởi tạo theo chỉ số: phần tử số SYS_trace là sys_trace. Ô không gán là NULL, nên syscall() kiểm tra syscalls[num] trước khi gọi. Mọi hàm sys_* phải cùng kiểu (void) nên đối số đọc bằng argint().',
  },
  {
    code: `uint64 a = (uint64)f;   // hàm hoặc con trỏ\nchar *p  = (char *)a;   // và ngược lại`,
    text: 'Địa chỉ chỉ là số 64 bit. Nhân ép con trỏ sang uint64 để cộng trừ địa chỉ, nhét vào PTE, hoặc đặt ra = (uint64)forkret.',
  },
  {
    code: `int  a = 5;            // .data\nint  b;                // .bss (zero)\nvoid f() { int c; }    // .text; c trên stack`,
    text: '.text là mã, .data là biến toàn cục có giá trị đầu, .bss là biến toàn cục bằng 0. static struct sysinfo sysinfo_buf nằm trong .bss của nhân vì 34.952 B không vừa stack 4 KB.',
  },
  {
    code: `struct { int a; uint64 b; };   // 16 B\nvolatile char c = buf[PGSIZE];`,
    text: 'Căn lề: uint64 phải nằm ở địa chỉ chia hết cho 8 nên có 4 B đệm sau int a. volatile cấm trình biên dịch xóa lệnh đọc, nhờ đó CPU thật sự chạm trang và PTE_A được bật.',
  },
]

function CKernelSlide({ step }: { step: number }) {
  const c = C_CARDS[step]
  return (
    <SlideFrame
      section="intro"
      title="Bốn kỹ thuật C của nhân xuất hiện trong slide"
      subtitle="Đọc code xv6 không còn vướng cú pháp"
      step={step}
      steps={4}
      stepLabels={C_LABELS}
    >
      <div key={step} className="grid h-full grid-cols-2 gap-8">
        <Reveal className="rounded-[10px] border border-[var(--rule-solid)] bg-[var(--paper-3)] p-6">
          <pre className={`${mono} whitespace-pre-wrap text-[24px] leading-[1.55]`}>{c.code}</pre>
        </Reveal>
        <Reveal i={2} className="self-center text-[24px] leading-snug">
          {c.text}
        </Reveal>
      </div>
    </SlideFrame>
  )
}

export const PRIMER_SLIDES: SlideDef[] = [
  {
    id: 'primer-glossary',
    section: 'intro',
    title: 'Bảng thuật ngữ và hằng số dùng xuyên suốt',
    steps: GLOSSARY.length,
    stepLabels: GLOSSARY_LABELS,
    notes: [
      'Bốn nhóm: bộ nhớ ảo, cờ PTE, tiến trình và tập tin, hằng số xv6. Gặp ký hiệu lạ ở slide nào thì quay lại đây.',
      'Chương trình là tệp ELF nằm trên đĩa. Tiến trình là chương trình đã được nạp, có struct proc và bảng trang riêng.',
      'PTE_D (bit 7) do phần cứng bật khi ghi; xv6 không định nghĩa và không dùng. Bài pgaccess chỉ dùng PTE_A.',
    ],
    Component: GlossarySlide,
  },
  {
    id: 'primer-riscv-abi',
    section: 'intro',
    title: 'Thanh ghi RISC-V và quy ước gọi hàm (ABI)',
    steps: 3,
    stepLabels: ABI_LABELS,
    notes: [
      'a0-a7 là đối số và giá trị trả về, ra giữ địa chỉ quay về, sp là ngăn xếp, s0-s11 là thanh ghi phải được hàm con giữ nguyên.',
      'Chính quy ước callee-saved giải thích vì sao swtch.S chỉ lưu 14 thanh ghi: swtch() là một lời gọi hàm C bình thường, nên trình biên dịch đã tự lo các thanh ghi caller-saved.',
      'Stub trong usys.S chỉ gồm li a7, ecall, ret. Nhân lấy đối số từ p->trapframe vì lúc đó thanh ghi thật đã bị nhân dùng.',
    ],
    Component: RiscvAbiSlide,
  },
  {
    id: 'primer-bits',
    section: 'intro',
    title: 'Bitmask và hệ hex trong một trang',
    steps: 4,
    stepLabels: BITS_LABELS,
    notes: [
      '1 << n tạo số chỉ có bit n bằng 1. Đây là cách trace gom nhiều syscall vào một số nguyên.',
      'Kiểm tra bit bằng AND: (1U << num) & tracemask. Xóa bit bằng AND với phần bù: pte & ~PTE_A.',
      'Mỗi chữ số hex là 4 bit nên đổi hex sang nhị phân chỉ là viết lại từng chữ số.',
      'PA = (pte >> 10) << 12: PTE lưu PPN từ bit 10, còn PA cần 12 bit offset bằng 0 ở cuối vì khung trang căn lề 4 KB.',
    ],
    Component: BitsSlide,
  },
  {
    id: 'primer-c-kernel',
    section: 'intro',
    title: 'Bốn kỹ thuật C của nhân xuất hiện trong slide',
    steps: 4,
    stepLabels: C_LABELS,
    notes: [
      'Khởi tạo mảng theo chỉ số cho phép bảng syscalls[] thưa mà vẫn tra O(1).',
      'Ép kiểu con trỏ sang uint64 là cách nhân coi địa chỉ như số.',
      'Biến lớn không đặt trên stack nhân (chỉ 4 KB). Lab 1 dùng static sysinfo_buf nên nằm trong .bss.',
      'volatile trong test pgaccess đảm bảo lệnh load thật sự chạy, nếu không PTE_A không bao giờ bật.',
    ],
    Component: CKernelSlide,
  },
]

/* ------------------------------------------------------------------ */
/* Bridge: trapframe vs context                                       */
/* ------------------------------------------------------------------ */
const CTX_LABELS = ['1. ecall: lưu trapframe', '2. swtch: thread A ra scheduler', '3. swtch: scheduler vào thread B', '4. sret: nạp trapframe B']
const CTX_NODES = [
  { t: 'User A', s: 'U-mode' },
  { t: 'Nhân A', s: 'kernel stack của A' },
  { t: 'scheduler', s: 'stack riêng của CPU' },
  { t: 'Nhân B', s: 'kernel stack của B' },
  { t: 'User B', s: 'U-mode' },
]
const CTX_EDGES = [
  { top: 'uservec', bot: '31 thanh ghi -> p->trapframe (A)' },
  { top: 'swtch', bot: '14 thanh ghi -> p->context (A)' },
  { top: 'swtch', bot: 'nạp p->context (B), chạy tiếp' },
  { top: 'userret + sret', bot: 'nạp p->trapframe (B), về U-mode' },
]

function ContextBridgeSlide({ step }: { step: number }) {
  return (
    <SlideFrame
      section="lab1"
      phase="xv6"
      title="Nối hai lần lưu thanh ghi: trapframe và context"
      subtitle="31 thanh ghi ở Lab 0 và 14 thanh ghi ở Lab 1 không mâu thuẫn"
      step={step}
      steps={4}
      stepLabels={CTX_LABELS}
    >
      <div className="flex h-full flex-col justify-center gap-10">
        <div className="flex items-center">
          {CTX_NODES.map((n, i) => {
            const on = i === step || i === step + 1
            return (
              <div key={n.t} className="flex flex-1 items-center">
                <motion.div
                  animate={{ opacity: on ? 1 : 0.4, scale: on ? 1.04 : 1 }}
                  className="w-full rounded-[10px] border bg-[var(--paper-2)] px-4 py-5 text-center"
                  style={{ borderColor: on ? 'var(--accent)' : 'var(--rule-solid)' }}
                >
                  <div className="text-[26px] font-semibold">{n.t}</div>
                  <div className={`${mono} mt-1 text-[15px] text-[var(--muted)]`}>{n.s}</div>
                </motion.div>
                {i < CTX_EDGES.length && (
                  <div className="relative mx-1 h-[4px] w-[70px] shrink-0 rounded bg-[var(--rule-solid)]">
                    {i === step && (
                      <motion.div
                        className="absolute -top-[5px] h-[14px] w-[14px] rounded-full bg-[var(--accent)]"
                        initial={{ left: 0 }}
                        animate={{ left: 56 }}
                        transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                      />
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
        <Reveal key={step} className="mx-auto max-w-[1200px] rounded-[10px] border border-[var(--accent)] bg-[var(--accent-tint)] px-8 py-6 text-center">
          <div className={`${mono} text-[30px] font-bold text-[var(--accent)]`}>{CTX_EDGES[step].top}</div>
          <div className="mt-2 text-[26px]">{CTX_EDGES[step].bot}</div>
        </Reveal>
      </div>
    </SlideFrame>
  )
}

export const LAB1_CONTEXT_BRIDGE: SlideDef = {
  id: 'lab1-bridge-context',
  section: 'lab1',
  phase: 'xv6',
  title: 'Nối hai lần lưu thanh ghi: trapframe và context',
  steps: 4,
  stepLabels: CTX_LABELS,
  notes: [
    'Hai cơ chế chồng lên nhau, không thay thế nhau. ecall đưa tiến trình từ user vào nhân và phải cất đủ 31 thanh ghi của user vào p->trapframe.',
    'Trong nhân, hàm sched() gọi swtch(). Đây là lời gọi hàm C nên chỉ cần giữ ra, sp, s0-s11 (14 thanh ghi) trong p->context; phần còn lại là việc của trình biên dịch.',
    'Tiến trình mới chưa từng gọi swtch: allocproc() đặt sẵn context.ra = forkret để swtch() nhảy vào đó, và forkret nhả p->lock mà scheduler đang giữ.',
    'Khi scheduler chọn tiến trình B, B chạy tiếp trong nhân rồi đi qua userret nạp 31 thanh ghi từ trapframe B, đổi satp và sret.',
  ],
  Component: ContextBridgeSlide,
}

/* ------------------------------------------------------------------ */
/* Bridge: lifeline of one command across three labs                  */
/* ------------------------------------------------------------------ */
const LIFE_ROWS: { lab: string; head: string; body: string }[] = [
  { lab: 'Lab 1', head: 'sh gọi fork()', body: 'kfork() dùng uvmcopy chép bảng trang Sv39 của cha, con chép tracemask, trapframe->a0 = 0 để fork() trả 0 ở con.' },
  { lab: 'Lab 1', head: 'scheduler chọn con', body: 'Vòng scheduler() thấy con RUNNABLE, tăng p->nsched, swtch() vào context của con, forkret nhả p->lock rồi về user.' },
  { lab: 'Lab 0', head: 'trace 32 grep hello README', body: 'trace gọi trace(32) đặt p->tracemask, rồi exec(argv[2], &argv[2]) thay chương trình bằng grep.' },
  { lab: 'Lab 2', head: 'kexec dựng bảng trang mới', body: 'Cây ba tầng gồm text, data, trang canh, stack, TRAPFRAME, TRAMPOLINE. printvm in đúng cây này.' },
  { lab: 'Lab 1', head: 'grep open("README")', body: 'Tạo struct file trong ftable với ref = 1, gắn vào fd nhỏ nhất còn trống trong p->ofile.' },
  { lab: 'Lab 0', head: 'grep read(fd, buf, 1023)', body: 'ecall, uservec lưu trapframe, usertrap gọi syscall(). (1U << 5) & tracemask khác 0 nên in "syscall read -> 1023".' },
  { lab: 'Lab 2', head: 'chạm trang buf', body: 'copyout() tự duyệt cây bằng phần mềm. Khi user đọc buf, MMU duyệt cây và tự bật PTE_A.' },
  { lab: 'Lab 0', head: 'quay về user', body: 'prepare_return, userret nạp lại thanh ghi và satp, sret nhảy về sepc trong U-mode.' },
]
const LIFE_LABELS = LIFE_ROWS.map((r, i) => `${i + 1}. ${r.head}`)

function LifelineSlide({ step }: { step: number }) {
  return (
    <SlideFrame
      section="outro"
      title="Một lệnh đi qua cả ba lab"
      subtitle="trace 32 grep hello README, từ shell đến cờ PTE_A"
      step={step}
      steps={LIFE_ROWS.length}
      stepLabels={LIFE_LABELS}
    >
      <div className="flex h-full flex-col justify-center gap-2">
        {LIFE_ROWS.map((r, i) => {
          const active = i === step
          return (
            <motion.div
              key={r.head}
              animate={{ opacity: i <= step ? 1 : 0.28, x: active ? 12 : 0 }}
              className="flex items-center gap-5 rounded-[8px] border px-5 py-2.5"
              style={{
                borderColor: active ? 'var(--accent)' : 'var(--rule-solid)',
                background: active ? 'var(--accent-tint)' : 'var(--paper-2)',
              }}
            >
              <span className={`${mono} w-[70px] shrink-0 text-[16px] font-bold uppercase text-[var(--accent)]`}>{r.lab}</span>
              <span className="w-[380px] shrink-0 text-[22px] font-semibold">{r.head}</span>
              {active && <span className="text-[20px] leading-snug text-[var(--ink)]">{r.body}</span>}
            </motion.div>
          )
        })}
      </div>
    </SlideFrame>
  )
}

export const OUTRO_LIFELINE: SlideDef = {
  id: 'outro-lifeline',
  section: 'outro',
  title: 'Một lệnh đi qua cả ba lab',
  steps: LIFE_ROWS.length,
  stepLabels: LIFE_LABELS,
  notes: LIFE_ROWS.map((r) => `[${r.lab}] ${r.head}: ${r.body}`),
  Component: LifelineSlide,
}
