import { motion } from 'motion/react'
import { useMemo } from 'react'
import { CodePanel } from '@/code/CodePanel'
import { getOutput } from '@/code/extract'
import { SlideFrame } from '@/deck/SlideFrame'
import { ArrowLabel } from '@/diagram/ArrowLabel'
import { BitField, type BitCell } from '@/diagram/BitField'
import { Elbow, type Pt } from '@/diagram/Elbow'
import { Node } from '@/diagram/Node'
import { Packet } from '@/diagram/Packet'
import { RegFile } from '@/diagram/RegFile'
import { Terminal } from '@/diagram/Terminal'
import { DiagramDefs, FONT, T } from '@/diagram/tokens'
import { TreeBus } from '@/diagram/Tree'
import { QASlide } from '../QASlide'
import type { SlideDef, SlideQA } from '../types'

/* ------------------------------------------------------------------ */
/* Slide 1 [BÀI TOÁN]: Lab 0 Problem                                  */
/* ------------------------------------------------------------------ */
const L0_PROB_STEPS = ['1. Gọi lệnh trace', '2. Chỉ lọc đúng mask', '3. Cô lập tiến trình']

function Lab0ProblemSlide({ step }: { step: number }) {
  const pRead: Pt[] = [
    { x: 520, y: 212 },
    { x: 760, y: 212 },
    { x: 760, y: 296 },
    { x: 960, y: 296 },
  ]
  const pOut: Pt[] = [
    { x: 1280, y: 296 },
    { x: 1420, y: 296 },
  ]
  const pOpen: Pt[] = [
    { x: 520, y: 376 },
    { x: 760, y: 376 },
    { x: 760, y: 328 },
    { x: 960, y: 328 },
  ]

  return (
    <SlideFrame
      section="lab0"
      phase="problem"
      title="Bài toán: theo dõi syscall chọn lọc theo từng tiến trình"
      subtitle="trace 32 grep hello README"
      step={step}
      steps={3}
      stepLabels={L0_PROB_STEPS}
    >
      <svg viewBox="0 0 1800 720" className="h-full w-full" role="img" aria-labelledby="l0p-t l0p-d">
        <title id="l0p-t">Bài toán theo dõi lời gọi hệ thống bằng trace</title>
        <desc id="l0p-d">
          Tiến trình grep được gắn mask 32 chỉ in các lệnh read, bỏ qua open và không ảnh hưởng tiến trình shell bên cạnh.
        </desc>
        <DiagramDefs prefix="l0p" />

        {/* Connectors */}
        <Elbow points={pRead} tone="accent" prefix="l0p" visible={step >= 1} flow={step === 1} />
        <ArrowLabel x={640} y={190} text="READ (NUM=5)" tone="accent" visible={step >= 1} />
        <Elbow points={pOut} tone="sage" prefix="l0p" visible={step >= 1} flow={step === 1} />
        <ArrowLabel x={1350} y={274} text="IN LOG" tone="sage" visible={step >= 1} />
        {step === 1 && <Packet points={[...pRead, ...pOut]} tone="accent" />}

        <Elbow points={pOpen} tone="muted" dashed prefix="l0p" visible={step >= 1} />
        <ArrowLabel x={640} y={398} text="OPEN (BỎ QUA)" tone="muted" visible={step >= 1} />

        {/* Nodes */}
        <Node
          x={100}
          y={180}
          w={420}
          h={224}
          tag="ĐƯỢC GẮN MASK = 32"
          title="trace 32 grep hello README"
          sub="32 = 1 << SYS_read (chỉ theo dõi read)"
          kind="focal"
          active={step === 0}
        />
        <Node
          x={960}
          y={224}
          w={320}
          h={156}
          tag="NHÂN XV6"
          title="Bộ lọc syscall()"
          sub="kiểm tra bit trong mask"
          kind={step === 1 ? 'link' : 'store'}
          active={step === 1}
        />
        <Node
          x={1420}
          y={224}
          w={300}
          h={156}
          tag="MÀN HÌNH"
          title="syscall read -> 1023"
          sub="in tên + giá trị trả về"
          kind={step >= 1 ? 'sage' : 'dim'}
        />

        {/* Isolated sibling process + repo naming note */}
        <Node
          x={100}
          y={500}
          w={420}
          h={144}
          tag="TIẾN TRÌNH KHÁC"
          title="Shell (sh) · ls · cat"
          sub="tracemask = 0 (hoàn toàn yên lặng)"
          kind={step === 2 ? 'link' : 'dim'}
          active={step === 2}
          dim={step < 2}
        />
        <Node
          x={960}
          y={500}
          w={760}
          h={144}
          tag="YÊU CẦU & QUY ƯỚC REPO"
          title="Cô lập theo tiến trình · fork/exec (user) vs kfork/kexec (nhân)"
          sub="con tạo từ kfork kế thừa mask · đóng proc thì xóa về 0"
          kind={step === 2 ? 'focal' : 'store'}
          dim={step < 2}
        />
        <Elbow
          points={[
            { x: 520, y: 572 },
            { x: 960, y: 572 },
          ]}
          tone="link"
          dashed
          prefix="l0p"
          visible={step >= 2}
          flow={step === 2}
        />
        <ArrowLabel x={740} y={548} text="KHÔNG ẢNH HƯỞNG" tone="link" visible={step >= 2} />
        {step === 2 && (
          <Packet
            points={[
              { x: 520, y: 572 },
              { x: 960, y: 572 },
            ]}
            tone="link"
          />
        )}
      </svg>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 2 [CÁCH XV6 GIẢI]: 7-file wiring for a new syscall           */
/* ------------------------------------------------------------------ */
const L0_WIRE_STEPS = [
  '1. Biên dịch user',
  '2. Sinh stub usys.S',
  '3. Đăng ký số hiệu',
  '4. Nối hàm nhân',
]

function Lab0Xv6WiringSlide({ step }: { step: number }) {
  const p12: Pt[] = [
    { x: 456, y: 120 },
    { x: 544, y: 120 },
  ]
  const p34: Pt[] = [
    { x: 456, y: 248 },
    { x: 544, y: 248 },
  ]
  const pCross: Pt[] = [
    { x: 744, y: 296 },
    { x: 744, y: 340 },
    { x: 256, y: 340 },
    { x: 256, y: 412 },
  ]
  const p56: Pt[] = [
    { x: 456, y: 464 },
    { x: 544, y: 464 },
  ]
  const p67: Pt[] = [
    { x: 744, y: 516 },
    { x: 744, y: 592 },
    { x: 704, y: 592 },
  ]

  return (
    <SlideFrame
      section="lab0"
      phase="xv6"
      title="Cách xv6 nối 7 tệp từ User space vào Kernel cho một System Call mới"
      subtitle="Makefile · user.h · usys.pl · usys.S -> syscall.h · syscall.c · sysproc.c"
      step={step}
      steps={4}
      stepLabels={L0_WIRE_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="lab0/user/usys.pl"
            start="sub entry"
            end='entry("trace");'
            maxLines={45}
            compact
            highlight={
              [
                ['sub entry {'],
                ['li a7, SYS_${name}', 'ecall', 'entry("trace");'],
                ['SYS_${name}', 'entry("trace");'],
                ['entry("trace");'],
              ][step]
            }
            annotations={{
              'li a7, SYS_${name}': 'nạp số hiệu vào a7',
              'entry("trace");': 'sinh nhãn trace: trong usys.S',
            }}
          />
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full" role="img" aria-labelledby="l0w-t l0w-d">
            <title id="l0w-t">Quy trình nối 7 tệp cho một syscall mới trong xv6</title>
            <desc id="l0w-d">
              Từ Makefile, user.h, usys.pl, usys.S phía user nối qua số hiệu trong syscall.h vào bảng syscalls và sysproc.c phía nhân.
            </desc>
            <DiagramDefs prefix="wire" />

            {/* User Zone */}
            <rect
              x={24}
              y={24}
              width={952}
              height={292}
              rx={8}
              fill="rgba(115, 159, 223, 0.05)"
              stroke={T.link}
              strokeOpacity={step <= 1 ? 0.72 : 0.3}
              strokeDasharray="6 4"
            />
            <text x={48} y={54} fill={T.link} fontSize={13.5} fontWeight={600} fontFamily={FONT.mono}>
              PHÍA USER SPACE (BIÊN DỊCH & SINH STUB)
            </text>

            {/* Kernel Zone */}
            <rect
              x={24}
              y={364}
              width={952}
              height={296}
              rx={8}
              fill="rgba(240, 138, 89, 0.05)"
              stroke={T.accent}
              strokeOpacity={step >= 2 ? 0.72 : 0.3}
            />
            <text x={48} y={394} fill={T.accent} fontSize={13.5} fontWeight={600} fontFamily={FONT.mono}>
              PHÍA KERNEL SPACE (SỐ HIỆU & PHÂN PHỐI)
            </text>

            {/* Connectors */}
            <Elbow points={p12} tone="link" prefix="wire" visible flow={step === 0} />
            <ArrowLabel x={500} y={96} text="KHAI BÁO" tone="link" visible />
            {step === 0 && <Packet points={p12} tone="link" />}

            <Elbow points={p34} tone="link" prefix="wire" visible={step >= 1} flow={step === 1} />
            <ArrowLabel x={500} y={224} text="PERL SINH" tone="link" visible={step >= 1} />
            {step === 1 && <Packet points={p34} tone="link" />}

            <Elbow points={pCross} tone="accent" prefix="wire" visible={step >= 2} flow={step === 2} />
            <ArrowLabel x={500} y={340} text="INCLUDE & ECALL (A7 = 23)" tone="accent" visible={step >= 2} />
            <Elbow points={p56} tone="accent" prefix="wire" visible={step >= 2} flow={step === 2} />
            {step === 2 && <Packet points={pCross} tone="accent" />}

            <Elbow points={p67} tone="sage" prefix="wire" visible={step >= 3} flow={step === 3} />
            <ArrowLabel x={820} y={554} text="SYSCALLS[23]" tone="sage" visible={step >= 3} />
            {step === 3 && <Packet points={p67} tone="sage" />}

            {/* User 4 nodes */}
            <Node
              x={56}
              y={72}
              w={400}
              h={96}
              tag="1. MAKEFILE"
              title="UPROGS += $U/_trace"
              sub="đưa tệp thực thi _trace vào fs.img"
              kind={step === 0 ? 'link' : 'default'}
              active={step === 0}
            />
            <Node
              x={544}
              y={72}
              w={400}
              h={96}
              tag="2. USER/USER.H"
              title="int trace(int);"
              sub="khai báo nguyên mẫu cho code C user"
              kind={step === 0 ? 'link' : 'default'}
              active={step === 0}
            />
            <Node
              x={56}
              y={200}
              w={400}
              h={96}
              tag="3. USER/USYS.PL"
              title='entry("trace");'
              sub="script Perl sinh toàn bộ stub syscall"
              kind={step === 1 ? 'focal' : 'default'}
              active={step === 1}
              dim={step < 1}
            />
            <Node
              x={544}
              y={200}
              w={400}
              h={96}
              tag="4. USER/USYS.S"
              title="trace: li a7, SYS_trace; ecall"
              sub="tự sinh khi make, không sửa tay"
              kind={step === 1 ? 'link' : 'default'}
              active={step === 1}
              dim={step < 1}
            />

            {/* Kernel 3 nodes */}
            <Node
              x={56}
              y={412}
              w={400}
              h={104}
              tag="5. KERNEL/SYSCALL.H"
              title="#define SYS_trace 23"
              sub="hằng số dùng chung ở cả user & kernel"
              kind={step === 2 ? 'focal' : 'store'}
              active={step === 2}
              dim={step < 2}
            />
            <Node
              x={544}
              y={412}
              w={400}
              h={104}
              tag="6. KERNEL/SYSCALL.C"
              title="syscalls[] & syscall_names[]"
              sub='ánh xạ [23] -> sys_trace và "trace"'
              kind={step === 2 || step === 3 ? 'focal' : 'store'}
              active={step === 2}
              dim={step < 2}
            />
            <Node
              x={296}
              y={544}
              w={408}
              h={96}
              tag="7. KERNEL/SYSPROC.C"
              title="uint64 sys_trace(void)"
              sub="đọc argint(0, &mask) -> ghi tracemask"
              kind={step === 3 ? 'sage' : 'dim'}
              active={step === 3}
              dim={step < 3}
            />
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 3 [CÁCH XV6 GIẢI]: U-mode -> S-mode via usys.S & ecall       */
/* ------------------------------------------------------------------ */
const L0_ECALL_STEPS = ['1. Cấm lệnh đặc quyền', '2. Nạp số vào a7', '3. Nhảy bằng ecall', '4. Quay về bằng ret']

function Lab0Xv6EcallSlide({ step }: { step: number }) {
  const pBad: Pt[] = [
    { x: 400, y: 176 },
    { x: 640, y: 176 },
  ]
  const pCall: Pt[] = [
    { x: 240, y: 244 },
    { x: 240, y: 472 },
    { x: 540, y: 472 },
  ]
  const pRet: Pt[] = [
    { x: 760, y: 404 },
    { x: 760, y: 296 },
    { x: 400, y: 296 },
  ]

  return (
    <SlideFrame
      section="lab0"
      phase="xv6"
      title="Cách xv6 chuyển từ User mode sang Kernel mode"
      subtitle="user/usys.S (sinh từ user/usys.pl)"
      step={step}
      steps={4}
      stepLabels={L0_ECALL_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="lab0/user/usys.S"
            start=".global trace"
            end="ret"
            highlight={
              [
                [],
                ['li a7, SYS_trace'],
                ['ecall'],
                ['ret'],
              ][step]
            }
            annotations={{
              'li a7': 'số hiệu = 23',
              ecall: 'bẫy vào S-mode',
              ret: 'trả về user',
            }}
          />
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full">
            <DiagramDefs prefix="ec" />

            {/* Two clean zones */}
            <rect
              x={24}
              y={24}
              width={952}
              height={292}
              rx={8}
              fill="rgba(115, 159, 223, 0.05)"
              stroke={T.link}
              strokeOpacity={0.35}
              strokeDasharray="6 4"
            />
            <text x={48} y={56} fill={T.link} fontSize={14} fontWeight={600} fontFamily={FONT.mono}>
              USER MODE (U-MODE)
            </text>

            <rect
              x={24}
              y={356}
              width={952}
              height={292}
              rx={8}
              fill="rgba(240, 138, 89, 0.05)"
              stroke={T.accent}
              strokeOpacity={0.35}
            />
            <text x={48} y={388} fill={T.accent} fontSize={14} fontWeight={600} fontFamily={FONT.mono}>
              KERNEL MODE (S-MODE)
            </text>

            {/* Connectors */}
            <Elbow points={pBad} tone="red" dashed prefix="ec" visible={step === 0} flow={step === 0} />
            <ArrowLabel x={520} y={154} text="CSRW SATP" tone="red" visible={step === 0} />
            {step === 0 && <Packet points={pBad} tone="red" />}

            <Elbow points={pCall} tone="accent" prefix="ec" visible={step >= 2} flow={step === 2} />
            <ArrowLabel x={390} y={450} text="ECALL (A7=23)" tone="accent" visible={step >= 2} />
            {step === 2 && <Packet points={pCall} tone="accent" />}

            <Elbow points={pRet} tone="sage" dashed prefix="ec" visible={step >= 3} flow={step === 3} />
            <ArrowLabel x={580} y={274} text="SRET -> A0" tone="sage" visible={step >= 3} />
            {step === 3 && <Packet points={pRet} tone="sage" />}

            {/* Nodes */}
            <Node
              x={64}
              y={104}
              w={336}
              h={140}
              tag="USER STUB"
              title="trace(32)"
              sub={step >= 1 ? 'a0 = 32 · a7 = 23' : 'gọi hàm trong usys.S'}
              kind="link"
              active={step === 1}
            />
            <Node
              x={640}
              y={112}
              w={304}
              h={124}
              tag="BỊ CHẶN"
              title="Lệnh đặc quyền"
              sub="scause = 2 (Illegal)"
              kind={step === 0 ? 'red' : 'dim'}
              dim={step > 0}
            />
            <Node
              x={540}
              y={404}
              w={380}
              h={144}
              tag="STVEC"
              title="uservec (trampoline.S)"
              sub="phần cứng nâng lên S-mode"
              kind={step === 2 ? 'focal' : 'store'}
              active={step === 2}
            />
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 4 [CÁCH XV6 GIẢI]: uservec (sscratch -> TRAPFRAME) & usertrap*/
/* ------------------------------------------------------------------ */
const L0_TRAP_STEPS = [
  '1. Cất a0 vào sscratch',
  '2. Lưu 31 thanh ghi',
  '3. Đổi sp & satp nhân',
  '4. usertrap() -> syscall()',
]

function Lab0Xv6TrapSlide({ step }: { step: number }) {
  const p1: Pt[] = [
    { x: 440, y: 118 },
    { x: 560, y: 118 },
  ]
  const p2: Pt[] = [
    { x: 762, y: 192 },
    { x: 762, y: 276 },
  ]
  const p3: Pt[] = [
    { x: 762, y: 424 },
    { x: 762, y: 508 },
  ]

  return (
    <SlideFrame
      section="lab0"
      phase="xv6"
      title="Cách xv6 lưu thanh ghi qua sscratch -> TRAPFRAME rồi vào usertrap()"
      subtitle="kernel/trampoline.S :: uservec · kernel/trap.c :: usertrap()"
      step={step}
      steps={4}
      stepLabels={L0_TRAP_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          {step < 3 ? (
            <CodePanel
              file="lab0/kernel/trampoline.S"
              start="csrw sscratch, a0"
              end="jalr t0"
              maxLines={72}
              compact
              highlight={
                [
                  ['csrw sscratch, a0', 'li a0, TRAPFRAME'],
                  ['sd ra, 40(a0)', 'sd sp, 48(a0)', 'csrr t0, sscratch', 'sd t0, 112(a0)'],
                  ['ld sp, 8(a0)', 'csrw satp, t1', 'jalr t0'],
                ][step]
              }
              annotations={{
                'csrw sscratch, a0': 'cất tạm a0 để mượn',
                'li a0, TRAPFRAME': 'a0 trỏ trang trapframe',
                'sd t0, 112(a0)': 'cất a0 gốc từ sscratch',
                'csrw satp, t1': 'đổi bảng trang nhân',
                'jalr t0': 'nhảy vào usertrap()',
              }}
            />
          ) : (
            <CodePanel
              file="lab0/kernel/trap.c"
              start="p->trapframe->epc = r_sepc();"
              end="syscall();"
              compact
              highlight={['if (r_scause() == 8)', 'p->trapframe->epc += 4;', 'intr_on();', 'syscall();']}
              annotations={{
                'epc += 4': 'bỏ qua ecall 4 byte',
                'syscall();': 'phân phối syscall',
              }}
            />
          )}
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full">
            <DiagramDefs prefix="trp" />

            <Elbow points={p1} tone="link" prefix="trp" visible={step >= 1} flow={step === 1} />
            <ArrowLabel x={500} y={94} text="SD 31 REGS" tone="link" visible={step >= 1} />
            {step === 1 && <Packet points={p1} tone="link" />}

            <Elbow points={p2} tone="accent" prefix="trp" visible={step >= 2} flow={step === 2} />
            <ArrowLabel x={864} y={234} text="CSRW SATP" tone="accent" visible={step >= 2} />
            {step === 2 && <Packet points={p2} tone="accent" />}

            <Elbow points={p3} tone="sage" prefix="trp" visible={step >= 3} flow={step === 3} />
            <ArrowLabel x={864} y={466} text="SCAUSE == 8" tone="sage" visible={step >= 3} />
            {step === 3 && <Packet points={p3} tone="sage" />}

            <Node
              x={36}
              y={44}
              w={404}
              h={148}
              tag="1. USERVEC · MƯỢN A0"
              title="csrw sscratch, a0"
              sub="li a0, TRAPFRAME (sp/satp vẫn của user)"
              kind={step === 0 ? 'focal' : 'store'}
              active={step === 0}
            />
            <Node
              x={560}
              y={44}
              w={404}
              h={148}
              tag="2. TRANG TRAPFRAME"
              title="Cất đủ 31 thanh ghi user"
              sub="sd ra..t6 · lấy lại a0 từ sscratch -> 112(a0)"
              kind={step === 1 ? 'link' : 'default'}
              active={step === 1}
              dim={step < 1}
            />
            <Node
              x={560}
              y={276}
              w={404}
              h={148}
              tag="3. CHUYỂN NGỮ CẢNH NHÂN"
              title="Nạp kernel_sp & đổi satp"
              sub="sfence.vma xả TLB -> jalr t0 (usertrap)"
              kind={step === 2 ? 'focal' : 'default'}
              active={step === 2}
              dim={step < 2}
            />
            <Node
              x={560}
              y={508}
              w={404}
              h={136}
              tag="4. KERNEL/TRAP.C"
              title="usertrap() -> syscall()"
              sub="scause == 8 · epc += 4 · intr_on()"
              kind={step === 3 ? 'sage' : 'dim'}
              active={step === 3}
              dim={step < 3}
            />

            {/* Callouts on left column */}
            <Node
              x={36}
              y={276}
              w={404}
              h={148}
              tag="VÌ SAO DÙNG SSCRATCH?"
              title="Chưa có stack nhân lúc vừa ecall"
              sub="mọi thanh ghi đều của user -> cất tạm a0 vào CSR"
              kind={step <= 1 ? 'link' : 'dim'}
              dim={step > 1}
            />
            <Node
              x={36}
              y={508}
              w={404}
              h={136}
              tag="TẠI SAO EPC += 4?"
              title="Mỗi lệnh RISC-V dài 4 byte"
              sub="sepc trỏ ecall -> +4 để sret chạy lệnh kế"
              kind={step === 3 ? 'focal' : 'dim'}
              dim={step < 3}
            />
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 5 [CÁCH XV6 GIẢI]: sys_*(void), argint/argaddr vs copyin/out */
/* ------------------------------------------------------------------ */
const L0_DISP_STEPS = [
  '1. Vì sao sys_*(void)',
  '2. Đọc giá trị argint',
  '3. Con trỏ copyin/out',
  '4. Ghi trả về a0',
]

function Lab0Xv6DispatchSlide({ step }: { step: number }) {
  const regs = [
    {
      name: 'a0',
      offset: '+112',
      value: step >= 3 ? '0 (giá trị trả về)' : '32 (hoặc địa chỉ ảo user)',
      role: step >= 3 ? 'p->trapframe->a0 = ret' : 'argint(0) / argaddr(0)',
      tone: (step === 1 || step === 2 ? 'accent' : step >= 3 ? 'sage' : 'default') as 'accent' | 'sage' | 'default',
      active: step >= 1,
    },
    { name: 'a1', offset: '+120', value: 'arg 1', role: 'argraw(1)', tone: 'default' as const },
    {
      name: 'a7',
      offset: '+168',
      value: '23 (SYS_trace)',
      role: 'chỉ số syscalls[]',
      tone: (step === 0 ? 'accent' : 'link') as 'accent' | 'link',
      active: step === 0,
    },
    { name: 'epc', offset: '+24', value: 'sepc + 4', role: 'lệnh sau ecall', tone: 'default' as const },
  ]

  const pTop: Pt[] = [
    { x: 450, y: 92 },
    { x: 530, y: 92 },
  ]
  const pDown: Pt[] = [
    { x: 745, y: 154 },
    { x: 745, y: 196 },
  ]
  const pRet: Pt[] = [
    { x: 530, y: 258 },
    { x: 450, y: 258 },
  ]

  return (
    <SlideFrame
      section="lab0"
      phase="xv6"
      title="Cách xv6 đọc tham số: argint()/argaddr() khác gì fetchstr()/copyin()?"
      subtitle="kernel/syscall.c · Tại sao mọi hàm sys_*(void) đều không nhận đối số C"
      step={step}
      steps={4}
      stepLabels={L0_DISP_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="lab0/kernel/syscall.c"
            start="argraw(int n)"
            end="return fetchstr(addr, buf, max);"
            maxLines={50}
            compact
            highlight={
              [
                ['struct proc *p = myproc();', 'return p->trapframe->a0;'],
                ['argint(int n, int *ip)', '*ip = argraw(n);'],
                ['argaddr(int n, uint64 *ip)', 'return fetchstr(addr, buf, max);'],
                ['return p->trapframe->a0;'],
              ][step]
            }
            annotations={{
              'return p->trapframe->a0;': 'đối số ở trapframe, không ở stack nhân',
              'argint(int n, int *ip)': 'đọc thẳng giá trị thanh ghi',
              'return fetchstr(addr, buf, max);': 'dịch bảng trang, cấm deref thẳng',
            }}
          />
        </div>

        <div className="col-span-7 flex flex-col justify-center gap-6" data-visual-pane="true">
          <RegFile title="p->trapframe (cầu nối thanh ghi giữa User và Kernel)" registers={regs} columns={2} />

          <svg viewBox="0 0 980 340" className="h-[340px] w-full">
            <DiagramDefs prefix="dsp" />

            <Elbow points={pTop} tone="accent" prefix="dsp" visible={step >= 1} flow={step === 1} />
            <ArrowLabel x={490} y={66} text="ARGRAW" tone="accent" visible={step >= 1} />
            {step === 1 && <Packet points={pTop} tone="accent" />}

            <Elbow points={pDown} tone="link" prefix="dsp" visible={step >= 2} flow={step === 2} />
            <ArrowLabel x={845} y={175} text="USER VA" tone="link" visible={step >= 2} />
            {step === 2 && <Packet points={pDown} tone="link" />}

            <Elbow points={pRet} tone="sage" prefix="dsp" visible={step >= 3} flow={step === 3} />
            <ArrowLabel x={490} y={234} text="RET -> A0" tone="sage" visible={step >= 3} />
            {step === 3 && <Packet points={pRet} tone="sage" />}

            <Node
              x={20}
              y={30}
              w={430}
              h={124}
              tag="VÌ SAO SYS_*(VOID)?"
              title="Mảng syscalls[] cần chung chữ ký"
              sub="đối số nằm ở trapframe->a0..a5, không ở stack nhân"
              kind={step === 0 ? 'focal' : 'store'}
              active={step === 0}
            />
            <Node
              x={530}
              y={30}
              w={430}
              h={124}
              tag="GIÁ TRỊ THANH GHI"
              title="argint() · argaddr()"
              sub="chỉ đọc số nguyên / địa chỉ từ trapframe"
              kind={step === 1 ? 'focal' : 'link'}
              active={step === 1}
              dim={step < 1}
            />
            <Node
              x={530}
              y={196}
              w={430}
              h={124}
              tag="VÙNG NHỚ QUA CON TRỎ USER"
              title="fetchstr() · copyin() · copyout()"
              sub="tra bảng trang user -> nhân cấm deref thẳng con trỏ"
              kind={step === 2 ? 'focal' : 'default'}
              active={step === 2}
              dim={step < 2}
            />
            <Node
              x={20}
              y={196}
              w={430}
              h={124}
              tag="TRẢ KẾT QUẢ"
              title="p->trapframe->a0 = ret"
              sub="syscalls[num]() trả uint64 rồi ghi lại vào a0"
              kind={step === 3 ? 'sage' : 'dim'}
              active={step === 3}
              dim={step < 3}
            />
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 6 [CÁCH XV6 GIẢI]: Return path prepare_return -> userret     */
/* ------------------------------------------------------------------ */
const L0_RET_STEPS = [
  '1. Tắt ngắt & đặt stvec',
  '2. Lưu kernel_* vào trapframe',
  '3. Xóa SPP & nạp sepc',
  '4. userret đổi satp & sret',
]

function Lab0Xv6ReturnSlide({ step }: { step: number }) {
  const p12: Pt[] = [
    { x: 440, y: 104 },
    { x: 560, y: 104 },
  ]
  const p23: Pt[] = [
    { x: 758, y: 172 },
    { x: 758, y: 268 },
  ]
  const p34: Pt[] = [
    { x: 758, y: 408 },
    { x: 758, y: 500 },
  ]
  const p45: Pt[] = [
    { x: 560, y: 572 },
    { x: 440, y: 572 },
  ]

  return (
    <SlideFrame
      section="lab0"
      phase="xv6"
      title="Chiều quay về User: prepare_return() -> userret -> sret"
      subtitle="kernel/trap.c :: prepare_return() · kernel/trampoline.S :: userret"
      step={step}
      steps={4}
      stepLabels={L0_RET_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="lab0/kernel/trap.c"
            fn="prepare_return"
            compact
            highlight={
              [
                ['intr_off();', 'w_stvec(trampoline_uservec);'],
                [
                  'p->trapframe->kernel_satp = r_satp();',
                  'p->trapframe->kernel_sp = p->kstack + PGSIZE;',
                  'p->trapframe->kernel_trap = (uint64)usertrap;',
                  'p->trapframe->kernel_hartid = r_tp();',
                ],
                ['x &= ~SSTATUS_SPP;', 'x |= SSTATUS_SPIE;', 'w_sepc(p->trapframe->epc);'],
                ['w_sstatus(x);', 'w_sepc(p->trapframe->epc);'],
              ][step]
            }
            annotations={{
              'intr_off();': 'cấm ngắt khi đổi stvec',
              kernel_satp: 'chuẩn bị cho lần trap sau',
              '~SSTATUS_SPP': 'bit 8 = 0 -> hạ về U-mode',
              w_sepc: 'trỏ đúng lệnh sau ecall',
            }}
          />
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full" role="img" aria-labelledby="l0r-t l0r-d">
            <title id="l0r-t">Chiều quay về từ nhân sang không gian người dùng</title>
            <desc id="l0r-d">
              prepare_return tắt ngắt, đặt stvec về uservec, lưu thông tin nhân vào trapframe, xóa SSTATUS_SPP và nạp sepc để userret đổi satp rồi sret.
            </desc>
            <DiagramDefs prefix="ret" />

            <Elbow points={p12} tone="link" prefix="ret" visible={step >= 1} flow={step === 1} />
            <ArrowLabel x={500} y={80} text="BƯỚC 2" tone="link" visible={step >= 1} />
            {step === 1 && <Packet points={p12} tone="link" />}

            <Elbow points={p23} tone="accent" prefix="ret" visible={step >= 2} flow={step === 2} />
            <ArrowLabel x={858} y={220} text="CẤU HÌNH CSR" tone="accent" visible={step >= 2} />
            {step === 2 && <Packet points={p23} tone="accent" />}

            <Elbow points={p34} tone="sage" prefix="ret" visible={step >= 3} flow={step === 3} />
            <ArrowLabel x={858} y={454} text="USER SATP" tone="sage" visible={step >= 3} />

            <Elbow points={p45} tone="sage" prefix="ret" visible={step >= 3} flow={step === 3} />
            <ArrowLabel x={500} y={548} text="SRET -> A0" tone="sage" visible={step >= 3} />
            {step === 3 && <Packet points={[...p34, { x: 758, y: 572 }, ...p45]} tone="sage" />}

            <Node
              x={44}
              y={36}
              w={396}
              h={136}
              tag="1. CHỐNG NGẮT NHẦM"
              title="intr_off() · stvec = uservec"
              sub="đặt đích bẫy về uservec cho lúc ở user"
              kind={step === 0 ? 'focal' : 'store'}
              active={step === 0}
            />
            <Node
              x={560}
              y={36}
              w={396}
              h={136}
              tag="2. CHUẨN BỊ TRAP KẾ"
              title="Lưu kernel_* vào trapframe"
              sub="kernel_satp · kernel_sp · usertrap · hartid"
              kind={step === 1 ? 'link' : 'default'}
              active={step === 1}
              dim={step < 1}
            />
            <Node
              x={560}
              y={268}
              w={396}
              h={140}
              tag="3. SSTATUS & SEPC"
              title="SPP = 0 · SPIE = 1 · sepc = epc"
              sub="chọn hạ về U-mode · bật ngắt · trỏ sau ecall"
              kind={step === 2 ? 'focal' : 'default'}
              active={step === 2}
              dim={step < 2}
            />
            <Node
              x={560}
              y={500}
              w={396}
              h={144}
              tag="4. TRAMPOLINE.S :: USERRET"
              title="Đổi satp user -> ld 31 regs"
              sub="khôi phục a0 = ret cuối cùng rồi sret"
              kind={step === 3 ? 'sage' : 'dim'}
              active={step === 3}
              dim={step < 3}
            />
            <Node
              x={44}
              y={500}
              w={396}
              h={144}
              tag="QUAY VỀ USER SPACE"
              title="Chạy tiếp lệnh ret ở usys.S"
              sub="CPU ở U-mode với kết quả syscall trong a0"
              kind={step === 3 ? 'link' : 'dim'}
              active={step === 3}
              dim={step < 3}
            />
            <Node
              x={44}
              y={268}
              w={396}
              h={140}
              tag="VÌ SAO PHẢI INTR_OFF()?"
              title="Tránh ngắt khi đang ở S-mode"
              sub="stvec đã trỏ uservec -> ngắt lúc này sẽ sai stack"
              kind={step === 0 ? 'link' : 'dim'}
              dim={step > 0}
            />
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 7 [CÁCH MÌNH GIẢI]: Store tracemask in struct proc (3 steps) */
/* ------------------------------------------------------------------ */
const L0_MASK_STEPS = [
  '1. Thêm tracemask vào proc',
  '2. Đọc mask ở sys_trace()',
  '3. Bật bit 5 (SYS_read)',
]

function Lab0SolMaskSlide({ step }: { step: number }) {
  const bits: BitCell[] = [7, 6, 5, 4, 3, 2, 1, 0].map((b) => ({
    bit: b,
    value: step >= 2 && b === 5 ? 1 : 0,
    label: b === 5 ? 'read' : b === 7 ? 'exec' : b === 1 ? 'fork' : b === 2 ? 'exit' : undefined,
    tone: b === 5 && step >= 2 ? 'accent' : 'default',
  }))

  const pFlow: Pt[] = [
    { x: 340, y: 120 },
    { x: 540, y: 120 },
  ]

  return (
    <SlideFrame
      section="lab0"
      phase="solution"
      title="Cách nhóm giải (1): gắn tracemask vào struct proc"
      subtitle="kernel/proc.h · kernel/sysproc.c"
      step={step}
      steps={3}
      stepLabels={L0_MASK_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file={step === 0 ? 'lab0/kernel/proc.h' : 'lab0/kernel/sysproc.c'}
            fn={step >= 1 ? 'sys_trace' : undefined}
            start={step === 0 ? 'struct file *ofile' : undefined}
            end={step === 0 ? '};' : undefined}
            highlight={
              [
                ['uint64 tracemask;'],
                ['argint(0, &mask);'],
                ['myproc()->tracemask = mask;'],
              ][step]
            }
            annotations={{
              'uint64 tracemask;': 'mỗi tiến trình 1 mask riêng',
              'argint(0, &mask);': 'lấy 32 từ trapframe->a0',
            }}
          />
        </div>

        <div className="col-span-7 flex flex-col justify-center gap-8" data-visual-pane="true">
          <svg viewBox="0 0 920 240" className="h-[240px] w-full">
            <DiagramDefs prefix="msk" />
            <Elbow points={pFlow} tone="accent" prefix="msk" visible={step >= 1} flow={step >= 1} />
            <ArrowLabel x={440} y={96} text="MASK = 32" tone="accent" visible={step >= 1} />
            {step >= 1 && <Packet points={pFlow} tone="accent" />}

            <Node
              x={20}
              y={52}
              w={320}
              h={136}
              tag="SYSCALL #23"
              title="sys_trace()"
              sub="argint(0, &mask) -> 32"
              kind={step === 1 ? 'focal' : 'store'}
              active={step === 1}
            />
            <Node
              x={540}
              y={52}
              w={360}
              h={136}
              tag="MYPROC()"
              title="struct proc"
              sub={step >= 2 ? 'p->tracemask = 0b0010_0000' : 'p->tracemask = 0'}
              kind={step === 0 || step === 2 ? 'focal' : 'default'}
              active={step === 0 || step === 2}
            />
          </svg>

          <div className="rounded-[8px] border border-[var(--rule-solid)] bg-[var(--paper-3)] p-6">
            <BitField
              caption="8 bit thấp của p->tracemask (mỗi bit ứng với 1 số hiệu syscall)"
              cells={bits}
              activeBits={step >= 2 ? [5] : []}
              columns={8}
            />
            <div className="mono mt-5 flex items-center justify-between text-[17px] text-[var(--muted)]">
              <span>SYS_read = 5</span>
              <span className="font-semibold text-[var(--accent)]">
                {step >= 2 ? '1 << 5 = 32 -> bật duy nhất bit 5' : 'ban đầu mọi bit đều bằng 0'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 8 [CÁCH MÌNH GIẢI]: syscall_names[] & bitmask print          */
/* ------------------------------------------------------------------ */
const L0_PRINT_STEPS = [
  '1. Đồng bộ syscall_names[]',
  '2. Chạy lấy ret vào a0',
  '3. Lọc (1U << num) & mask',
  '4. Vì sao trace tự in mình',
]

function Lab0SolPrintSlide({ step }: { step: number }) {
  const maskRow: BitCell[] = [23, 15, 5, 1].map((b) => ({
    bit: b,
    value: step === 3 ? 1 : b === 5 ? 1 : 0,
    label: b === 23 ? 'trace' : b === 15 ? 'open' : b === 5 ? 'read' : 'fork',
    tone: (step === 3 && b === 23) || (step < 3 && b === 5) ? 'accent' : 'default',
  }))

  const probeBit = step === 3 ? 23 : 5
  const probeRow: BitCell[] = [23, 15, 5, 1].map((b) => ({
    bit: b,
    value: step >= 2 && b === probeBit ? 1 : 0,
    label: `1U<<${b}`,
    tone: step >= 2 && b === probeBit ? 'sage' : 'default',
  }))

  return (
    <SlideFrame
      section="lab0"
      phase="solution"
      title="Cách nhóm giải (2): đồng bộ syscall_names[] và kiểm tra bitmask"
      subtitle="kernel/syscall.c :: syscall_names[] · syscall()"
      step={step}
      steps={4}
      stepLabels={L0_PRINT_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="lab0/kernel/syscall.c"
            start='[SYS_close]  = "close",'
            maxLines={26}
            compact
            highlight={
              [
                ['[SYS_trace]  = "trace",'],
                ['uint64 ret = syscalls[num]();', 'p->trapframe->a0 = ret;'],
                ['if ((1U << num) & p->tracemask)', 'syscall_names[num]'],
                ['uint64 ret = syscalls[num]();', 'if ((1U << num) & p->tracemask)'],
              ][step]
            }
            annotations={{
              '[SYS_trace]': 'đồng bộ khi thêm syscall Lab 1/2',
              'syscalls[num]()': 'chạy xong mới có ret',
              '(1U << num)': 'AND với p->tracemask',
            }}
          />
        </div>

        <div className="col-span-7 flex flex-col justify-center gap-5" data-visual-pane="true">
          <div className="rounded-[8px] border border-[var(--rule-solid)] bg-[var(--paper-3)] p-5">
            <BitField
              caption={
                step === 3
                  ? 'p->tracemask sau sys_trace(2147483647): mọi bit 0..30 (gồm bit 23) đều = 1'
                  : 'p->tracemask = 32 (4 bit đại diện: trace=23, open=15, read=5, fork=1)'
              }
              cells={maskRow}
              activeBits={step === 3 ? [23] : [5]}
              columns={4}
            />
          </div>

          <div className="rounded-[8px] border border-[var(--rule-solid)] bg-[var(--paper-3)] p-5">
            <BitField
              caption={
                step === 3
                  ? 'Đang kết thúc chính trace() -> 1U << 23 khớp ngay!'
                  : 'Đang kết thúc read() -> 1U << 5'
              }
              cells={probeRow}
              activeBits={step >= 2 ? [probeBit] : []}
              columns={4}
            />
          </div>

          <svg viewBox="0 0 960 220" className="h-[220px] w-full">
            <DiagramDefs prefix="prn" />
            <Node
              x={8}
              y={16}
              w={456}
              h={188}
              tag="ĐỒNG BỘ BẢNG TÊN"
              title="syscall_names[SYS_*] phải đủ"
              sub="thêm syscall Lab 1/2 mà quên -> đọc ngoài mảng / (null)"
              kind={step === 0 ? 'focal' : 'store'}
              active={step === 0}
              dim={step > 0 && step !== 2}
            />
            <Node
              x={496}
              y={16}
              w={456}
              h={188}
              tag="VÌ SAO TRACE TỰ IN CHÍNH NÓ?"
              title="sys_trace() bật bit 23 trước khi về"
              sub="quay lại syscall() -> (1U << 23) & mask khớp -> in 0"
              kind={step === 3 ? 'sage' : step === 1 ? 'link' : 'default'}
              active={step === 3}
              dim={step === 0}
            />
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 9 [CÁCH MÌNH GIẢI]: Lifecycle across exec / kfork / freeproc */
/* ------------------------------------------------------------------ */
const L0_LIFE_STEPS = [
  '1. user/trace gọi trace()',
  '2. exec() giữ nguyên mask',
  '3. kfork() chép sang con',
  '4. freeproc() xóa về 0',
]

function Lab0SolLifecycleSlide({ step }: { step: number }) {
  const codeCfg = [
    { file: 'lab0/user/trace.c', fn: 'main', hl: ['trace(mask);', 'exec(argv[2], &argv[2])'] },
    { file: 'lab0/user/trace.c', fn: 'main', hl: ['exec(argv[2], &argv[2])'] },
    {
      file: 'lab0/kernel/proc.c',
      start: 'np->sz = p->sz;',
      end: 'np->trapframe->a0 = 0;',
      hl: ['np->tracemask=p->tracemask;'],
    },
    { file: 'lab0/kernel/proc.c', start: 'p->xstate = 0;', end: '}', hl: ['p->tracemask = 0;'] },
  ][step]

  return (
    <SlideFrame
      section="lab0"
      phase="solution"
      title="Cách nhóm giải (3): giữ mask qua exec, chép ở kfork, xóa ở freeproc"
      subtitle="user/trace.c · kernel/proc.c"
      step={step}
      steps={4}
      stepLabels={L0_LIFE_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file={codeCfg.file}
            fn={codeCfg.fn}
            start={codeCfg.start}
            end={codeCfg.end}
            highlight={codeCfg.hl}
          />
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 960 680" className="h-full w-full">
            <DiagramDefs prefix="l0l" />

            <TreeBus
              parentX={480}
              parentBottomY={164}
              busY={228}
              children={[{ x: 480, topY: 280, active: step >= 1, tone: 'accent' }]}
            />
            <TreeBus
              parentX={480}
              parentBottomY={412}
              busY={476}
              children={[
                { x: 252, topY: 528, active: step >= 2, tone: 'link' },
                { x: 708, topY: 528, active: step >= 3, tone: 'sage' },
              ]}
            />

            {step === 1 && (
              <Packet points={[{ x: 480, y: 164 }, { x: 480, y: 280 }]} tone="accent" label="giữ 32" />
            )}
            {step === 2 && (
              <Packet
                points={[
                  { x: 480, y: 412 },
                  { x: 480, y: 476 },
                  { x: 252, y: 476 },
                  { x: 252, y: 528 },
                ]}
                tone="link"
                label="copy 32"
              />
            )}
            {step === 3 && (
              <Packet
                points={[
                  { x: 480, y: 412 },
                  { x: 480, y: 476 },
                  { x: 708, y: 476 },
                  { x: 708, y: 528 },
                ]}
                tone="sage"
                label="reset 0"
              />
            )}

            <Node
              x={290}
              y={36}
              w={380}
              h={128}
              tag="USER/TRACE.C"
              title="Tiến trình trace (PID 5)"
              sub="gọi trace(32) -> tracemask = 32"
              kind="focal"
              active={step === 0}
            />
            <Node
              x={290}
              y={280}
              w={380}
              h={132}
              tag="SAU EXEC()"
              title="grep (vẫn là PID 5)"
              sub="đổi bộ nhớ · giữ nguyên tracemask = 32"
              kind={step >= 1 ? 'focal' : 'dim'}
              active={step === 1}
              dim={step < 1}
            />
            <Node
              x={72}
              y={528}
              w={360}
              h={124}
              tag="KFORK()"
              title="Tiến trình con"
              sub="np->tracemask = 32"
              kind={step >= 2 ? 'link' : 'dim'}
              active={step === 2}
              dim={step < 2}
            />
            <Node
              x={528}
              y={528}
              w={360}
              h={124}
              tag="FREEPROC()"
              title="Thu hồi slot proc[]"
              sub="p->tracemask = 0"
              kind={step >= 3 ? 'sage' : 'dim'}
              active={step === 3}
              dim={step < 3}
            />
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 10 [CÁCH MÌNH GIẢI]: user/trace.c & &argv[2] pointer slide   */
/* ------------------------------------------------------------------ */
const L0_USER_STEPS = [
  '1. Đọc mask = atoi(argv[1])',
  '2. Gọi trace(mask)',
  '3. Trượt con trỏ &argv[2]',
  '4. exec() thay ảnh nhớ',
]

function Lab0SolUserprogSlide({ step }: { step: number }) {
  const argvItems = [
    { idx: 0, val: '"trace"', newIdx: null },
    { idx: 1, val: '"32"', newIdx: null },
    { idx: 2, val: '"grep"', newIdx: 'argv[0]' },
    { idx: 3, val: '"hello"', newIdx: 'argv[1]' },
    { idx: 4, val: '"README"', newIdx: 'argv[2]' },
    { idx: 5, val: 'NULL', newIdx: 'argv[3]' },
  ]

  const pMaskDown: Pt[] = [
    { x: 264, y: 230 },
    { x: 264, y: 444 },
  ]
  const pExecRight: Pt[] = [
    { x: 452, y: 528 },
    { x: 548, y: 528 },
  ]

  return (
    <SlideFrame
      section="lab0"
      phase="solution"
      title="Cách nhóm giải (4): chương trình user/trace.c và trượt mảng exec(argv[2], &argv[2])"
      subtitle="user/trace.c · Chuyển đối số sang chương trình đích bằng phép trượt con trỏ"
      step={step}
      steps={4}
      stepLabels={L0_USER_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="lab0/user/trace.c"
            compact
            highlight={
              [
                ['if (argc < 3)', 'int mask = atoi(argv[1]);'],
                ['trace(mask);'],
                ['if (exec(argv[2], &argv[2]) < 0)'],
                ['if (exec(argv[2], &argv[2]) < 0)', 'trace: exec failed'],
              ][step]
            }
            annotations={{
              'atoi(argv[1])': 'chuỗi "32" -> số 32',
              'trace(mask);': 'bật tracemask trên proc',
              '&argv[2]': 'trượt đầu mảng sang "grep"',
            }}
          />
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full" role="img" aria-labelledby="l0u-t l0u-d">
            <title id="l0u-t">Bố cục mảng argv và phép trượt con trỏ &argv[2] trong user/trace.c</title>
            <desc id="l0u-d">
              Minh họa mảng argv của lệnh trace 32 grep hello README được trượt từ chỉ số 2 để trở thành mảng đối số mới của grep khi gọi exec.
            </desc>
            <DiagramDefs prefix="uprog" />

            {/* Command banner */}
            <rect
              x={36}
              y={24}
              width={928}
              height={54}
              rx={6}
              fill={T.paper3}
              stroke={T.ruleSolid}
            />
            <text x={60} y={58} fill={T.accent} fontSize={18} fontWeight={600} fontFamily={FONT.mono}>
              $ trace 32 grep hello README
            </text>
            <text x={940} y={58} fill={T.soft} fontSize={15} fontFamily={FONT.mono} textAnchor="end">
              argc = 5
            </text>

            {/* Contiguous argv[] cells */}
            {argvItems.map((it, i) => {
              const x = 36 + i * 156
              const isMaskCell = i === 1
              const isSliced = i >= 2
              const isDimmed = step >= 2 && !isSliced
              const isFocused = (step === 0 && isMaskCell) || (step >= 2 && isSliced)
              const stroke =
                step === 0 && isMaskCell
                  ? T.accent
                  : step >= 2 && i === 2
                    ? T.accent
                    : step >= 2 && isSliced
                      ? T.link
                      : T.ruleSolid
              const fill =
                step === 0 && isMaskCell
                  ? T.accentTint
                  : step >= 2 && i === 2
                    ? T.accentTint
                    : step >= 2 && isSliced
                      ? T.linkTint
                      : T.paper2

              return (
                <motion.g
                  key={it.idx}
                  animate={{ opacity: isDimmed ? 0.3 : 1 }}
                  transition={{ duration: 0.25 }}
                >
                  <rect
                    x={x}
                    y={108}
                    width={146}
                    height={120}
                    rx={6}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isFocused ? 2 : 1.2}
                  />
                  <text
                    x={x + 73}
                    y={136}
                    fill={T.soft}
                    fontSize={13}
                    fontWeight={600}
                    fontFamily={FONT.mono}
                    textAnchor="middle"
                  >
                    argv[{it.idx}]
                  </text>
                  <text
                    x={x + 73}
                    y={178}
                    fill={T.ink}
                    fontSize={19}
                    fontWeight={600}
                    fontFamily={FONT.mono}
                    textAnchor="middle"
                  >
                    {it.val}
                  </text>
                  {step >= 2 && it.newIdx && (
                    <text
                      x={x + 73}
                      y={212}
                      fill={i === 2 ? T.accent : T.link}
                      fontSize={13}
                      fontWeight={600}
                      fontFamily={FONT.mono}
                      textAnchor="middle"
                    >
                      mới: {it.newIdx}
                    </text>
                  )}
                </motion.g>
              )
            })}

            {/* Slice bracket under argv[2..5] */}
            <motion.g animate={{ opacity: step >= 2 ? 1 : 0.16 }} transition={{ duration: 0.25 }}>
              <rect
                x={348}
                y={258}
                width={616}
                height={76}
                rx={6}
                fill={T.linkTint}
                stroke={T.link}
                strokeDasharray="6 4"
              />
              <text
                x={656}
                y={290}
                fill={T.link}
                fontSize={16}
                fontWeight={600}
                fontFamily={FONT.mono}
                textAnchor="middle"
              >
                exec(argv[2], &argv[2]) -&gt; exec(&quot;grep&quot;, [&quot;grep&quot;, &quot;hello&quot;, &quot;README&quot;, NULL])
              </text>
              <text
                x={656}
                y={318}
                fill={T.muted}
                fontSize={14}
                fontFamily={FONT.mono}
                textAnchor="middle"
              >
                không cần cấp phát hay sao chép mảng mới, chỉ dịch con trỏ sang phần tử số 2
              </text>
            </motion.g>

            {/* Connectors */}
            <Elbow points={pMaskDown} tone="accent" prefix="uprog" visible={step >= 1} flow={step === 1} />
            <ArrowLabel x={264} y={352} text="TRACE(32)" tone="accent" visible={step >= 1} />
            {step === 1 && <Packet points={pMaskDown} tone="accent" />}

            <Elbow points={pExecRight} tone="sage" prefix="uprog" visible={step >= 3} flow={step === 3} />
            <ArrowLabel x={500} y={502} text="EXEC()" tone="sage" visible={step >= 3} />
            {step === 3 && <Packet points={pExecRight} tone="sage" />}

            {/* Process before/after exec */}
            <Node
              x={36}
              y={444}
              w={416}
              h={168}
              tag="TRƯỚC EXEC() · PID 5"
              title="struct proc đang chạy trace"
              sub={step >= 1 ? 'p->tracemask = 32 · bộ nhớ: trace' : 'p->tracemask = 0 · kiểm tra argc < 3'}
              kind={step === 1 ? 'focal' : 'store'}
              active={step === 1}
            />
            <Node
              x={548}
              y={444}
              w={416}
              h={168}
              tag="SAU EXEC() · VẪN PID 5"
              title="Đổi toàn bộ bộ nhớ sang grep"
              sub="giữ nguyên tracemask = 32 · không quay về trace.c"
              kind={step === 3 ? 'sage' : 'dim'}
              active={step === 3}
              dim={step < 3}
            />
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 11 [KIỂM CHỨNG]: Real QEMU Demo (4 steps)                    */
/* ------------------------------------------------------------------ */
const L0_VERIFY_STEPS = [
  '1. Mask = 32 (chỉ read)',
  '2. Vì sao 1023, 965, 453, 0',
  '3. Mask = 2147483647',
  '4. Vì sao trace->0 & exec->3',
]

function Lab0VerifySlide({ step }: { step: number }) {
  const readLines = useMemo(() => getOutput('trace_read.txt').split('\n'), [])
  const allLines = useMemo(() => getOutput('trace_all.txt').split('\n'), [])
  const showAll = step >= 2

  return (
    <SlideFrame
      section="lab0"
      phase="verify"
      title="Kiểm chứng Lab 0 trực tiếp trên QEMU"
      subtitle="Đầu ra chụp từ xv6-riscv biên dịch thật"
      step={step}
      steps={4}
      stepLabels={L0_VERIFY_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-7 min-h-0">
          <Terminal
            title={showAll ? 'trace 2147483647 (31 bit thấp = 1)' : 'trace 32 (chỉ bật bit 5 = SYS_read)'}
            command={
              showAll
                ? 'trace 2147483647 grep hello README'
                : 'trace 32 grep hello README'
            }
            typingKey={showAll ? 'all' : 'read'}
            lines={showAll ? allLines : readLines}
            highlightLine={(l) =>
              showAll && l.includes('trace')
                ? 'sage'
                : l.includes('exec')
                  ? 'link'
                  : l.includes('read')
                    ? 'accent'
                    : null
            }
          />
        </div>

        <div className="col-span-5 flex flex-col justify-center gap-4" data-visual-pane="true">
          {[
            {
              tag: '1. MASK = 32 (1 << 5)',
              body: 'Chỉ in 4 lời gọi read khi grep đọc tệp README: 1023, 965, 453 byte rồi 0 (EOF).',
              on: step === 0,
            },
            {
              tag: '2. VÌ SAO KHÁC 1023, 966, 70, 0 TRONG ĐỀ?',
              body: 'grep.c dùng bộ đệm 1024 byte đọc tối đa 1023 byte/lượt, giữ phần dòng chưa hết rồi đọc tiếp; các khúc sau phụ thuộc đúng độ dài README của repo.',
              on: step === 1,
            },
            {
              tag: '3. MASK = 2147483647 (0x7fffffff)',
              body: 'Mọi syscall từ trace, exec, open, read đến close đều xuất hiện theo đúng trình tự chạy.',
              on: step === 2,
            },
            {
              tag: '4. VÌ SAO TRACE -> 0 VÀ EXEC -> 3?',
              body: 'sys_trace() bật bit 23 trước khi về syscall() nên tự in "trace -> 0"; kexec() trả argc = 3 ("grep", "hello", "README") vào a0.',
              on: step === 3,
            },
          ].map((c) => (
            <motion.div
              key={c.tag}
              animate={{
                borderColor: c.on ? T.accent : T.rule,
                backgroundColor: c.on ? T.accentTint : T.paper2,
                opacity: c.on ? 1 : 0.44,
              }}
              className="rounded-[8px] border px-5 py-4"
            >
              <div className="mono text-xs font-bold text-[var(--accent)]">{c.tag}</div>
              <p className="mt-1.5 text-[17.5px] leading-snug text-[var(--ink)]">{c.body}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 12 [VẤN ĐÁP]: Lab 0 2-tier QA (3 basic + 5 oral = 8 steps)   */
/* ------------------------------------------------------------------ */
export const LAB0_QA: SlideQA[] = [
  {
    tier: 'basic',
    q: 'Tính giá trị mặt nạ để theo dõi đồng thời read (5) và write (16)?',
    a: 'Bit của read là 1 << 5 = 32, bit của write là 1 << 16 = 65536. Gộp hai bit bằng phép OR: 32 | 65536 = 65568. Chạy "trace 65568 <lệnh>" sẽ lọc đúng hai lời gọi này.',
  },
  {
    tier: 'basic',
    q: 'Giải thích bố cục &argv[2] khi gõ "trace 32 grep hello README"?',
    a: 'Mảng gốc gồm argv[0]="trace", argv[1]="32", argv[2]="grep", argv[3]="hello", argv[4]="README", argv[5]=NULL. Truyền &argv[2] trượt con trỏ đầu mảng sang "grep" để tiến trình mới nhận đúng argc = 3.',
  },
  {
    tier: 'basic',
    q: 'Phân biệt fork()/exec() ở user với kfork()/kexec() trong nhân?',
    a: 'fork() và exec() là các stub ở user/usys.S dùng để nạp số hiệu vào a7 rồi gọi ecall. Trong nhánh xv6-riscv này, hàm cài đặt lõi trong nhân mang tiền tố k là kfork() và kexec(), được gọi từ sys_fork() và sys_exec().',
  },
  {
    tier: 'oral',
    q: 'Vì sao phải cộng p->trapframe->epc += 4 trước khi gọi syscall()?',
    a: 'Khi xảy ra ecall, phần cứng lưu địa chỉ của chính lệnh ecall (dài 4 byte) vào sepc. Nếu không cộng 4 trước khi sret, CPU quay về chạy lại đúng lệnh ecall đó và rơi vào vòng lặp bẫy vô hạn.',
  },
  {
    tier: 'oral',
    q: 'Vì sao "trace 2147483647 ..." in cả dòng "syscall trace -> 0" của chính nó?',
    a: 'Hàm syscall() chạy syscalls[SYS_trace]() trước rồi mới kiểm tra (1U << num) & p->tracemask. Lúc sys_trace() trả về 0, nó đã bật sẵn bit 23 trong p->tracemask nên điều kiện in khớp ngay.',
  },
  {
    tier: 'oral',
    q: 'Vì sao nên dùng (1U << num) thay vì (1 << num) khi kiểm tra bitmask?',
    a: 'Hằng 1 là int có dấu 32-bit; dịch trái 1 << 31 chạm bit dấu gây hành vi không xác định (UB) trong C. Dùng 1U << num (unsigned) tránh UB, và có thể dùng 1UL << num nếu vượt 31 syscall.',
  },
  {
    tier: 'oral',
    q: 'Tại sao tiến trình con sinh bởi fork vẫn bị trace còn sh thì không?',
    a: 'Mỗi tiến trình giữ một trường tracemask riêng trong struct proc. Shell (sh) có tracemask = 0 nên không in gì; kfork() chép np->tracemask = p->tracemask sang con, còn freeproc() xóa về 0 khi thu hồi slot.',
  },
  {
    tier: 'oral',
    q: 'Nếu quên cập nhật mảng syscall_names[] khi thêm syscall Lab 1/2 thì sao?',
    a: 'Mảng syscall_names[] sẽ ngắn hơn syscalls[] hoặc chứa con trỏ NULL tại chỉ số mới. Khi trace bắt trúng syscall đó, syscall_names[num] đọc ngoài mảng hoặc truyền NULL vào printk, gây in (null) hoặc rác bộ nhớ.',
  },
]

export const LAB0_QA_LABELS = [
  'Gốc 1: Tính mask',
  'Gốc 2: &argv[2]',
  'Gốc 3: fork vs kfork',
  'VĐ 1: epc += 4',
  'VĐ 2: Tự in trace',
  'VĐ 3: 1U << num',
  'VĐ 4: Con vs sh',
  'VĐ 5: syscall_names',
]

export const LAB0_SLIDES: SlideDef[] = [
  {
    id: 'lab0-problem',
    section: 'lab0',
    phase: 'problem',
    title: 'Bài toán: theo dõi syscall chọn lọc theo từng tiến trình',
    steps: 3,
    stepLabels: L0_PROB_STEPS,
    notes: [
      'Bài toán Lab 0 yêu cầu xây dựng syscall trace(mask) và lệnh user/trace để theo dõi các lời gọi hệ thống của một chương trình bất kỳ.',
      'Ví dụ trace 32 grep hello README chỉ bật bit số 5 (SYS_read), nên chỉ các lệnh read được in kèm giá trị trả về, còn open hay close bị bỏ qua.',
      'Mặt nạ phải cô lập theo từng tiến trình để không ảnh hưởng shell. Chú ý quy ước đặt tên trong nhánh xv6-riscv này: fork/exec là lời gọi ở user, còn hàm lõi trong nhân là kfork/kexec.',
    ],
    qa: [LAB0_QA[0], LAB0_QA[2]],
    Component: Lab0ProblemSlide,
  },
  {
    id: 'lab0-xv6-wiring',
    section: 'lab0',
    phase: 'xv6',
    title: 'Cách xv6 nối 7 tệp từ User space vào Kernel cho một System Call mới',
    steps: 4,
    stepLabels: L0_WIRE_STEPS,
    notes: [
      'Ở phía user, Makefile thêm $U/_trace vào danh sách UPROGS để đóng gói vào fs.img, còn user/user.h khai báo nguyên mẫu int trace(int) cho trình biên dịch C.',
      'Không sửa tay user/usys.S: ta thêm entry("trace") vào user/usys.pl để Perl tự sinh nhãn trace với ba lệnh li a7, SYS_trace; ecall; ret.',
      'Số hiệu SYS_trace = 23 trong kernel/syscall.h là hằng số chung cho cả user và nhân, được dùng để đánh chỉ số trong mảng syscalls[] và syscall_names[] của kernel/syscall.c.',
      'Cuối cùng, hàm thực thi uint64 sys_trace(void) đặt trong kernel/sysproc.c nối vào phần tử syscalls[SYS_trace].',
    ],
    Component: Lab0Xv6WiringSlide,
  },
  {
    id: 'lab0-xv6-ecall',
    section: 'lab0',
    phase: 'xv6',
    title: 'Cách xv6 chuyển từ User mode sang Kernel mode',
    steps: 4,
    stepLabels: L0_ECALL_STEPS,
    notes: [
      'Ở User mode, tiến trình không được tự chạy lệnh đặc quyền như sửa satp hay đọc thiết bị; CPU RISC-V chặn ngay bằng ngoại lệ scause = 2.',
      'Để nhờ nhân phục vụ, stub sinh ra trong user/usys.S nạp số hiệu lời gọi vào thanh ghi a7 (với trace là 23).',
      'Lệnh ecall tạo bẫy phần cứng có kiểm soát, nâng CPU sang Supervisor mode và nhảy thẳng vào uservec trong trampoline.S.',
      'Khi nhân chạy xong, sret hạ quyền về User mode và lệnh ret trả kết quả trong a0 cho chương trình người dùng.',
    ],
    Component: Lab0Xv6EcallSlide,
  },
  {
    id: 'lab0-xv6-trap',
    section: 'lab0',
    phase: 'xv6',
    title: 'Cách xv6 lưu thanh ghi qua sscratch -> TRAPFRAME rồi vào usertrap()',
    steps: 4,
    stepLabels: L0_TRAP_STEPS,
    notes: [
      'Ngay khoảnh khắc ecall nhảy vào uservec, sp và satp vẫn là của tiến trình user nên nhân chưa dùng được stack nhân. uservec phải cất tạm a0 vào thanh ghi CSR sscratch rồi mượn a0 nạp địa chỉ TRAPFRAME.',
      'Nhờ a0 trỏ tới TRAPFRAME, uservec dùng loạt lệnh sd cất đủ 31 thanh ghi người dùng, sau đó đọc lại a0 gốc từ sscratch ghi vào offset 112(a0).',
      'Tiếp theo uservec nạp kernel_sp, kernel_hartid, địa chỉ usertrap(), chạy sfence.vma và ghi satp sang bảng trang nhân rồi nhảy jalr t0 vào usertrap().',
      'Trong usertrap(), nhân kiểm tra r_scause() == 8, cộng p->trapframe->epc += 4 để tránh lặp ecall, bật ngắt bằng intr_on() rồi gọi syscall().',
    ],
    qa: [LAB0_QA[3]],
    Component: Lab0Xv6TrapSlide,
  },
  {
    id: 'lab0-xv6-dispatch',
    section: 'lab0',
    phase: 'xv6',
    title: 'Cách xv6 đọc tham số: argint()/argaddr() khác gì fetchstr()/copyin()?',
    steps: 4,
    stepLabels: L0_DISP_STEPS,
    notes: [
      'Mọi hàm sys_*(void) đều không nhận đối số C vì tham số user nằm trong p->trapframe->a0..a5 chứ không ở stack nhân, đồng thời mảng con trỏ hàm uint64 (*syscalls[])(void) cần một chữ ký thống nhất.',
      'Khi tham số là số nguyên hoặc giá trị địa chỉ trong thanh ghi, nhân dùng argint() hoặc argaddr() gọi xuống argraw() để lấy thẳng từ trapframe.',
      'Khi tham số là con trỏ trỏ tới chuỗi hay struct trong vùng nhớ ảo user, nhân tuyệt đối không giải tham chiếu thẳng mà phải đi qua fetchstr(), copyin(), copyout() để dịch theo bảng trang user và kiểm tra biên.',
      'Kết quả uint64 trả về từ syscalls[num]() được gán vào p->trapframe->a0 để truyền ngược về user space.',
    ],
    Component: Lab0Xv6DispatchSlide,
  },
  {
    id: 'lab0-xv6-return',
    section: 'lab0',
    phase: 'xv6',
    title: 'Chiều quay về User: prepare_return() -> userret -> sret',
    steps: 4,
    stepLabels: L0_RET_STEPS,
    notes: [
      'Trước khi rời nhân, prepare_return() tắt ngắt bằng intr_off() và đặt lại stvec trỏ vào uservec trong trampoline để chuẩn bị hứng bẫy từ U-mode.',
      'Nhân ghi sẵn kernel_satp, kernel_sp, địa chỉ usertrap và hartid vào p->trapframe để lần bẫy tiếp theo uservec có đủ thông tin chuyển vào nhân.',
      'Tiếp đó xóa bit SSTATUS_SPP về 0 (chọn hạ về U-mode), bật SSTATUS_SPIE để mở lại ngắt khi sang user, và nạp p->trapframe->epc vào sepc.',
      'Cuối cùng userret trong trampoline.S đổi satp về bảng trang user, khôi phục đủ 31 thanh ghi (với a0 chứa giá trị trả về) rồi thực thi sret quay về lệnh ret sau ecall.',
    ],
    Component: Lab0Xv6ReturnSlide,
  },
  {
    id: 'lab0-sol-mask',
    section: 'lab0',
    phase: 'solution',
    title: 'Cách nhóm giải (1): gắn tracemask vào struct proc',
    steps: 3,
    stepLabels: L0_MASK_STEPS,
    notes: [
      'Nhóm thêm trường uint64 tracemask vào cuối struct proc trong kernel/proc.h để mỗi tiến trình giữ một mặt nạ bit độc lập.',
      'Trong kernel/sysproc.c, hàm sys_trace() đọc đối số thứ nhất từ p->trapframe->a0 bằng argint(0, &mask).',
      'Gán myproc()->tracemask = mask: với trace(32), bit số 5 ứng với SYS_read bật lên 1 trong khi các bit khác vẫn bằng 0.',
    ],
    Component: Lab0SolMaskSlide,
  },
  {
    id: 'lab0-sol-print',
    section: 'lab0',
    phase: 'solution',
    title: 'Cách nhóm giải (2): đồng bộ syscall_names[] và kiểm tra bitmask',
    steps: 4,
    stepLabels: L0_PRINT_STEPS,
    notes: [
      'Nhóm bổ sung bảng tên syscall_names[] đánh chỉ số [SYS_*] trong kernel/syscall.c. Bảng này bắt buộc phải cập nhật đồng bộ mỗi khi thêm syscall mới ở Lab 1 và Lab 2 để không đọc ngoài mảng hoặc in (null).',
      'Trong syscall(), nhóm chạy uint64 ret = syscalls[num]() trước và lưu p->trapframe->a0 = ret để không làm thay đổi hành vi trả giá trị.',
      'Sau đó kiểm tra (1U << num) & p->tracemask: khớp bit thì in "syscall <tên> -> <ret>" bằng syscall_names[num], dùng 1U để tránh hành vi không xác định khi dịch bit dấu.',
      'Vì kiểm tra diễn ra sau khi syscalls[num]() chạy xong, lệnh trace 2147483647 tự bật bit 23 ngay trong sys_trace() nên khi quay lại syscall() sẽ in luôn dòng "syscall trace -> 0" của chính nó.',
    ],
    qa: [LAB0_QA[4], LAB0_QA[5], LAB0_QA[7]],
    Component: Lab0SolPrintSlide,
  },
  {
    id: 'lab0-sol-lifecycle',
    section: 'lab0',
    phase: 'solution',
    title: 'Cách nhóm giải (3): giữ mask qua exec, chép ở kfork, xóa ở freeproc',
    steps: 4,
    stepLabels: L0_LIFE_STEPS,
    notes: [
      'Chương trình user/trace.c gọi trace(mask) ngay trước khi gọi exec(argv[2], &argv[2]).',
      'kexec() chỉ thay ảnh bộ nhớ người dùng bằng grep nhưng giữ nguyên struct proc, nên tracemask vẫn còn nguyên.',
      'Trong kfork(), dòng np->tracemask=p->tracemask truyền mặt nạ xuống mọi tiến trình con.',
      'Trong freeproc(), gán p->tracemask = 0 để khi slot proc[] được tái dùng cho tiến trình mới không bị in nhầm.',
    ],
    qa: [LAB0_QA[6]],
    Component: Lab0SolLifecycleSlide,
  },
  {
    id: 'lab0-sol-userprog',
    section: 'lab0',
    phase: 'solution',
    title: 'Cách nhóm giải (4): chương trình user/trace.c và trượt mảng exec(argv[2], &argv[2])',
    steps: 4,
    stepLabels: L0_USER_STEPS,
    notes: [
      'Hàm main() trong user/trace.c kiểm tra argc < 3 để tránh thiếu đối số, rồi chuyển chuỗi argv[1] thành số nguyên mask bằng atoi(argv[1]).',
      'Gọi trace(mask) để ghi mặt nạ vào struct proc của tiến trình hiện tại trước khi chạy chương trình đích.',
      'Truyền argv[2] làm đường dẫn thực thi và &argv[2] làm mảng đối số mới: phép trượt con trỏ biến "grep" thành argv[0], "hello" thành argv[1] và "README" thành argv[2] mà không cần sao chép mảng.',
      'exec() thay toàn bộ không gian nhớ user bằng mã của grep nhưng giữ nguyên struct proc và tracemask; nếu thành công sẽ không bao giờ quay lại dòng báo lỗi phía sau.',
    ],
    qa: [LAB0_QA[1]],
    Component: Lab0SolUserprogSlide,
  },
  {
    id: 'lab0-verify',
    section: 'lab0',
    phase: 'verify',
    title: 'Kiểm chứng Lab 0 trực tiếp trên QEMU',
    steps: 4,
    stepLabels: L0_VERIFY_STEPS,
    notes: [
      'Chạy trace 32 grep hello README trên QEMU thật: màn hình in đúng 4 lệnh read với số byte 1023, 965, 453 và 0 ở cuối tệp.',
      'Vì sao các số 1023, 965, 453, 0 khác ví dụ 1023, 966, 70, 0 trong đề? Do grep.c dùng bộ đệm 1024 byte đọc tối đa 1023 byte mỗi lượt, giữ lại phần dòng chưa hết rồi đọc tiếp tới EOF; các khúc sau phụ thuộc đúng độ dài tệp README trong repo này.',
      'Chạy trace 2147483647 grep hello README: tất cả 31 bit thấp đều bật nên hiện đầy đủ chuỗi trace, exec, open, read, close.',
      'Hai dòng đầu đáng chú ý: "syscall trace -> 0" xuất hiện vì sys_trace() đã bật bit 23 trước khi thoát syscall(), còn "syscall exec -> 3" chính là argc = 3 do kexec() trả về trong a0.',
    ],
    Component: Lab0VerifySlide,
  },
  {
    id: 'lab0-qa',
    section: 'lab0',
    phase: 'qa',
    title: 'Câu hỏi vấn đáp trọng tâm Lab 0',
    steps: LAB0_QA.length,
    stepLabels: LAB0_QA_LABELS,
    notes: LAB0_QA.map((q) => `${q.q} ${q.a}`),
    qa: LAB0_QA,
    Component: ({ step }) => (
      <QASlide
        section="lab0"
        title="Câu hỏi vấn đáp trọng tâm Lab 0"
        subtitle="System call · Trapframe · Bitmask (3 khái niệm gốc · 5 câu vấn đáp)"
        items={LAB0_QA}
        step={step}
        stepLabels={LAB0_QA_LABELS}
      />
    ),
  },
]
