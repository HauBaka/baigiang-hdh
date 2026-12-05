import { AnimatePresence, motion } from 'motion/react'
import { CodePanel } from '@/code/CodePanel'
import { SlideFrame } from '@/deck/SlideFrame'
import { ArrowLabel } from '@/diagram/ArrowLabel'
import { Elbow, type Pt } from '@/diagram/Elbow'
import { Node } from '@/diagram/Node'
import { Packet } from '@/diagram/Packet'
import { DiagramDefs, FONT, T } from '@/diagram/tokens'
import type { SlideDef } from '../types'

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */
interface Seg {
  label: string
  sub?: string
  w: number
  tone: 'off' | 'dim' | 'accent' | 'link' | 'sage' | 'red' | 'yellow'
}

function segColors(tone: Seg['tone']) {
  switch (tone) {
    case 'accent':
      return { fill: T.accentTint, stroke: T.accent, text: T.ink }
    case 'link':
      return { fill: T.linkTint, stroke: T.link, text: T.ink }
    case 'sage':
      return { fill: T.sageTint, stroke: T.sage, text: T.ink }
    case 'red':
      return { fill: T.redTint, stroke: T.red, text: T.ink }
    case 'yellow':
      return { fill: 'rgba(233, 196, 106, 0.14)', stroke: T.yellow, text: T.ink }
    case 'dim':
      return { fill: T.paper3, stroke: T.rule, text: T.soft }
    default:
      return { fill: T.paper2, stroke: T.ruleSolid, text: T.muted }
  }
}

function BitBar({ x, y, h = 64, segs }: { x: number; y: number; h?: number; segs: Seg[] }) {
  let cx = x
  return (
    <g>
      {segs.map((s, i) => {
        const c = segColors(s.tone)
        const sx = cx
        cx += s.w
        return (
          <g key={`${s.label}-${i}`}>
            <motion.rect
              x={sx}
              y={y}
              width={s.w - 4}
              height={h}
              rx={5}
              initial={false}
              animate={{ fill: c.fill, stroke: c.stroke }}
              transition={{ duration: 0.25 }}
              strokeWidth={1.4}
            />
            <text
              x={sx + (s.w - 4) / 2}
              y={y + h / 2 - (s.sub ? 4 : -6)}
              fill={c.text}
              fontSize={16}
              fontWeight={600}
              fontFamily={FONT.mono}
              textAnchor="middle"
            >
              {s.label}
            </text>
            {s.sub && (
              <text
                x={sx + (s.w - 4) / 2}
                y={y + h / 2 + 18}
                fill={T.soft}
                fontSize={12.5}
                fontFamily={FONT.mono}
                textAnchor="middle"
              >
                {s.sub}
              </text>
            )}
          </g>
        )
      })}
    </g>
  )
}

function Card({
  x,
  y,
  w,
  h,
  title,
  lines,
  tone = 'accent',
}: {
  x: number
  y: number
  w: number
  h: number
  title: string
  lines: string[]
  tone?: Seg['tone']
}) {
  const c = segColors(tone)
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={8} fill={c.fill} stroke={c.stroke} strokeWidth={1.6} />
      <text x={x + 22} y={y + 34} fill={c.stroke} fontSize={13} fontWeight={700} fontFamily={FONT.mono} letterSpacing="0.08em">
        {title}
      </text>
      {lines.map((ln, i) => (
        <text key={ln} x={x + 22} y={y + 68 + i * 30} fill={T.ink} fontSize={18} fontFamily={FONT.sans}>
          {ln}
        </text>
      ))}
    </g>
  )
}

function StepSwap({ step, children }: { step: number; children: React.ReactNode }) {
  return (
    <AnimatePresence mode="wait">
      <motion.g
        key={step}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.25 }}
      >
        {children}
      </motion.g>
    </AnimatePresence>
  )
}

/* ------------------------------------------------------------------ */
/* NEW 1 [CÁCH XV6 GIẢI]: Why a 3-level tree, 9+9+9+12, MAXVA, PPN shift */
/* ------------------------------------------------------------------ */
const WHY_STEPS = ['1. Bảng phẳng quá đắt', '2. Vì sao 9 + 9 + 9 + 12', '3. MAXVA chỉ 38 bit', '4. Vì sao dịch 10 rồi 12']

function Lab2WhySv39Slide({ step }: { step: number }) {
  const vaSegs: Seg[] = [
    { label: '63..39', sub: 'bản sao bit 38', w: 150, tone: step === 2 ? 'red' : 'dim' },
    { label: '38', sub: 'xv6 bỏ', w: 70, tone: step === 2 ? 'red' : 'dim' },
    { label: 'L2', sub: '9 bit', w: 170, tone: step === 1 ? 'accent' : step === 2 ? 'yellow' : 'off' },
    { label: 'L1', sub: '9 bit', w: 170, tone: step === 1 ? 'accent' : 'off' },
    { label: 'L0', sub: '9 bit', w: 170, tone: step === 1 ? 'accent' : 'off' },
    { label: 'offset', sub: '12 bit', w: 210, tone: step === 1 ? 'link' : 'off' },
  ]
  const pteSegs: Seg[] = [
    { label: '63..54', sub: 'dự trữ', w: 150, tone: 'dim' },
    { label: 'PPN', sub: '44 bit (53..10)', w: 470, tone: step === 3 ? 'accent' : 'off' },
    { label: 'cờ', sub: '10 bit (9..0)', w: 320, tone: step === 3 ? 'sage' : 'off' },
  ]

  return (
    <SlideFrame
      section="lab2"
      phase="xv6"
      title="Vì sao Sv39 là cây 3 tầng và các con số 9, 12, 38 từ đâu ra"
      subtitle="kernel/riscv.h"
      step={step}
      steps={4}
      stepLabels={WHY_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="kernel/riscv.h"
            start="// shift a physical address"
            end="#define MAXVA"
            compact
            highlight={
              [
                [],
                ['#define PXMASK', '#define PXSHIFT(level)', '#define PX(level, va)'],
                ['#define MAXVA', 'Sv39, to avoid having to sign-extend'],
                ['#define PA2PTE(pa)', '#define PTE2PA(pte)', '#define PTE_FLAGS(pte)'],
              ][step]
            }
            annotations={{
              '#define PXMASK': '9 bit = 0..511',
              '#define MAXVA': '1L << 38',
              '#define PTE2PA(pte)': 'bỏ 10 bit cờ',
            }}
          />
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full">
            <DiagramDefs prefix="why" />
            <text x={30} y={40} fill={T.soft} fontSize={13} fontFamily={FONT.mono} letterSpacing="0.12em">
              {step === 3 ? 'MỘT PTE 64 BIT' : 'ĐỊA CHỈ ẢO 64 BIT TRONG THANH GHI'}
            </text>
            {step === 3 ? <BitBar x={30} y={60} segs={pteSegs} /> : <BitBar x={30} y={60} segs={vaSegs} />}

            <StepSwap step={step}>
              {step === 0 && (
                <g>
                  <Card
                    x={30}
                    y={180}
                    w={450}
                    h={300}
                    tone="red"
                    title="BẢNG PHẲNG 1 TẦNG"
                    lines={['Phủ 2^39 byte bằng trang 4 KB', 'cần 2^27 mục PTE', '2^27 x 8 B = 1 GB', 'cho MỖI tiến trình,', 'kể cả lệnh echo nhỏ.']}
                  />
                  <Card
                    x={520}
                    y={180}
                    w={450}
                    h={300}
                    tone="sage"
                    title="CÂY 3 TẦNG THƯA"
                    lines={['Chỉ cấp nút cho vùng đang dùng', 'echo hi: 1 gốc + 2 L1 + 2 L0', '= 5 trang bảng = 20 KB', 'Vùng trống chỉ là PTE_V = 0', 'ở tầng trên, không tốn trang.']}
                  />
                  <text x={500} y={540} fill={T.muted} fontSize={18} fontFamily={FONT.sans} textAnchor="middle">
                    Đổi lại, mỗi lần dịch địa chỉ phải đọc 3 PTE, nên cần TLB làm bộ đệm.
                  </text>
                </g>
              )}
              {step === 1 && (
                <g>
                  <Card x={30} y={180} w={450} h={230} tone="link" title="12 BIT OFFSET" lines={['1 trang = 4096 B = 2^12', 'nên 12 bit thấp chọn byte', 'bên trong trang.']} />
                  <Card x={520} y={180} w={450} h={230} tone="accent" title="9 BIT MỖI TẦNG" lines={['1 trang bảng = 4096 B', 'mỗi PTE = 8 B', '4096 / 8 = 512 = 2^9 mục']} />
                  <text x={500} y={470} fill={T.ink} fontSize={26} fontFamily={FONT.mono} textAnchor="middle">
                    9 + 9 + 9 + 12 = 39 bit
                  </text>
                  <text x={500} y={510} fill={T.muted} fontSize={17} fontFamily={FONT.sans} textAnchor="middle">
                    Mỗi trang bảng vừa khít đúng một khung RAM 4 KB.
                  </text>
                </g>
              )}
              {step === 2 && (
                <g>
                  <Card
                    x={30}
                    y={180}
                    w={940}
                    h={240}
                    tone="yellow"
                    title="SV39 CÓ 39 BIT, NHƯNG MAXVA = 1L << 38"
                    lines={[
                      'Phần cứng đòi bit 63..39 phải bằng đúng bit 38 (mở rộng dấu).',
                      'xv6 không muốn xử lý địa chỉ "âm", nên chỉ dùng nửa dưới: bit 38 luôn = 0.',
                      'Hệ quả: chỉ số L2 chỉ chạy 0..255 thay vì 0..511.',
                    ]}
                  />
                  <text x={500} y={480} fill={T.ink} fontSize={22} fontFamily={FONT.mono} textAnchor="middle">
                    TRAPFRAME 0x3fffffe000 -&gt; L2 = 255 (mục cao nhất dùng được)
                  </text>
                  <text x={500} y={520} fill={T.muted} fontSize={17} fontFamily={FONT.sans} textAnchor="middle">
                    Đó là lý do printpgtbl in "..255" chứ không phải "..511" ở tầng gốc.
                  </text>
                </g>
              )}
              {step === 3 && (
                <g>
                  <Card
                    x={30}
                    y={180}
                    w={940}
                    h={250}
                    tone="accent"
                    title="PA = (pte >> 10) << 12"
                    lines={[
                      'Khung trang luôn căn lề 4 KB nên 12 bit thấp của PA luôn bằng 0.',
                      'Phần cứng không lưu 12 số 0 đó: PPN = PA >> 12, đặt từ bit 10.',
                      '10 bit thấp nhường cho cờ V R W X U G A D và 2 bit RSW.',
                      '>> 10 bỏ cờ, << 12 trả lại 12 số 0 của offset.',
                    ]}
                  />
                  <text x={500} y={490} fill={T.ink} fontSize={22} fontFamily={FONT.mono} textAnchor="middle">
                    0x21fc841b &gt;&gt; 10 &lt;&lt; 12 = 0x87f21000
                  </text>
                </g>
              )}
            </StepSwap>
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* NEW 2 [CÁCH XV6 GIẢI]: QEMU physical RAM map & kernel direct map     */
/* ------------------------------------------------------------------ */
const KMAP_STEPS = ['1. Vùng thiết bị MMIO', '2. 128 MB RAM vật lý', '3. Ánh xạ VA == PA', '4. Vì sao ép PTE2PA được']

function Lab2PhysKmapSlide({ step }: { step: number }) {
  const rows = [
    { pa: '0x0c000000', name: 'PLIC', sub: 'bộ điều khiển ngắt', y: 90, h: 60, group: 0 },
    { pa: '0x10000000', name: 'UART0', sub: 'console', y: 160, h: 50, group: 0 },
    { pa: '0x10001000', name: 'VIRTIO0', sub: 'ổ đĩa fs.img', y: 220, h: 50, group: 0 },
    { pa: '0x80000000', name: 'kernel text', sub: 'KERNBASE, R-X', y: 310, h: 70, group: 1 },
    { pa: 'etext', name: 'kernel data + RAM trống', sub: 'R W, ~32,503 trang', y: 390, h: 150, group: 1 },
    { pa: '0x88000000', name: 'PHYSTOP', sub: 'hết 128 MB', y: 550, h: 36, group: 1 },
  ]
  const lit = (g: number) => (step === 0 ? g === 0 : step === 1 ? g === 1 : true)

  return (
    <SlideFrame
      section="lab2"
      phase="xv6"
      title="Bản đồ RAM vật lý QEMU và ánh xạ trực tiếp VA == PA của nhân"
      subtitle="kernel/vm.c :: kvmmake()"
      step={step}
      steps={4}
      stepLabels={KMAP_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="kernel/vm.c"
            start="// uart registers"
            end="kvmmap(kpgtbl, TRAMPOLINE"
            compact
            highlight={
              [
                ['kvmmap(kpgtbl, UART0', 'kvmmap(kpgtbl, VIRTIO0', 'kvmmap(kpgtbl, PLIC'],
                ['kvmmap(kpgtbl, KERNBASE', 'kvmmap(kpgtbl, (uint64)etext, (uint64)etext'],
                ['kvmmap(kpgtbl, UART0', 'kvmmap(kpgtbl, KERNBASE', 'kvmmap(kpgtbl, (uint64)etext, (uint64)etext'],
                ['kvmmap(kpgtbl, (uint64)etext, (uint64)etext'],
              ][step]
            }
            annotations={{
              'kvmmap(kpgtbl, UART0': 'va = pa',
              'kvmmap(kpgtbl, KERNBASE': 'va = pa',
            }}
          />
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full">
            <DiagramDefs prefix="km" />
            <text x={150} y={60} fill={T.soft} fontSize={13} fontFamily={FONT.mono} textAnchor="middle" letterSpacing="0.12em">
              ĐỊA CHỈ VẬT LÝ (PA)
            </text>
            <text x={760} y={60} fill={T.soft} fontSize={13} fontFamily={FONT.mono} textAnchor="middle" letterSpacing="0.12em">
              ĐỊA CHỈ ẢO CỦA NHÂN (VA)
            </text>

            {/* connectors first */}
            {step >= 2 &&
              rows
                .filter((r) => r.name !== 'PHYSTOP')
                .map((r, i) => (
                  <Elbow
                    key={`c-${r.name}`}
                    points={[
                      { x: 330, y: r.y + r.h / 2 },
                      { x: 580, y: r.y + r.h / 2 },
                    ]}
                    tone={r.group === 0 ? 'link' : 'accent'}
                    prefix="km"
                    flow={step === 2}
                    delay={i * 0.06}
                  />
                ))}
            {step >= 2 && <ArrowLabel x={455} y={300} text="VA == PA" tone="accent" visible />}

            {rows.map((r) => {
              const on = lit(r.group)
              const tone = r.group === 0 ? T.link : T.accent
              return (
                <g key={r.name} opacity={on ? 1 : 0.3}>
                  <text x={20} y={r.y + 18} fill={T.soft} fontSize={13} fontFamily={FONT.mono}>
                    {r.pa}
                  </text>
                  {r.name !== 'PHYSTOP' ? (
                    <>
                      <rect x={120} y={r.y} width={210} height={r.h} rx={5} fill={T.paper2} stroke={on ? tone : T.ruleSolid} strokeWidth={1.4} />
                      <text x={225} y={r.y + r.h / 2 - 2} fill={T.ink} fontSize={15} fontWeight={600} fontFamily={FONT.sans} textAnchor="middle">
                        {r.name}
                      </text>
                      <text x={225} y={r.y + r.h / 2 + 16} fill={T.soft} fontSize={12} fontFamily={FONT.mono} textAnchor="middle">
                        {r.sub}
                      </text>
                      {step >= 2 && (
                        <>
                          <rect x={590} y={r.y} width={210} height={r.h} rx={5} fill={T.paper2} stroke={tone} strokeWidth={1.4} />
                          <text x={695} y={r.y + r.h / 2 + 5} fill={T.ink} fontSize={15} fontFamily={FONT.sans} textAnchor="middle">
                            {r.name}
                          </text>
                        </>
                      )}
                    </>
                  ) : (
                    <line x1={120} y1={r.y} x2={330} y2={r.y} stroke={T.accent} strokeDasharray="5 4" />
                  )}
                </g>
              )
            })}

            {step === 0 && (
              <text x={500} y={640} fill={T.muted} fontSize={18} fontFamily={FONT.sans} textAnchor="middle">
                Dưới 0x80000000 không phải RAM: ghi vào đây là ra lệnh cho thiết bị.
              </text>
            )}
            {step === 1 && (
              <text x={500} y={640} fill={T.muted} fontSize={18} fontFamily={FONT.sans} textAnchor="middle">
                RAM thật chỉ từ KERNBASE đến PHYSTOP; free_ram ~133 MB nằm trọn trong đây.
              </text>
            )}
            {step === 3 && (
              <g>
                <rect x={560} y={600} width={420} height={70} rx={8} fill={T.accentTint} stroke={T.accent} />
                <text x={580} y={628} fill={T.ink} fontSize={15} fontFamily={FONT.mono}>
                  (pagetable_t)PTE2PA(pte) = 0x87f1d000
                </text>
                <text x={580} y={654} fill={T.muted} fontSize={14} fontFamily={FONT.sans}>
                  VA 0x87f1d000 trỏ đúng PA 0x87f1d000
                </text>
                <text x={20} y={640} fill={T.muted} fontSize={16} fontFamily={FONT.sans}>
                  Nhờ ánh xạ 1-1, walk() và vmprint_dfs()
                </text>
                <text x={20} y={664} fill={T.muted} fontSize={16} fontFamily={FONT.sans}>
                  dùng thẳng PA làm con trỏ C.
                </text>
              </g>
            )}
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* NEW 3 [CÁCH XV6 GIẢI]: Lazy allocation & page fault -> vmfault()     */
/* ------------------------------------------------------------------ */
const LAZY_STEPS = ['1. sbrklazy chỉ tăng sz', '2. Chạm trang: page fault', '3. vmfault cấp trang', '4. sret chạy lại lệnh']

function Lab2LazySlide({ step }: { step: number }) {
  const cells = [0, 1, 2, 3]
  const pTrap: Pt[] = [
    { x: 300, y: 250 },
    { x: 420, y: 250 },
  ]
  const pFault: Pt[] = [
    { x: 660, y: 290 },
    { x: 660, y: 380 },
  ]
  const pBack: Pt[] = [
    { x: 540, y: 470 },
    { x: 180, y: 470 },
    { x: 180, y: 300 },
  ]

  return (
    <SlideFrame
      section="lab2"
      phase="xv6"
      title="Cấp phát lười: sbrklazy() hoãn cấp trang tới khi page fault"
      subtitle="kernel/trap.c · kernel/vm.c :: vmfault()"
      step={step}
      steps={4}
      stepLabels={LAZY_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="kernel/vm.c"
            fn="vmfault"
            compact
            highlight={
              [
                ['if (va >= psz)'],
                ['if (ismapped(pagetable, va)) {'],
                ['mem = (uint64)kalloc();', 'if (mappages(pagetable, va, PGSIZE, mem, PTE_W | PTE_U | PTE_R) != 0) {'],
                ['return mem;'],
              ][step]
            }
            annotations={{
              'if (va >= psz)': 'ngoài sz: lỗi thật',
              'mem = (uint64)kalloc();': 'giờ mới lấy RAM',
            }}
          />
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full">
            <DiagramDefs prefix="lz" />

            {/* heap pages */}
            <text x={40} y={50} fill={T.soft} fontSize={13} fontFamily={FONT.mono} letterSpacing="0.1em">
              HEAP SAU sbrklazy(4 * PGSIZE)
            </text>
            {cells.map((c) => {
              const mapped = c === 2 && step >= 2
              const touched = c === 2 && step >= 1
              return (
                <g key={c}>
                  <motion.rect
                    x={40 + c * 120}
                    y={70}
                    width={108}
                    height={80}
                    rx={6}
                    initial={false}
                    animate={{
                      fill: mapped ? T.sageTint : T.paper3,
                      stroke: mapped ? T.sage : touched ? T.red : T.ruleSolid,
                    }}
                    strokeDasharray={mapped ? undefined : '6 5'}
                    strokeWidth={1.6}
                  />
                  <text x={94 + c * 120} y={104} fill={T.ink} fontSize={15} fontFamily={FONT.mono} textAnchor="middle">
                    trang {c}
                  </text>
                  <text x={94 + c * 120} y={128} fill={T.soft} fontSize={12} fontFamily={FONT.mono} textAnchor="middle">
                    {mapped ? 'PTE_V = 1' : 'chưa có PTE'}
                  </text>
                </g>
              )
            })}
            <text x={540} y={100} fill={T.ink} fontSize={17} fontFamily={FONT.mono}>
              p-&gt;sz += 16 KB
            </text>
            <text x={540} y={128} fill={T.muted} fontSize={15} fontFamily={FONT.sans}>
              RAM chưa giảm byte nào
            </text>

            {/* flow */}
            <Elbow points={pTrap} tone="red" prefix="lz" visible={step >= 1} flow={step === 1} />
            <ArrowLabel x={360} y={228} text="SCAUSE 15" tone="red" visible={step >= 1} />
            {step === 1 && <Packet points={pTrap} tone="red" />}
            <Elbow points={pFault} tone="accent" prefix="lz" visible={step >= 2} flow={step === 2} />
            {step === 2 && <Packet points={pFault} tone="accent" />}
            <Elbow points={pBack} tone="sage" prefix="lz" dashed visible={step >= 3} flow={step === 3} />
            <ArrowLabel x={360} y={470} text="SRET, CHẠY LẠI STORE" tone="sage" visible={step >= 3} />
            {step === 3 && <Packet points={pBack} tone="sage" />}

            <Node x={40} y={200} w={260} h={100} tag="USER" title="buf[2 * PGSIZE] = 1" sub="store vào trang 2" kind={step === 1 ? 'red' : 'default'} active={step === 1} />
            <Node x={420} y={200} w={480} h={90} tag="USERTRAP" title="scause 13 / 15 -> vmfault()" sub="lỗi trang hợp lệ nếu va < p->sz" kind="link" active={step === 1} dim={step === 0} />
            <Node x={480} y={380} w={360} h={110} tag="VMFAULT" title="kalloc() + mappages()" sub="PTE_W | PTE_U | PTE_R" kind={step >= 2 ? 'focal' : 'default'} active={step === 2} dim={step < 2} />

            <text x={500} y={580} fill={T.muted} fontSize={17} fontFamily={FONT.sans} textAnchor="middle">
              {
                [
                  'Page fault ở đây không phải lỗi chương trình, mà là tín hiệu "cấp trang ngay bây giờ".',
                  'Phần cứng dừng lệnh store, ghi stval = địa chỉ lỗi và nhảy vào usertrap().',
                  'copyout() trong sys_sysinfo cũng gọi vmfault(), nên không được chạy dưới spinlock.',
                  'pgaccesstest Test 5: trang lười chưa chạm trả bit 0, ghi trang 2 xong mới có bit 2.',
                ][step]
              }
            </text>
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* NEW 4 [CÁCH MÌNH GIẢI]: struct sysinfo grows, padding, int range     */
/* ------------------------------------------------------------------ */
const STRUCT_STEPS = ['1. Thêm trường free_ram', '2. 4 byte căn lề', '3. Giới hạn kiểu int', '4. Test 10: 40/40']

function Lab2FreeramStructSlide({ step }: { step: number }) {
  const lab1: Seg[] = [
    { label: 'o_files', sub: '4 B', w: 150, tone: 'off' },
    { label: 'n_procs', sub: '4 B', w: 150, tone: 'off' },
    { label: 'files[100]...', sub: 'từ offset 8', w: 640, tone: 'dim' },
  ]
  const lab2: Seg[] = [
    { label: 'free_ram', sub: '4 B', w: 150, tone: step === 0 ? 'accent' : 'off' },
    { label: 'o_files', sub: '4 B', w: 150, tone: 'off' },
    { label: 'n_procs', sub: '4 B', w: 150, tone: 'off' },
    { label: 'pad', sub: '4 B', w: 100, tone: step === 1 ? 'yellow' : 'dim' },
    { label: 'files[100]...', sub: 'từ offset 16', w: 390, tone: 'dim' },
  ]

  return (
    <SlideFrame
      section="lab2"
      phase="solution"
      title="Bài 1: mở rộng struct sysinfo từ Lab 1 thêm free_ram"
      subtitle="kernel/sysinfo.h · kernel/kalloc.c"
      step={step}
      steps={4}
      stepLabels={STRUCT_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 flex min-h-0 flex-col gap-4">
          <div className="min-h-0 flex-1">
            <CodePanel
              file="kernel/sysinfo.h"
              start="struct sysinfo {"
              end="};"
              compact
              highlight={
                [
                  ['int free_ram;'],
                  ['int free_ram;', 'int o_files;', 'int n_procs;', 'struct fileinfo files[NFILE];'],
                  ['int free_ram;'],
                  [],
                ][step]
              }
            />
          </div>
          <div className="min-h-0 flex-1">
            <CodePanel
              file="kernel/kalloc.c"
              fn="collect_freeram"
              compact
              highlight={[[], [], ['int n = 0;', 'return n * PGSIZE;'], ['acquire(&kmem.lock);', 'release(&kmem.lock);']][step]}
            />
          </div>
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full">
            <DiagramDefs prefix="st" />
            <text x={30} y={40} fill={T.soft} fontSize={13} fontFamily={FONT.mono} letterSpacing="0.1em">
              LAB 1 · struct sysinfo = 8 + 100 x 288 + 64 x 96 = 34,952 B
            </text>
            <BitBar x={30} y={56} h={60} segs={lab1} />
            <text x={30} y={160} fill={T.accent} fontSize={13} fontFamily={FONT.mono} letterSpacing="0.1em">
              LAB 2 · thêm int free_ram -&gt; 16 + 28,800 + 6,144 = 34,960 B
            </text>
            <BitBar x={30} y={176} h={60} segs={lab2} />

            <StepSwap step={step}>
              {step === 0 && (
                <Card
                  x={30}
                  y={290}
                  w={940}
                  h={220}
                  tone="accent"
                  title="SYS_SYSINFO() THÊM MỘT PHA"
                  lines={[
                    'Sau collect_files() và collect_procs(), gọi thêm collect_freeram().',
                    'collect_freeram() giữ kmem.lock, đếm nút freelist rồi nhả khóa.',
                    'copyout() vẫn chạy sau cùng, khi không còn spinlock nào.',
                  ]}
                />
              )}
              {step === 1 && (
                <Card
                  x={30}
                  y={290}
                  w={940}
                  h={250}
                  tone="yellow"
                  title="VÌ SAO TĂNG 8 BYTE CHỨ KHÔNG PHẢI 4?"
                  lines={[
                    'struct fileinfo mở đầu bằng uint64 id, nên phải bắt đầu ở bội số của 8.',
                    'Lab 1: 2 int = 8 B, files[] tự nhiên ở offset 8.',
                    'Lab 2: 3 int = 12 B, trình biên dịch chèn 4 B đệm để files[] ở offset 16.',
                    'User và kernel cùng include sysinfo.h nên bố cục luôn khớp nhau.',
                  ]}
                />
              )}
              {step === 2 && (
                <g>
                  <line x1={60} y1={420} x2={940} y2={420} stroke={T.ruleSolid} strokeWidth={2} />
                  {[
                    { x: 110, label: '133,132,288', sub: 'free_ram thật', c: T.sage },
                    { x: 160, label: '134,217,728', sub: 'PHYSTOP 128 MB', c: T.link },
                    { x: 860, label: '2,147,483,647', sub: 'INT_MAX', c: T.red },
                  ].map((m, i) => (
                    <g key={m.label}>
                      <line x1={m.x} y1={400} x2={m.x} y2={440} stroke={m.c} strokeWidth={3} />
                      <text x={m.x} y={i === 1 ? 490 : 380} fill={m.c} fontSize={16} fontFamily={FONT.mono} textAnchor={i === 2 ? 'middle' : 'start'}>
                        {m.label}
                      </text>
                      <text x={m.x} y={i === 1 ? 512 : 358} fill={T.soft} fontSize={13} fontFamily={FONT.mono} textAnchor={i === 2 ? 'middle' : 'start'}>
                        {m.sub}
                      </text>
                    </g>
                  ))}
                  <text x={500} y={580} fill={T.ink} fontSize={19} fontFamily={FONT.sans} textAnchor="middle">
                    n * PGSIZE kiểu int vừa đủ vì xv6 chỉ có 128 MB RAM.
                  </text>
                  <text x={500} y={612} fill={T.muted} fontSize={17} fontFamily={FONT.sans} textAnchor="middle">
                    Từ 2 GB trở lên phép nhân sẽ tràn; khi đó nên đổi sang uint64 như mask của pgaccess.
                  </text>
                </g>
              )}
              {step === 3 && (
                <g>
                  <rect x={30} y={290} width={940} height={200} rx={8} fill={T.paper3} stroke={T.ruleSolid} />
                  {['Test 10: free_ram', '  free_ram: 133132288 -> 133091328', '  [PASS] free_ram > 0, chia het PGSIZE', '  [PASS] sbrk 10 page: giam >= 10 page', '  [PASS] sbrk -10 page: tang dung 10 page'].map((ln, i) => (
                    <text key={ln} x={56} y={330 + i * 32} fill={i === 0 ? T.accent : T.ink} fontSize={17} fontFamily={FONT.mono}>
                      {ln}
                    </text>
                  ))}
                  <text x={500} y={560} fill={T.sage} fontSize={24} fontWeight={700} fontFamily={FONT.mono} textAnchor="middle">
                    sysinfotest: 37/37 (Lab 1, 9 nhóm) -&gt; 40/40 (Lab 2, 10 nhóm)
                  </text>
                  <text x={500} y={596} fill={T.muted} fontSize={16} fontFamily={FONT.sans} textAnchor="middle">
                    133,132,288 - 133,091,328 = 40,960 B = đúng 10 trang.
                  </text>
                </g>
              )}
            </StepSwap>
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* NEW 5 [CÁCH MÌNH GIẢI]: Little-endian copyout & volatile in tests    */
/* ------------------------------------------------------------------ */
const ENDIAN_STEPS = ['1. mask nằm trong RAM', '2. pages = 8: chép 1 byte', '3. pages = 32: chép 4 byte', '4. Vì sao cần volatile']

function Lab2EndianSlide({ step }: { step: number }) {
  const bytes = step === 1 ? ['80', '00', '00', '00', '00', '00', '00', '00'] : ['05', '00', '00', '80', '00', '00', '00', '00']
  const copied = step === 1 ? 1 : step === 2 ? 4 : 0

  return (
    <SlideFrame
      section="lab2"
      phase="solution"
      title="Bài 3 (3): thứ tự Little-Endian khi copyout() và volatile trong kiểm thử"
      subtitle="kernel/sysproc.c · user/pgaccesstest.c"
      step={step}
      steps={4}
      stepLabels={ENDIAN_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 flex min-h-0 flex-col gap-4">
          <div className="min-h-0 flex-1">
            <CodePanel
              file="user/pgaccesstest.c"
              start="test_small_buffer(void)"
              end="check(out[1] == 0x55"
              compact
              highlight={[[], ['unsigned char out[2] = {0, 0x55};', 'check(out[0] == 0x80', 'check(out[1] == 0x55'], ['check(pgaccess(buf, 8, out) == 0'], []][step]}
            />
          </div>
          <div className="min-h-0 flex-1">
            <CodePanel
              file="user/pgaccesstest.c"
              start="test_read(void)"
              end="check(access_mask(buf, 4) == (1UL << 1)"
              compact
              highlight={step === 3 ? ['volatile char c = buf[PGSIZE * 1];', '(void)c;'] : []}
              annotations={{ 'volatile char c': 'bắt buộc đọc RAM' }}
            />
          </div>
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full">
            <DiagramDefs prefix="en" />
            <text x={40} y={44} fill={T.soft} fontSize={13} fontFamily={FONT.mono} letterSpacing="0.1em">
              {step === 1 ? 'uint64 mask = 0x80 (chỉ trang 7 bị chạm)' : 'uint64 mask = 0x0000000080000005'}
            </text>
            <text x={40} y={84} fill={T.muted} fontSize={15} fontFamily={FONT.sans}>
              (char *)&amp;mask + k, k = 0..7, byte thấp ở địa chỉ thấp
            </text>
            {bytes.map((b, i) => {
              const isCopied = i < copied
              return (
                <g key={i}>
                  <motion.rect
                    x={40 + i * 116}
                    y={110}
                    width={104}
                    height={90}
                    rx={6}
                    initial={false}
                    animate={{
                      fill: isCopied ? T.accentTint : step === 0 && i === 0 ? T.linkTint : T.paper3,
                      stroke: isCopied ? T.accent : step === 0 && i === 0 ? T.link : T.ruleSolid,
                    }}
                    strokeWidth={1.6}
                  />
                  <text x={92 + i * 116} y={152} fill={T.ink} fontSize={24} fontWeight={600} fontFamily={FONT.mono} textAnchor="middle">
                    {b}
                  </text>
                  <text x={92 + i * 116} y={182} fill={T.soft} fontSize={12} fontFamily={FONT.mono} textAnchor="middle">
                    +{i} · bit {i * 8}..{i * 8 + 7}
                  </text>
                </g>
              )
            })}

            {copied > 0 && (
              <g>
                <Elbow
                  points={[
                    { x: 40 + (copied * 116) / 2, y: 210 },
                    { x: 40 + (copied * 116) / 2, y: 300 },
                  ]}
                  tone="accent"
                  prefix="en"
                  flow
                />
                <ArrowLabel x={40 + (copied * 116) / 2 + 150} y={256} text={`COPYOUT ${copied} BYTE`} tone="accent" visible />
                {Array.from({ length: copied }).map((_, i) => (
                  <g key={i}>
                    <rect x={40 + i * 116} y={310} width={104} height={70} rx={6} fill={T.sageTint} stroke={T.sage} />
                    <text x={92 + i * 116} y={352} fill={T.ink} fontSize={20} fontFamily={FONT.mono} textAnchor="middle">
                      {bytes[i]}
                    </text>
                  </g>
                ))}
                {step === 1 && (
                  <g>
                    <rect x={156} y={310} width={104} height={70} rx={6} fill={T.paper3} stroke={T.ruleSolid} strokeDasharray="5 4" />
                    <text x={208} y={352} fill={T.soft} fontSize={20} fontFamily={FONT.mono} textAnchor="middle">
                      55
                    </text>
                  </g>
                )}
                <text x={40} y={410} fill={T.soft} fontSize={13} fontFamily={FONT.mono}>
                  BỘ ĐỆM USER out[]
                </text>
              </g>
            )}

            <text x={500} y={480} fill={T.ink} fontSize={19} fontFamily={FONT.sans} textAnchor="middle">
              {
                [
                  'RISC-V là Little-Endian: byte 0x05 (bit 0..7) đứng đầu, byte 0x80 (bit 24..31) đứng thứ tư.',
                  '(8 + 7) / 8 = 1 byte: out[0] = 0x80 (bit 7), out[1] = 0x55 giữ nguyên.',
                  '(32 + 7) / 8 = 4 byte: user đọc lại thành 0x80000005, đúng trang 0, 2, 31.',
                  'Thiếu volatile, trình biên dịch thấy c không được dùng và xóa luôn lệnh load.',
                ][step]
              }
            </text>
            <text x={500} y={516} fill={T.muted} fontSize={16} fontFamily={FONT.sans} textAnchor="middle">
              {
                [
                  'Ép (char *)&mask lấy đúng byte chứa các trang đầu tiên, không phải bit 56..63.',
                  'Test 6 kiểm tra nhân không ghi thừa sang byte kế tiếp.',
                  'Trên máy Big-Endian, cùng dòng copyout() sẽ chép nhầm byte cao.',
                  'Không có load thì CPU không chạm trang 1, PTE_A không bật, test báo sai.',
                ][step]
              }
            </text>
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Exported definitions                                                */
/* ------------------------------------------------------------------ */
export const LAB2_WHY_SV39: SlideDef = {
  id: 'lab2-xv6-why-sv39',
  section: 'lab2',
  phase: 'xv6',
  title: 'Vì sao Sv39 là cây 3 tầng và các con số 9, 12, 38 từ đâu ra',
  steps: 4,
  stepLabels: WHY_STEPS,
  notes: [
    'Nếu dùng một bảng phẳng phủ 2^39 byte bằng trang 4 KB thì cần 2^27 mục, mỗi mục 8 byte, tức 1 GB bảng trang cho mỗi tiến trình. Cây 3 tầng chỉ cấp trang bảng cho vùng thật sự dùng: echo hi chỉ tốn 5 trang bảng.',
    'Offset 12 bit vì trang 4096 = 2^12 byte. Mỗi trang bảng cũng là 4096 byte, chứa 4096 / 8 = 512 = 2^9 PTE, nên mỗi tầng dùng đúng 9 bit chỉ số. Cộng lại 9 + 9 + 9 + 12 = 39.',
    'Sv39 yêu cầu bit 63..39 bằng bit 38. xv6 tránh phải xử lý điều đó bằng cách chỉ dùng nửa dưới, MAXVA = 1L << 38. Vì bit 38 luôn bằng 0 nên chỉ số L2 lớn nhất là 255.',
    'Khung trang luôn căn lề 4 KB nên 12 bit thấp của PA bằng 0. PTE không lưu các số 0 đó: PPN = PA >> 12 đặt từ bit 10, chừa 10 bit thấp cho cờ. Vì vậy PTE2PA là dịch phải 10 rồi dịch trái 12.',
  ],
  Component: Lab2WhySv39Slide,
}

export const LAB2_PHYS_KMAP: SlideDef = {
  id: 'lab2-xv6-phys-kmap',
  section: 'lab2',
  phase: 'xv6',
  title: 'Bản đồ RAM vật lý QEMU và ánh xạ trực tiếp VA == PA của nhân',
  steps: 4,
  stepLabels: KMAP_STEPS,
  notes: [
    'Máy ảo QEMU virt đặt các thanh ghi thiết bị dưới 0x80000000: PLIC ở 0x0c000000, UART0 ở 0x10000000, VIRTIO0 ở 0x10001000. Đọc ghi vào đó là điều khiển thiết bị, không phải truy cập RAM.',
    '128 MB RAM vật lý bắt đầu tại KERNBASE = 0x80000000 và kết thúc tại PHYSTOP = 0x88000000. Mã nhân nằm đầu vùng này, phần còn lại sau etext là RAM mà kalloc() quản lý, khoảng 32,503 trang trống.',
    'kvmmake() gọi kvmmap với va bằng đúng pa cho thiết bị, mã nhân và toàn bộ RAM. Bảng trang nhân vì vậy là ánh xạ 1-1.',
    'Nhờ ánh xạ 1-1, sau khi bật phân trang nhân vẫn dùng được địa chỉ vật lý như địa chỉ ảo. Vì thế walk() và vmprint_dfs() ép thẳng (pagetable_t)PTE2PA(pte) thành con trỏ C mà vẫn trỏ đúng trang bảng con.',
  ],
  Component: Lab2PhysKmapSlide,
}

export const LAB2_LAZY: SlideDef = {
  id: 'lab2-xv6-lazy',
  section: 'lab2',
  phase: 'xv6',
  title: 'Cấp phát lười: sbrklazy() hoãn cấp trang tới khi page fault',
  steps: 4,
  stepLabels: LAZY_STEPS,
  notes: [
    'sbrklazy(n) chỉ tăng p->sz, chưa cấp khung RAM và chưa tạo PTE. Vùng heap mới tồn tại về mặt quy ước nhưng bảng trang chưa biết tới.',
    'Khi chương trình ghi vào trang 2 lần đầu, MMU không tìm thấy PTE hợp lệ và báo page fault: scause 15 khi ghi, 13 khi đọc. Đây là cơ chế hợp lệ, không phải lỗi chương trình. usertrap() chuyển sang vmfault().',
    'vmfault() kiểm tra va nhỏ hơn p->sz và trang chưa được ánh xạ, rồi mới kalloc() một trang, xóa về 0 và mappages() với quyền R W U.',
    'Trả về usertrap(), sepc vẫn trỏ vào lệnh store bị lỗi nên sret chạy lại đúng lệnh đó và lần này thành công. copyout() cũng gọi vmfault() khi gặp trang lười, đó là lý do Lab 1 cấm gọi copyout() dưới spinlock.',
  ],
  Component: Lab2LazySlide,
}

export const LAB2_FREERAM_STRUCT: SlideDef = {
  id: 'lab2-freeram-struct',
  section: 'lab2',
  phase: 'solution',
  title: 'Bài 1: mở rộng struct sysinfo từ Lab 1 thêm free_ram',
  steps: 4,
  stepLabels: STRUCT_STEPS,
  notes: [
    'Ở Lab 1, struct sysinfo chỉ có o_files và n_procs. Lab 2 thêm trường int free_ram ở đầu và một pha collect_freeram() trong sys_sysinfo(), chạy trước copyout().',
    'struct fileinfo bắt đầu bằng uint64 nên phải căn lề 8 byte. Lab 1 có 2 int = 8 byte nên files[] ở offset 8, tổng 34,952 B. Lab 2 có 3 int = 12 byte nên trình biên dịch chèn 4 byte đệm, files[] ở offset 16, tổng 34,960 B.',
    'collect_freeram() trả về int. Với 128 MB RAM, n * PGSIZE tối đa khoảng 134 triệu, còn xa INT_MAX 2,147,483,647. Nếu máy có từ 2 GB RAM thì phép nhân tràn số, khi đó nên đổi sang uint64.',
    'Test 10 mới thêm ở Lab 2: free_ram giảm đúng 40,960 byte sau sbrk 10 trang và tăng lại khi trả. sysinfotest đi từ 37/37 với 9 nhóm ở Lab 1 lên 40/40 với 10 nhóm ở Lab 2.',
  ],
  qa: [
    {
      q: 'Vì sao collect_freeram() dùng int vẫn chạy đúng trên xv6?',
      a: 'RAM của xv6 chỉ 128 MB nên n * PGSIZE không vượt quá khoảng 134 triệu, nhỏ hơn nhiều so với INT_MAX. Trên máy từ 2 GB RAM trở lên phép nhân sẽ tràn số, nên cần dùng uint64.',
    },
  ],
  Component: Lab2FreeramStructSlide,
}

export const LAB2_ENDIAN: SlideDef = {
  id: 'lab2-pgaccess-sol-endian',
  section: 'lab2',
  phase: 'solution',
  title: 'Bài 3 (3): thứ tự Little-Endian khi copyout() và volatile trong kiểm thử',
  steps: 4,
  stepLabels: ENDIAN_STEPS,
  notes: [
    'mask là một uint64 nằm trên stack nhân. RISC-V lưu theo Little-Endian: byte chứa bit 0..7 nằm ở địa chỉ thấp nhất, nên (char *)&mask trỏ đúng vào byte của 8 trang đầu tiên.',
    'Với pages = 8, (8 + 7) / 8 = 1 nên copyout chỉ chép đúng 1 byte. Test 6 chạm trang 7 nên out[0] = 0x80, và out[1] = 0x55 không bị ghi đè.',
    'Với pages = 32, copyout chép 4 byte 05 00 00 80. Chương trình user đọc lại theo cùng thứ tự Little-Endian và được 0x80000005, tức trang 0, 2 và 31.',
    'Trong test_read, biến c khai báo volatile. Nếu thiếu volatile, trình biên dịch thấy c không được dùng và có thể xóa luôn lệnh load, CPU không chạm trang 1 nên PTE_A không bật và kiểm thử báo sai.',
  ],
  Component: Lab2EndianSlide,
}
