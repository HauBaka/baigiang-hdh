import { motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { CodePanel } from '@/code/CodePanel'
import CountUp from '@/components/reactbits/CountUp'
import DecryptedText from '@/components/reactbits/DecryptedText'
import { useDeckStore } from '@/deck/deckStore'
import { SlideFrame } from '@/deck/SlideFrame'
import { ArrowLabel } from '@/diagram/ArrowLabel'
import { BitField, type BitCell } from '@/diagram/BitField'
import { Elbow, type Pt } from '@/diagram/Elbow'
import { ActivationBar, LifelineColumns, SeqMessage } from '@/diagram/Lifeline'
import { MemGrid, type PageCellState } from '@/diagram/MemGrid'
import { Node } from '@/diagram/Node'
import { Packet } from '@/diagram/Packet'
import { DiagramDefs, FONT, T } from '@/diagram/tokens'
import { TreeBus } from '@/diagram/Tree'
import { decodePte, formatHex, splitSv39 } from '@/lib/xv6Math'
import { QASlide } from '../QASlide'
import type { SlideDef, SlideQA } from '../types'

/* ------------------------------------------------------------------ */
/* Slide 1 [BÀI TOÁN]: Virtual memory isolation & 3 Lab 2 tasks       */
/* ------------------------------------------------------------------ */
const L2_PROB_STEPS = ['1. Trùng địa chỉ 0x1000', '2. Tách khung vật lý', '3. Ba nhiệm vụ Lab 2']

function Lab2VmProblemSlide({ step }: { step: number }) {
  const pA1: Pt[] = [
    { x: 470, y: 142 },
    { x: 585, y: 142 },
    { x: 585, y: 204 },
    { x: 700, y: 204 },
  ]
  const pB1: Pt[] = [
    { x: 470, y: 338 },
    { x: 585, y: 338 },
    { x: 585, y: 276 },
    { x: 700, y: 276 },
  ]
  const pA2: Pt[] = [
    { x: 1080, y: 204 },
    { x: 1196, y: 204 },
    { x: 1196, y: 142 },
    { x: 1320, y: 142 },
  ]
  const pB2: Pt[] = [
    { x: 1080, y: 276 },
    { x: 1196, y: 276 },
    { x: 1196, y: 338 },
    { x: 1320, y: 338 },
  ]

  const tasks = [
    {
      tag: 'TASK 1 · KALLOC.C',
      name: 'free_ram',
      desc: 'Đếm trang trống trên freelist',
      color: T.accent,
      bg: T.accentTint,
    },
    {
      tag: 'TASK 2 · VM.C & EXEC.C',
      name: 'vmprint & printpgtbl',
      desc: 'In cây 3 tầng sau exec không phá lệnh khác',
      color: T.link,
      bg: T.linkTint,
    },
    {
      tag: 'TASK 3 · SYSPROC.C',
      name: 'pgaccess',
      desc: 'Quét và xóa bit PTE_A kèm sfence_vma()',
      color: T.sage,
      bg: T.sageTint,
    },
  ]

  return (
    <SlideFrame
      section="lab2"
      phase="problem"
      title="Bài toán: cô lập bộ nhớ ảo và ba nhiệm vụ Lab 2"
      subtitle="Cùng địa chỉ ảo 0x1000, khác khung RAM vật lý"
      step={step}
      steps={3}
      stepLabels={L2_PROB_STEPS}
    >
      <svg viewBox="0 0 1800 720" className="h-full w-full" role="img" aria-labelledby="l2p-t l2p-d">
        <title id="l2p-t">Bài toán cô lập bộ nhớ ảo trong xv6 và ba nhiệm vụ Lab 2</title>
        <desc id="l2p-d">
          Hai tiến trình echo và grep cùng đọc địa chỉ ảo 0x1000 nhưng bảng trang Sv39 ánh xạ sang hai khung vật lý khác nhau, giới thiệu ba nhiệm vụ free_ram, vmprint và pgaccess.
        </desc>
        <DiagramDefs prefix="l2p" />

        {/* Connectors drawn before nodes */}
        <Elbow points={pA1} tone="accent" prefix="l2p" visible flow={step === 0 || step === 1} />
        <ArrowLabel x={534} y={118} text="VA 0X1000" tone="accent" visible />

        <Elbow points={pB1} tone="link" prefix="l2p" visible flow={step === 0 || step === 1} />
        <ArrowLabel x={534} y={362} text="VA 0X1000" tone="link" visible />

        <Elbow points={pA2} tone="sage" prefix="l2p" visible={step >= 1} flow={step === 1} />
        <ArrowLabel x={1232} y={118} text="PA 0X87F23000" tone="sage" visible={step >= 1} />

        <Elbow points={pB2} tone="link" prefix="l2p" visible={step >= 1} flow={step === 1} />
        <ArrowLabel x={1232} y={362} text="PA 0X87F45000" tone="link" visible={step >= 1} />

        {step === 0 && (
          <>
            <Packet points={pA1} tone="accent" />
            <Packet points={pB1} tone="link" delay={0.12} />
          </>
        )}
        {step === 1 && (
          <>
            <Packet points={[...pA1, ...pA2]} tone="sage" />
            <Packet points={[...pB1, ...pB2]} tone="link" delay={0.14} />
          </>
        )}

        {/* 5 spacious boxes */}
        <Node
          x={90}
          y={72}
          w={380}
          h={140}
          tag="TIẾN TRÌNH A"
          title="echo (PID 5)"
          sub="đọc VA 0x00001000"
          kind="focal"
          active={step === 0}
        />
        <Node
          x={90}
          y={268}
          w={380}
          h={140}
          tag="TIẾN TRÌNH B"
          title="grep (PID 6)"
          sub="đọc VA 0x00001000"
          kind="link"
          active={step === 0}
        />

        <Node
          x={700}
          y={156}
          w={380}
          h={168}
          tag="MMU · RISC-V SV39"
          title="Bảng trang riêng (satp)"
          sub="dịch 3 tầng, chặn truy cập chéo"
          kind={step === 1 ? 'focal' : 'store'}
          active={step === 1}
        />

        <Node
          x={1320}
          y={72}
          w={390}
          h={140}
          tag="RAM VẬT LÝ"
          title="Khung 0x87f23000"
          sub="dữ liệu riêng của echo"
          kind={step >= 1 ? 'sage' : 'dim'}
          active={step === 1}
          dim={step < 1}
        />
        <Node
          x={1320}
          y={268}
          w={390}
          h={140}
          tag="RAM VẬT LÝ"
          title="Khung 0x87f45000"
          sub="dữ liệu riêng của grep"
          kind={step >= 1 ? 'link' : 'dim'}
          active={step === 1}
          dim={step < 1}
        />

        {/* Unified Lab 2 roadmap band (6th visual block) */}
        <line
          x1={90}
          y1={462}
          x2={1710}
          y2={462}
          stroke={T.ruleSolid}
          strokeDasharray="6 5"
          strokeWidth={1.2}
        />
        <rect x={680} y={448} width={440} height={28} rx={4} fill={T.paper} />
        <text
          x={900}
          y={467}
          fill={step === 2 ? T.accent : T.soft}
          fontSize={13.5}
          fontWeight={600}
          fontFamily={FONT.mono}
          textAnchor="middle"
          letterSpacing="0.1em"
        >
          BA NHIỆM VỤ LAB 2 TRÊN BỘ NHỚ XV6
        </text>

        <motion.g animate={{ opacity: step >= 2 ? 1 : 0.28 }} transition={{ duration: 0.25 }}>
          <rect
            x={90}
            y={500}
            width={1620}
            height={176}
            rx={8}
            fill={T.paper3}
            stroke={step === 2 ? T.accent : T.ruleSolid}
            strokeWidth={step === 2 ? 1.8 : 1.2}
          />
          {tasks.map((t, idx) => {
            const x0 = 114 + idx * 536
            return (
              <g key={t.name}>
                <rect
                  x={x0}
                  y={522}
                  width={500}
                  height={132}
                  rx={6}
                  fill={step === 2 ? t.bg : T.paper2}
                  stroke={step === 2 ? t.color : T.rule}
                  strokeWidth={1.3}
                />
                <text
                  x={x0 + 22}
                  y={554}
                  fill={t.color}
                  fontSize={12.5}
                  fontWeight={600}
                  fontFamily={FONT.mono}
                  letterSpacing="0.08em"
                >
                  {t.tag}
                </text>
                <text
                  x={x0 + 22}
                  y={594}
                  fill={T.ink}
                  fontSize={22}
                  fontWeight={600}
                  fontFamily={FONT.sans}
                >
                  {t.name}
                </text>
                <text
                  x={x0 + 22}
                  y={630}
                  fill={T.muted}
                  fontSize={15}
                  fontFamily={FONT.sans}
                >
                  {t.desc}
                </text>
              </g>
            )
          })}
        </motion.g>
      </svg>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 2 [CÁCH XV6 GIẢI]: 3-level Sv39 walk()                       */
/* ------------------------------------------------------------------ */
const L2_SV39_STEPS = [
  '1. Tách VA 39 bit',
  '2. Tra tầng L2[255]',
  '3. Tra tầng L1[511]',
  '4. Trả PTE L0[510]',
  '5. Ghép PA + Offset',
]

function Lab2Xv6Sv39Slide({ step }: { step: number }) {
  const parts = useMemo(() => splitSv39(0x3fffffe000n), [])

  const segs = [
    { x: 36, w: 210, bits: '38..30 (9b)', label: 'L2', val: String(parts.l2), active: step === 0 || step === 1 },
    { x: 262, w: 210, bits: '29..21 (9b)', label: 'L1', val: String(parts.l1), active: step === 0 || step === 2 },
    { x: 488, w: 210, bits: '20..12 (9b)', label: 'L0', val: String(parts.l0), active: step === 0 || step === 3 },
    { x: 714, w: 250, bits: '11..0 (12b)', label: 'Offset', val: '0x000', active: step === 0 || step === 4 },
  ]

  const dropL2: Pt[] = [
    { x: 141, y: 152 },
    { x: 141, y: 248 },
  ]
  const dropL1: Pt[] = [
    { x: 418, y: 152 },
    { x: 418, y: 248 },
  ]
  const dropL0: Pt[] = [
    { x: 593, y: 152 },
    { x: 593, y: 198 },
    { x: 826, y: 198 },
    { x: 826, y: 248 },
  ]
  const linkL2L1: Pt[] = [
    { x: 312, y: 324 },
    { x: 362, y: 324 },
  ]
  const linkL1L0: Pt[] = [
    { x: 638, y: 324 },
    { x: 688, y: 324 },
  ]
  const toPa: Pt[] = [
    { x: 826, y: 400 },
    { x: 826, y: 454 },
    { x: 500, y: 454 },
    { x: 500, y: 508 },
  ]

  return (
    <SlideFrame
      section="lab2"
      phase="xv6"
      title="Cách xv6 dịch địa chỉ ảo 3 tầng Sv39 trong walk()"
      subtitle="kernel/vm.c :: walk() · Ví dụ TRAPFRAME = 0x3fffffe000"
      step={step}
      steps={5}
      stepLabels={L2_SV39_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="kernel/vm.c"
            fn="walk"
            compact
            highlight={
              [
                ['if (va >= MAXVA)'],
                ['for (int level = 2; level > 0; level--)', 'pte_t *pte = &pagetable[PX(level, va)];'],
                ['if (*pte & PTE_V)', 'pagetable = (pagetable_t)PTE2PA(*pte);'],
                ['return &pagetable[PX(0, va)];'],
                ['pagetable = (pagetable_t)PTE2PA(*pte);', 'return &pagetable[PX(0, va)];'],
              ][step]
            }
            annotations={{
              'va >= MAXVA': 'giới hạn 38 bit',
              'PX(level, va)': 'tách chỉ số 9 bit',
              'PTE2PA(*pte)': 'địa chỉ bảng con',
              'PX(0, va)': 'trả về PTE lá',
            }}
          />
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full" role="img" aria-labelledby="l2sv-t">
            <title id="l2sv-t">Luồng dịch địa chỉ ảo 3 tầng Sv39 từ TRAPFRAME tới địa chỉ vật lý</title>
            <DiagramDefs prefix="sv39" />

            {/* VA header */}
            <text x={36} y={32} fill={T.soft} fontSize={13.5} fontWeight={600} fontFamily={FONT.mono} letterSpacing="0.08em">
              TRAPFRAME VA = 0X3FFFFFE000 (TÁCH 9 + 9 + 9 + 12 BIT)
            </text>

            {/* 4 VA bit segments */}
            {segs.map((s) => (
              <g key={s.label}>
                <rect
                  x={s.x}
                  y={48}
                  width={s.w}
                  height={104}
                  rx={6}
                  fill={s.active ? T.accentTint : T.paper2}
                  stroke={s.active ? T.accent : T.ruleSolid}
                  strokeWidth={s.active ? 2 : 1.2}
                />
                <text
                  x={s.x + s.w / 2}
                  y={74}
                  fill={s.active ? T.accent : T.soft}
                  fontSize={12.5}
                  fontWeight={600}
                  fontFamily={FONT.mono}
                  textAnchor="middle"
                >
                  {s.bits}
                </text>
                <text
                  x={s.x + s.w / 2}
                  y={109}
                  fill={T.ink}
                  fontSize={24}
                  fontWeight={700}
                  fontFamily={FONT.mono}
                  textAnchor="middle"
                >
                  {s.val}
                </text>
                <text
                  x={s.x + s.w / 2}
                  y={136}
                  fill={T.muted}
                  fontSize={13}
                  fontFamily={FONT.sans}
                  textAnchor="middle"
                >
                  {s.label}
                </text>
              </g>
            ))}

            {/* Connectors before nodes */}
            <Elbow points={dropL2} tone="accent" prefix="sv39" visible={step >= 1} flow={step === 1} />
            <Elbow points={dropL1} tone="accent" prefix="sv39" visible={step >= 2} flow={step === 2} />
            <Elbow points={dropL0} tone="link" prefix="sv39" visible={step >= 3} flow={step === 3} />

            <Elbow points={linkL2L1} tone="accent" prefix="sv39" visible={step >= 2} flow={step === 2} />
            <Elbow points={linkL1L0} tone="link" prefix="sv39" visible={step >= 3} flow={step === 3} />

            <Elbow points={toPa} tone="sage" prefix="sv39" visible={step >= 4} flow={step === 4} />
            <ArrowLabel x={663} y={454} text="PTE2PA(0X21FC7007) + 0X000" tone="sage" visible={step >= 4} />

            {step === 1 && <Packet points={dropL2} tone="accent" />}
            {step === 2 && <Packet points={linkL2L1} tone="accent" />}
            {step === 3 && <Packet points={linkL1L0} tone="link" />}
            {step === 4 && <Packet points={toPa} tone="sage" />}

            {/* 3 Page-Table Level Nodes */}
            <Node
              x={36}
              y={248}
              w={276}
              h={152}
              tag="ROOT L2"
              title="0x87f20000"
              sub="[255] -> 0x87f1d000"
              kind={step === 1 ? 'focal' : 'store'}
              active={step === 1}
              dim={step < 1}
            />
            <Node
              x={362}
              y={248}
              w={276}
              h={152}
              tag="TẦNG L1"
              title="0x87f1d000"
              sub="[511] -> 0x87f1f000"
              kind={step === 2 ? 'focal' : 'store'}
              active={step === 2}
              dim={step < 2}
            />
            <Node
              x={688}
              y={248}
              w={276}
              h={152}
              tag="TẦNG L0"
              title="0x87f1f000"
              sub="[510] -> 0x21fc7007"
              kind={step === 3 ? 'link' : 'store'}
              active={step === 3}
              dim={step < 3}
            />

            {/* Final Physical Address Node */}
            <Node
              x={180}
              y={508}
              w={640}
              h={140}
              tag="ĐỊA CHỈ VẬT LÝ CUỐI"
              title="PA = 0x87f1c000 (Offset +0x000)"
              sub="khung RAM thật chứa p->trapframe của echo"
              kind={step === 4 ? 'sage' : 'dim'}
              active={step === 4}
              dim={step < 4}
            />
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 3 [CÁCH XV6 GIẢI]: 64-bit PTE & Process Address Space        */
/* ------------------------------------------------------------------ */
const L2_LAYOUT_STEPS = [
  '1. Cờ quyền PTE',
  '2. Dịch bit PA2PTE',
  '3. Vùng user thấp',
  '4. Vùng đặc biệt đỉnh',
]

function Lab2Xv6LayoutSlide({ step }: { step: number }) {
  const bands = [
    {
      va: 'MAXVA - 4KB',
      name: 'TRAMPOLINE',
      flags: 'V R X',
      note: 'chỉ S-mode · cùng VA ở user và kernel',
      tone: 'accent' as const,
      on: step === 3,
    },
    {
      va: 'TRAMPOLINE - 4KB',
      name: 'TRAPFRAME',
      flags: 'V R W',
      note: 'chỉ S-mode · lưu 31 thanh ghi tiến trình',
      tone: 'accent' as const,
      on: step === 3,
    },
    {
      va: 'sz -> tăng lên',
      name: 'Heap (sbrk / sbrklazy)',
      flags: 'V R W U',
      note: 'mở rộng động theo nhu cầu cấp phát',
      tone: 'link' as const,
      on: step === 2,
    },
    {
      va: '0x3000',
      name: 'User Stack (1 trang)',
      flags: 'V R W U',
      note: 'chứa argv và biến cục bộ',
      tone: 'link' as const,
      on: step === 2,
    },
    {
      va: '0x2000',
      name: 'Guard Page (uvmclear)',
      flags: 'V R W',
      note: 'xóa U=0 để chặn tràn stack',
      tone: 'red' as const,
      on: step === 2 || step === 3,
    },
    {
      va: '0x0000 .. 0x1000',
      name: 'Text & Data / BSS',
      flags: 'V R X U · V R W U',
      note: 'mã máy chỉ đọc/thực thi · dữ liệu đọc/ghi',
      tone: 'sage' as const,
      on: step === 2,
    },
  ]

  const toneStyle = (tone: 'accent' | 'link' | 'red' | 'sage', on: boolean) => {
    if (!on) return { border: T.rule, bg: T.paper2, color: T.muted }
    if (tone === 'accent') return { border: T.accent, bg: T.accentTint, color: T.accent }
    if (tone === 'link') return { border: T.link, bg: T.linkTint, color: T.link }
    if (tone === 'red') return { border: T.red, bg: T.redTint, color: T.red }
    return { border: T.sage, bg: T.sageTint, color: T.sage }
  }

  return (
    <SlideFrame
      section="lab2"
      phase="xv6"
      title="Cấu trúc 64-bit PTE và bản đồ bộ nhớ tiến trình"
      subtitle="kernel/riscv.h · kernel/memlayout.h"
      step={step}
      steps={4}
      stepLabels={L2_LAYOUT_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="kernel/riscv.h"
            start="#define PTE_V"
            end="#define PTE_FLAGS"
            highlight={
              [
                ['#define PTE_V', '#define PTE_R', '#define PTE_W', '#define PTE_X', '#define PTE_U', '#define PTE_A'],
                ['#define PA2PTE(pa)', '#define PTE2PA(pte)', '#define PTE_FLAGS(pte)'],
                ['#define PTE_R', '#define PTE_W', '#define PTE_X', '#define PTE_U'],
                ['#define PTE_V', '#define PTE_U'],
              ][step]
            }
            annotations={{
              PTE_U: '0 -> chỉ kernel truy cập',
              PTE_A: 'CPU bật khi truy cập',
              'PA2PTE(pa)': 'bỏ 12 bit offset, dịch vào bit 10',
            }}
          />
        </div>

        <div className="col-span-7 flex min-h-0 flex-col justify-between gap-5" data-visual-pane="true">
          {/* Top panel: Proportional 64-bit PTE bar */}
          <div className="rounded-[8px] border border-[var(--rule-solid)] bg-[var(--paper-3)] p-5">
            <div className="mono mb-3 flex items-center justify-between text-xs uppercase tracking-widest text-[var(--soft)]">
              <span>Định dạng mục bảng trang 64-bit PTE (Sv39)</span>
              <span className="text-[var(--accent)]">
                {step === 1 ? 'PA = (pte >> 10) << 12' : '8 bit thấp: D A G U X W R V'}
              </span>
            </div>

            <div className="grid grid-cols-12 gap-2">
              <div className="col-span-2 flex flex-col items-center justify-center rounded-[6px] border border-[var(--rule)] bg-[var(--paper-2)] py-3">
                <span className="mono text-[11px] text-[var(--soft)]">63..54</span>
                <span className="mono mt-1 text-[15px] font-semibold text-[var(--muted)]">Dự trữ</span>
              </div>
              <motion.div
                animate={{
                  borderColor: step === 1 ? T.accent : T.ruleSolid,
                  backgroundColor: step === 1 ? T.accentTint : T.paper2,
                }}
                className="col-span-6 flex flex-col items-center justify-center rounded-[6px] border py-3"
              >
                <span className="mono text-[11px] text-[var(--soft)]">53..10 (44 bit)</span>
                <span className="mono mt-1 text-[16px] font-bold text-[var(--ink)]">
                  PPN (Số khung trang vật lý)
                </span>
              </motion.div>
              <div className="col-span-1 flex flex-col items-center justify-center rounded-[6px] border border-[var(--rule)] bg-[var(--paper-2)] py-3">
                <span className="mono text-[11px] text-[var(--soft)]">9..8</span>
                <span className="mono mt-1 text-[14px] text-[var(--muted)]">RSW</span>
              </div>
              <motion.div
                animate={{
                  borderColor: step === 0 ? T.accent : T.link,
                  backgroundColor: step === 0 ? T.accentTint : T.linkTint,
                }}
                className="col-span-3 flex flex-col items-center justify-center rounded-[6px] border py-3"
              >
                <span className="mono text-[11px] text-[var(--soft)]">7..0 (8 bit cờ)</span>
                <span className="mono mt-1 text-[15px] font-bold text-[var(--ink)]">
                  D A G U X W R V
                </span>
              </motion.div>
            </div>
          </div>

          {/* Bottom panel: 6-band address space column */}
          <div className="flex flex-1 flex-col justify-between rounded-[8px] border border-[var(--rule-solid)] bg-[var(--paper-3)] p-5">
            <div className="mono mb-2.5 flex items-center justify-between text-xs uppercase tracking-widest text-[var(--soft)]">
              <span>Không gian địa chỉ ảo tiến trình (MAXVA = 2^38)</span>
              <span>Từ cao xuống thấp</span>
            </div>

            <div className="flex flex-1 flex-col justify-between gap-2">
              {bands.map((b) => {
                const st = toneStyle(b.tone, b.on)
                return (
                  <motion.div
                    key={b.name}
                    animate={{
                      borderColor: st.border,
                      backgroundColor: st.bg,
                      opacity: step >= 2 ? (b.on ? 1 : 0.48) : 0.85,
                    }}
                    transition={{ duration: 0.22 }}
                    className="grid grid-cols-12 items-center gap-3 rounded-[6px] border px-4 py-2.5"
                  >
                    <span className="mono col-span-3 text-[13px] text-[var(--soft)]">{b.va}</span>
                    <span className="col-span-3 text-[16px] font-semibold text-[var(--ink)]">
                      {b.name}
                    </span>
                    <span
                      className="mono col-span-2 text-center text-[13px] font-bold"
                      style={{ color: st.color }}
                    >
                      {b.flags}
                    </span>
                    <span className="col-span-4 text-right text-[14px] text-[var(--muted)]">
                      {b.note}
                    </span>
                  </motion.div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 4 [CÁCH XV6 GIẢI]: kmem.freelist physical page allocator     */
/* ------------------------------------------------------------------ */
const L2_KALLOC_STEPS = ['1. Danh sách freelist', '2. kalloc() tách đầu', '3. kfree() đẩy về đầu']

function Lab2FreeramXv6Slide({ step }: { step: number }) {
  const headToA: Pt[] = [
    { x: 246, y: 128 },
    { x: 174, y: 128 },
    { x: 174, y: 268 },
  ]
  const headToB: Pt[] = [
    { x: 294, y: 128 },
    { x: 500, y: 128 },
    { x: 500, y: 268 },
  ]
  const aToB: Pt[] = [
    { x: 288, y: 336 },
    { x: 386, y: 336 },
  ]
  const bToC: Pt[] = [
    { x: 614, y: 336 },
    { x: 712, y: 336 },
  ]
  const aPop: Pt[] = [
    { x: 174, y: 404 },
    { x: 174, y: 492 },
  ]
  const aPush: Pt[] = [
    { x: 174, y: 492 },
    { x: 174, y: 404 },
  ]

  return (
    <SlideFrame
      section="lab2"
      phase="xv6"
      title="Cách xv6 quản lý trang vật lý trống bằng kmem.freelist"
      subtitle="kernel/kalloc.c :: kalloc() & kfree()"
      step={step}
      steps={3}
      stepLabels={L2_KALLOC_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="kernel/kalloc.c"
            fn="kalloc"
            highlight={
              [
                ['struct run *r;', 'r = kmem.freelist;'],
                ['acquire(&kmem.lock);', 'r = kmem.freelist;', 'kmem.freelist = r->next;', 'release(&kmem.lock);'],
                ['memset((char *)r, 5, PGSIZE);', 'return (void *)r;'],
              ][step]
            }
            annotations={{
              'acquire(&kmem.lock);': 'khóa spinlock đa nhân',
              'kmem.freelist = r->next;': 'cắt nút đầu O(1)',
              'memset((char *)r, 5, PGSIZE);': 'điền rác phát hiện dùng sớm',
            }}
          />
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full" role="img" aria-labelledby="l2ka-t">
            <title id="l2ka-t">Danh sách liên kết kmem.freelist của bộ cấp phát trang xv6</title>
            <DiagramDefs prefix="kmem" />

            {/* Connectors before nodes */}
            {step !== 1 && (
              <Elbow points={headToA} tone={step === 2 ? 'sage' : 'accent'} prefix="kmem" visible flow={step === 0 || step === 2} />
            )}
            {step === 1 && (
              <>
                <Elbow points={headToB} tone="accent" prefix="kmem" visible flow />
                <ArrowLabel x={410} y={106} text="FREELIST = R->NEXT" tone="accent" visible />
              </>
            )}

            <Elbow points={aToB} tone={step === 1 ? 'muted' : step === 2 ? 'sage' : 'link'} dashed={step === 1} prefix="kmem" visible flow={step === 2} />
            <Elbow points={bToC} tone="link" prefix="kmem" visible />

            {step === 1 && (
              <>
                <Elbow points={aPop} tone="accent" prefix="kmem" visible flow />
                <ArrowLabel x={256} y={448} text="TRẢ VỀ R" tone="accent" visible />
                <Packet points={headToB} tone="accent" />
                <Packet points={aPop} tone="accent" delay={0.14} />
              </>
            )}
            {step === 2 && (
              <>
                <Elbow points={aPush} tone="sage" prefix="kmem" visible flow />
                <ArrowLabel x={262} y={448} text="KFREE() ĐẨY ĐẦU" tone="sage" visible />
                <Packet points={aPush} tone="sage" />
              </>
            )}
            {step === 0 && <Packet points={headToA} tone="accent" />}

            {/* Top row: head pointer & spinlock */}
            <Node
              x={60}
              y={64}
              w={234}
              h={128}
              tag="CON TRỎ ĐẦU"
              title="kmem.freelist"
              sub={step === 1 ? '-> Page B' : '-> Page A'}
              kind="focal"
              active={step === 0 || step === 1}
            />
            <Node
              x={640}
              y={64}
              w={300}
              h={128}
              tag="ĐỒNG BỘ ĐA NHÂN"
              title="kmem.lock"
              sub="acquire / release khi đổi đầu"
              kind="store"
            />

            {/* Linked list of 3 free pages */}
            <Node
              x={60}
              y={268}
              w={228}
              h={136}
              tag="TRANG 4 KB"
              title="Page A"
              sub="0x87fff000 · next->B"
              kind={step === 1 ? 'dim' : step === 2 ? 'sage' : 'link'}
              active={step === 2}
              dim={step === 1}
            />
            <Node
              x={386}
              y={268}
              w={228}
              h={136}
              tag="TRANG 4 KB"
              title="Page B"
              sub="0x87ffe000 · next->C"
              kind={step === 1 ? 'focal' : 'link'}
              active={step === 1}
            />
            <Node
              x={712}
              y={268}
              w={228}
              h={136}
              tag="TRANG 4 KB"
              title="Page C"
              sub="0x87ffd000 · next->0"
              kind="link"
            />

            {/* Bottom callout */}
            <Node
              x={60}
              y={492}
              w={880}
              h={136}
              tag={step === 1 ? 'TRANG VỪA CẤP PHÁT' : 'THIẾT KẾ KHÔNG TỐN PHỤ PHÍ'}
              title={
                step === 1
                  ? 'Page A rời freelist, điền 0x05 rồi trả cho người gọi'
                  : 'struct run nằm ngay 8 byte đầu của mỗi trang trống'
              }
              sub="kalloc/kfree đều O(1), nhưng xv6 không duy trì biến đếm tổng trang trống"
              kind={step === 1 ? 'focal' : 'store'}
            />
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 5 [CÁCH MÌNH GIẢI]: collect_freeram()                        */
/* ------------------------------------------------------------------ */
const L2_FREERAM_STEPS = [
  '1. Khóa kmem.lock',
  '2. Duyệt freelist',
  '3. Nhân PGSIZE',
  '4. Kiểm chứng sbrk',
]

const FREERAM_BASELINE = 133132288
const FREERAM_AFTER_ALLOC = 133091328

function Lab2FreeramSolSlide({ step }: { step: number }) {
  const [simOverride, setSimOverride] = useState<{
    step: number
    state: 'init' | 'alloc' | 'free'
  } | null>(null)
  const simState = step < 3 ? 'init' : simOverride?.step === step ? simOverride.state : 'alloc'

  const bytes = step < 3 ? FREERAM_BASELINE : simState === 'alloc' ? FREERAM_AFTER_ALLOC : FREERAM_BASELINE
  const pages = bytes / 4096

  const pScan: Pt[] = [
    { x: 244, y: 146 },
    { x: 344, y: 146 },
    { x: 520, y: 146 },
    { x: 620, y: 146 },
    { x: 796, y: 146 },
    { x: 860, y: 146 },
  ]

  return (
    <SlideFrame
      section="lab2"
      phase="solution"
      title="Cách nhóm giải Task 1: đếm RAM trống trong collect_freeram()"
      subtitle="kernel/kalloc.c :: collect_freeram() · gọi từ sys_sysinfo()"
      step={step}
      steps={4}
      stepLabels={L2_FREERAM_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="kernel/kalloc.c"
            fn="collect_freeram"
            highlight={
              [
                ['acquire(&kmem.lock);'],
                ['for (struct run *r = kmem.freelist; r; r = r->next)', 'n++;'],
                ['release(&kmem.lock);', 'return n * PGSIZE;'],
                ['return n * PGSIZE;'],
              ][step]
            }
            annotations={{
              'acquire(&kmem.lock);': 'chặn kalloc/kfree xen ngang',
              'n++;': 'mỗi nút ứng với 1 trang 4 KB',
              'return n * PGSIZE;': 'đổi số trang sang byte',
            }}
          />
        </div>

        <div className="col-span-7 flex min-h-0 flex-col justify-between gap-6" data-visual-pane="true">
          {/* Top SVG: Lock-protected pointer traversal */}
          <svg viewBox="0 0 960 288" className="h-[288px] w-full shrink-0" role="img" aria-labelledby="l2fr-t">
            <title id="l2fr-t">Con trỏ r duyệt qua danh sách freelist dưới bảo vệ của kmem.lock</title>
            <DiagramDefs prefix="fr" />

            <rect
              x={16}
              y={16}
              width={928}
              height={256}
              rx={8}
              fill={step === 0 ? T.accentTint : 'rgba(115, 159, 223, 0.04)'}
              stroke={step === 0 ? T.accent : T.ruleSolid}
              strokeWidth={step === 0 ? 2 : 1.2}
              strokeDasharray="6 4"
            />
            <text
              x={38}
              y={46}
              fill={step === 0 ? T.accent : T.soft}
              fontSize={13.5}
              fontWeight={600}
              fontFamily={FONT.mono}
              letterSpacing="0.08em"
            >
              {step === 0
                ? 'ACQUIRE(&KMEM.LOCK) -> GIỮ KHÓA TRỌN VÒNG DUYỆT'
                : 'VÙNG GĂNG ĐƯỢC BẢO VỆ BỞI KMEM.LOCK'}
            </text>

            <Elbow points={[{ x: 244, y: 146 }, { x: 344, y: 146 }]} tone="accent" prefix="fr" visible flow={step === 1} />
            <Elbow points={[{ x: 520, y: 146 }, { x: 620, y: 146 }]} tone="accent" prefix="fr" visible flow={step === 1} />
            <Elbow points={[{ x: 796, y: 146 }, { x: 860, y: 146 }]} tone="muted" prefix="fr" visible flow={step === 1} />

            {step === 1 && <Packet points={pScan} tone="accent" label="r = r->next" />}

            <Node
              x={44}
              y={88}
              w={200}
              h={116}
              tag="N = 1"
              title="Page #1"
              sub="head freelist"
              kind={step === 1 ? 'focal' : 'store'}
              active={step === 1}
            />
            <Node
              x={344}
              y={88}
              w={176}
              h={116}
              tag="N = 2"
              title="Page #2"
              sub="r->next"
              kind={step === 1 ? 'link' : 'store'}
            />
            <Node
              x={620}
              y={88}
              w={176}
              h={116}
              tag={`N = ${pages.toLocaleString('en-US')}`}
              title="Page cuối"
              sub="next = NULL"
              kind={step >= 2 ? 'sage' : 'store'}
              active={step === 2}
            />
            <text x={896} y={152} fill={T.soft} fontSize={18} fontWeight={700} fontFamily={FONT.mono} textAnchor="middle">
              NULL
            </text>
          </svg>

          {/* Bottom panel: Live CountUp & real QEMU sysinfotest verification */}
          <div className="flex flex-1 flex-col justify-between rounded-[8px] border border-[var(--rule-solid)] bg-[var(--paper-3)] p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="mono text-xs uppercase tracking-widest text-[var(--soft)]">
                  Số liệu chụp thật trên QEMU (sysinfotest Test 10)
                </div>
                <div className="mono mt-2 flex items-baseline gap-3">
                  <CountUp
                    to={bytes}
                    from={step === 3 && simState === 'alloc' ? FREERAM_BASELINE : FREERAM_AFTER_ALLOC}
                    duration={0.65}
                    separator=","
                    trigger="load"
                    className="text-[46px] font-bold tracking-tight text-[var(--ink)]"
                  />
                  <span className="text-[20px] text-[var(--muted)]">bytes</span>
                </div>
              </div>

              <div className="rounded-[6px] border border-[var(--rule-solid)] bg-[var(--paper-2)] px-4 py-2.5 text-right">
                <div className="mono text-xs text-[var(--soft)]">n * PGSIZE</div>
                <div className="mono mt-1 text-[17px] font-semibold text-[var(--accent)]">
                  {pages.toLocaleString('en-US')} x 4,096 B
                </div>
              </div>
            </div>

            {/* Interactive 3-step QEMU sbrk verification pills */}
            <div className="mt-5 grid grid-cols-3 gap-3">
              {[
                {
                  id: 'init' as const,
                  label: '1. Trước sbrk',
                  val: '133,132,288 B',
                  delta: '32,503 trang',
                  tone: T.link,
                },
                {
                  id: 'alloc' as const,
                  label: '2. sbrk(10 * 4096)',
                  val: '133,091,328 B',
                  delta: '-40,960 B (-10 trang)',
                  tone: T.accent,
                },
                {
                  id: 'free' as const,
                  label: '3. sbrk(-40960)',
                  val: '133,132,288 B',
                  delta: '+40,960 B (khôi phục)',
                  tone: T.sage,
                },
              ].map((item) => {
                const active = step === 3 && simState === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSimOverride({ step, state: item.id })}
                    className="rounded-[6px] border px-4 py-3 text-left transition-colors"
                    style={{
                      borderColor: active ? item.tone : T.rule,
                      backgroundColor: active ? 'rgba(240, 138, 89, 0.1)' : T.paper2,
                      opacity: step < 3 ? 0.45 : 1,
                    }}
                  >
                    <div className="mono text-xs font-semibold" style={{ color: item.tone }}>
                      {item.label}
                    </div>
                    <div className="mono mt-1 text-[16px] font-bold text-[var(--ink)]">{item.val}</div>
                    <div className="mono mt-0.5 text-[12px] text-[var(--muted)]">{item.delta}</div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 6 [BÀI TOÁN]: Print page table on exec without breaking exec */
/* ------------------------------------------------------------------ */
const L2_VMP_PROB_STEPS = ['1. Lệnh thường chạy im', '2. printpgtbl bật cờ', '3. Tự tắt sau khi in']

function Lab2VmprintProblemSlide({ step }: { step: number }) {
  const top1: Pt[] = [
    { x: 480, y: 176 },
    { x: 710, y: 176 },
  ]
  const top2: Pt[] = [
    { x: 1090, y: 176 },
    { x: 1320, y: 176 },
  ]
  const bot1: Pt[] = [
    { x: 480, y: 468 },
    { x: 710, y: 468 },
  ]
  const bot2: Pt[] = [
    { x: 1090, y: 468 },
    { x: 1320, y: 468 },
  ]

  return (
    <SlideFrame
      section="lab2"
      phase="problem"
      title="Bài toán Task 2: in cây bảng trang sau exec mà không làm nhiễu lệnh khác"
      subtitle="printpgtbl echo hi vs các lệnh shell bình thường"
      step={step}
      steps={3}
      stepLabels={L2_VMP_PROB_STEPS}
    >
      <svg viewBox="0 0 1800 720" className="h-full w-full" role="img" aria-labelledby="l2vp-t l2vp-d">
        <title id="l2vp-t">So sánh lệnh exec bình thường và lệnh printpgtbl</title>
        <desc id="l2vp-d">
          Các lệnh thường như ls chạy qua kexec hoàn toàn im lặng; lệnh printpgtbl bật cờ riêng để kexec in bảng trang đúng một lần rồi đặt lại cờ về 0.
        </desc>
        <DiagramDefs prefix="vmp" />

        {/* Connectors */}
        <Elbow points={top1} tone="link" prefix="vmp" visible flow={step === 0} />
        <ArrowLabel x={595} y={152} text="EXEC(LS)" tone="link" visible />
        <Elbow points={top2} tone="sage" prefix="vmp" visible flow={step === 0} />
        <ArrowLabel x={1205} y={152} text="BỎ QUA IN" tone="sage" visible />
        {step === 0 && <Packet points={[...top1, ...top2]} tone="link" />}

        <Elbow points={bot1} tone="accent" prefix="vmp" visible={step >= 1} flow={step === 1} />
        <ArrowLabel x={595} y={444} text="PRINTVM + EXEC" tone="accent" visible={step >= 1} />
        {step === 1 && <Packet points={bot1} tone="accent" />}

        <Elbow points={bot2} tone="sage" prefix="vmp" visible={step >= 2} flow={step === 2} />
        <ArrowLabel x={1205} y={444} text="IN & RESET 0" tone="sage" visible={step >= 2} />
        {step === 2 && <Packet points={bot2} tone="sage" />}

        {/* Top row: normal commands */}
        <Node
          x={100}
          y={104}
          w={380}
          h={144}
          tag="LỆNH THƯỜNG"
          title="ls · cat · grep"
          sub="chỉ gọi exec() như chuẩn xv6"
          kind={step === 0 ? 'link' : 'store'}
          active={step === 0}
        />
        <Node
          x={710}
          y={104}
          w={380}
          h={144}
          tag="KERNEL/EXEC.C"
          title="kexec()"
          sub="p->printPgtb == 0 -> không in"
          kind={step === 0 ? 'link' : 'store'}
        />
        <Node
          x={1320}
          y={104}
          w={380}
          h={144}
          tag="MÀN HÌNH"
          title="Đầu ra sạch"
          sub="không phá các bài test khác"
          kind={step === 0 ? 'sage' : 'dim'}
        />

        {/* Divider */}
        <line x1={100} y1={322} x2={1700} y2={322} stroke={T.rule} strokeDasharray="6 5" />

        {/* Bottom row: printpgtbl */}
        <Node
          x={100}
          y={392}
          w={380}
          h={152}
          tag="LỆNH BỌC USER"
          title="printpgtbl echo hi"
          sub="bật cờ trước khi gọi exec()"
          kind={step >= 1 ? 'focal' : 'dim'}
          active={step === 1}
          dim={step < 1}
        />
        <Node
          x={710}
          y={392}
          w={380}
          h={152}
          tag="KERNEL/EXEC.C"
          title="kexec() + vmprint()"
          sub={step === 2 ? 'in xong đặt printPgtb = 0' : 'kiểm tra p->printPgtb == 1'}
          kind={step === 2 ? 'sage' : step === 1 ? 'focal' : 'dim'}
          active={step === 2}
          dim={step < 1}
        />
        <Node
          x={1320}
          y={392}
          w={380}
          h={152}
          tag="ĐẦU RA QEMU"
          title="Cây 3 tầng + hi"
          sub="in đúng 1 lần rồi chạy echo"
          kind={step >= 2 ? 'sage' : 'dim'}
          active={step === 2}
          dim={step < 2}
        />

        {/* Single calm design requirement strip */}
        <rect x={280} y={604} width={1240} height={64} rx={8} fill={T.paper3} stroke={T.ruleSolid} />
        <text x={900} y={643} fill={T.muted} fontSize={18} fontFamily={FONT.sans} textAnchor="middle">
          Giữ nguyên chữ ký exec(path, argv) để mọi chương trình user hiện có hoạt động không cần biên dịch lại.
        </text>
      </svg>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 7 [CÁCH XV6 GIẢI]: Recursive tree walk in freewalk()         */
/* ------------------------------------------------------------------ */
const L2_FREEWALK_STEPS = ['1. Duyệt 512 mục PTE', '2. R=W=X=0 là nhánh', '3. R|W|X!=0 là lá']

function Lab2VmprintXv6Slide({ step }: { step: number }) {
  const pLeft: Pt[] = [
    { x: 250, y: 448 },
    { x: 250, y: 520 },
  ]
  const pRight: Pt[] = [
    { x: 750, y: 448 },
    { x: 750, y: 520 },
  ]
  const tokLeft: Pt[] = [
    { x: 500, y: 176 },
    { x: 500, y: 242 },
    { x: 250, y: 242 },
    { x: 250, y: 296 },
  ]
  const tokRight: Pt[] = [
    { x: 500, y: 176 },
    { x: 500, y: 242 },
    { x: 750, y: 242 },
    { x: 750, y: 296 },
  ]

  return (
    <SlideFrame
      section="lab2"
      phase="xv6"
      title="Cách xv6 duyệt cây bảng trang đệ quy trong freewalk()"
      subtitle="kernel/vm.c :: freewalk() · Quy tắc phân biệt nhánh và lá Sv39"
      step={step}
      steps={3}
      stepLabels={L2_FREEWALK_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="kernel/vm.c"
            fn="freewalk"
            highlight={
              [
                ['for (int i = 0; i < 512; i++)', 'pte_t pte = pagetable[i];'],
                ['if ((pte & PTE_V) && (pte & (PTE_R | PTE_W | PTE_X)) == 0)', 'uint64 child = PTE2PA(pte);', 'freewalk((pagetable_t)child);'],
                ['} else if (pte & PTE_V) {', 'panic("freewalk: leaf");'],
              ][step]
            }
            annotations={{
              'for (int i = 0; i < 512; i++)': '2^9 = 512 mục mỗi trang',
              'PTE_R | PTE_W | PTE_X': 'nhánh có R=W=X=0',
              'panic("freewalk: leaf");': 'vmprint in lá rồi dừng',
            }}
          />
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full" role="img" aria-labelledby="l2fw-t">
            <title id="l2fw-t">Quy tắc phân biệt PTE nhánh và PTE lá theo bit R W X trong Sv39</title>
            <DiagramDefs prefix="fw" />

            <TreeBus
              parentX={500}
              parentBottomY={176}
              busY={242}
              children={[
                { x: 250, topY: 296, active: step === 1, tone: 'link' },
                { x: 750, topY: 296, active: step === 2, tone: 'sage' },
              ]}
            />
            <Elbow points={pLeft} tone="accent" prefix="fw" visible={step >= 1} flow={step === 1} />
            <Elbow points={pRight} tone="sage" prefix="fw" visible={step >= 2} flow={step === 2} />

            {step === 1 && (
              <>
                <Packet points={tokLeft} tone="link" />
                <Packet points={pLeft} tone="accent" delay={0.18} />
              </>
            )}
            {step === 2 && (
              <>
                <Packet points={tokRight} tone="sage" />
                <Packet points={pRight} tone="sage" delay={0.18} />
              </>
            )}

            <Node
              x={220}
              y={44}
              w={560}
              h={132}
              tag="MỖI BẢNG 512 PTE"
              title="Kiểm tra pte & PTE_V"
              sub="nếu V = 0 thì bỏ qua ô trống ngay"
              kind={step === 0 ? 'focal' : 'store'}
              active={step === 0}
            />

            <Node
              x={48}
              y={296}
              w={404}
              h={152}
              tag="PTE NHÁNH TRUNG GIAN"
              title="(pte & (R|W|X)) == 0"
              sub="ví dụ: 0x21fc2801 (chỉ bật V=1)"
              kind={step === 1 ? 'link' : 'default'}
              active={step === 1}
              dim={step === 2}
            />
            <Node
              x={48}
              y={520}
              w={404}
              h={124}
              tag="ĐỆ QUY XUỐNG TẦNG DƯỚI"
              title="PTE2PA(pte) -> bảng con"
              sub="đi tiếp xuống depth + 1"
              kind={step === 1 ? 'focal' : 'dim'}
              active={step === 1}
              dim={step !== 1}
            />

            <Node
              x={548}
              y={296}
              w={404}
              h={152}
              tag="PTE LÁ (TRANG RAM)"
              title="(pte & (R|W|X)) != 0"
              sub="ví dụ: 0x21fc841b (V R X U)"
              kind={step === 2 ? 'sage' : 'default'}
              active={step === 2}
              dim={step === 1}
            />
            <Node
              x={548}
              y={520}
              w={404}
              h={124}
              tag="DỪNG ĐỆ QUY"
              title="Trỏ tới khung RAM 4 KB"
              sub="freewalk panic · vmprint in xong dừng"
              kind={step === 2 ? 'sage' : 'dim'}
              active={step === 2}
              dim={step !== 2}
            />
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 8 [CÁCH MÌNH GIẢI]: vmprint_dfs() & 7-node 3-level tree      */
/* ------------------------------------------------------------------ */
const L2_DFS_STEPS = [
  '1. In root page table',
  '2. Vào nhánh ..0',
  '3. Xuống L1 .. ..0',
  '4. In 4 lá user',
  '5. Nhánh 255 đỉnh',
]

const DFS_BANNERS = [
  {
    line1: 'page table 0x0000000087f20000',
    line2: 'vmprint() in địa chỉ bảng gốc rồi gọi vmprint_dfs(pagetable, 1)',
  },
  {
    line1: ' ..0: pte 0x0000000021fc2801 pa 0x0000000087f0a000',
    line2: 'depth = 1 -> in 1 lần " .." · R=W=X=0 nên đệ quy xuống L1',
  },
  {
    line1: ' .. ..0: pte 0x0000000021fc2c01 pa 0x0000000087f0b000',
    line2: 'depth = 2 -> in 2 lần " .." · R=W=X=0 nên đệ quy xuống L0',
  },
  {
    line1: ' .. .. ..0: pte 0x0000000021fc841b pa 0x0000000087f21000',
    line2: 'in đủ 4 lá user (0: text, 1: data, 2: guard, 3: stack) rồi dừng',
  },
  {
    line1: ' ..255 -> .. ..511 -> .. .. ..510: pte 0x0000000021fc7007',
    line2: ' .. .. ..511: pte 0x0000000020001c0b pa 0x0000000080007000 (TRAMPOLINE)',
  },
]

function Lab2VmprintSolDfsSlide({ step }: { step: number }) {
  const banner = DFS_BANNERS[step]

  return (
    <SlideFrame
      section="lab2"
      phase="solution"
      title="Cách nhóm giải Task 2 (1): duyệt sâu vmprint_dfs()"
      subtitle="kernel/vm.c :: vmprint_dfs() & vmprint()"
      step={step}
      steps={5}
      stepLabels={L2_DFS_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="kernel/vm.c"
            start="vmprint_dfs(pagetable_t pagetable, int depth)"
            maxLines={20}
            compact
            highlight={
              [
                ['printk("page table %p\\n", pagetable);', 'vmprint_dfs(pagetable, 1);'],
                ['for (int d = 0; d < depth; d++)', 'printk(" ..");', 'printk("%d: pte %p pa %p\\n", i, (void *)pte, (void *)PTE2PA(pte));'],
                ['if ((pte & (PTE_R | PTE_W | PTE_X)) == 0)', 'vmprint_dfs((pagetable_t)PTE2PA(pte), depth + 1);'],
                ['printk("%d: pte %p pa %p\\n", i, (void *)pte, (void *)PTE2PA(pte));'],
                ['for (int i = 0; i < 512; i++)', 'vmprint_dfs((pagetable_t)PTE2PA(pte), depth + 1);'],
              ][step]
            }
            annotations={{
              'printk(" ..");': 'thụt lề theo độ sâu',
              'PTE_R | PTE_W | PTE_X': 'chỉ đệ quy nếu là nhánh',
            }}
          />
        </div>

        <div className="col-span-7 flex min-h-0 flex-col justify-between gap-4" data-visual-pane="true">
          {/* Spacious 7-node 3-level tree */}
          <svg viewBox="0 0 980 540" className="min-h-0 flex-1 w-full" role="img" aria-labelledby="l2dfs-t">
            <title id="l2dfs-t">Cây bảng trang 3 tầng 7 nút của printpgtbl echo hi</title>
            <DiagramDefs prefix="dfs" />

            <TreeBus
              parentX={490}
              parentBottomY={104}
              busY={132}
              children={[
                { x: 244, topY: 160, active: step >= 1 && step <= 3, tone: 'accent' },
                { x: 736, topY: 160, active: step === 4, tone: 'link' },
              ]}
            />
            <TreeBus
              parentX={244}
              parentBottomY={248}
              busY={276}
              children={[{ x: 244, topY: 300, active: step >= 2 && step <= 3, tone: 'accent' }]}
            />
            <TreeBus
              parentX={736}
              parentBottomY={248}
              busY={276}
              children={[{ x: 736, topY: 300, active: step === 4, tone: 'link' }]}
            />
            <TreeBus
              parentX={244}
              parentBottomY={388}
              busY={414}
              children={[{ x: 244, topY: 438, active: step === 3, tone: 'sage' }]}
            />
            <TreeBus
              parentX={736}
              parentBottomY={388}
              busY={414}
              children={[{ x: 736, topY: 438, active: step === 4, tone: 'sage' }]}
            />

            {/* Calm one-shot packet along active edge */}
            {step === 1 && (
              <Packet
                points={[
                  { x: 490, y: 104 },
                  { x: 490, y: 132 },
                  { x: 244, y: 132 },
                  { x: 244, y: 160 },
                ]}
                tone="accent"
              />
            )}
            {step === 2 && (
              <Packet points={[{ x: 244, y: 248 }, { x: 244, y: 300 }]} tone="accent" />
            )}
            {step === 3 && (
              <Packet points={[{ x: 244, y: 388 }, { x: 244, y: 438 }]} tone="sage" />
            )}
            {step === 4 && (
              <Packet
                points={[
                  { x: 490, y: 104 },
                  { x: 490, y: 132 },
                  { x: 736, y: 132 },
                  { x: 736, y: 438 },
                ]}
                tone="link"
              />
            )}

            {/* 7 Nodes */}
            <Node
              x={320}
              y={16}
              w={340}
              h={88}
              tag="ROOT L2"
              title="0x87f20000"
              kind={step === 0 ? 'focal' : 'store'}
              active={step === 0}
            />

            <Node
              x={90}
              y={160}
              w={308}
              h={88}
              tag="DEPTH 1 · ..0"
              title="pa 0x87f0a000"
              kind={step === 1 ? 'focal' : step >= 2 && step <= 3 ? 'link' : 'store'}
              active={step === 1}
              dim={step === 0}
            />
            <Node
              x={582}
              y={160}
              w={308}
              h={88}
              tag="DEPTH 1 · ..255"
              title="pa 0x87f1d000"
              kind={step === 4 ? 'link' : 'dim'}
              active={step === 4}
              dim={step < 4}
            />

            <Node
              x={90}
              y={300}
              w={308}
              h={88}
              tag="DEPTH 2 · .. ..0"
              title="pa 0x87f0b000"
              kind={step === 2 ? 'focal' : step === 3 ? 'link' : 'dim'}
              active={step === 2}
              dim={step < 2}
            />
            <Node
              x={582}
              y={300}
              w={308}
              h={88}
              tag="DEPTH 2 · .. ..511"
              title="pa 0x87f1f000"
              kind={step === 4 ? 'link' : 'dim'}
              active={step === 4}
              dim={step < 4}
            />

            <Node
              x={56}
              y={438}
              w={376}
              h={88}
              tag="4 LÁ USER · .. .. ..0..3"
              title="Text · Data · Guard · Stack"
              kind={step === 3 ? 'sage' : 'dim'}
              active={step === 3}
              dim={step < 3}
            />
            <Node
              x={548}
              y={438}
              w={376}
              h={88}
              tag="2 LÁ ĐỈNH · .. .. ..510, 511"
              title="TRAPFRAME & TRAMPOLINE"
              kind={step === 4 ? 'sage' : 'dim'}
              active={step === 4}
              dim={step < 4}
            />
          </svg>

          {/* Single clean 2-line active printout banner */}
          <div className="shrink-0 rounded-[8px] border border-[var(--accent)]/60 bg-[var(--paper-3)] px-5 py-3.5">
            <div className="mono text-[16px] font-semibold text-[var(--accent)]">{banner.line1}</div>
            <div className="mono mt-1 text-[14px] text-[var(--muted)]">{banner.line2}</div>
          </div>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 9 [CÁCH MÌNH GIẢI]: p->printPgtb flag & printvm() sequence   */
/* ------------------------------------------------------------------ */
const L2_FLAG_STEPS = [
  '1. user gọi printvm()',
  '2. Bật cờ printPgtb=1',
  '3. kexec nạp ảnh mới',
  '4. In và đặt lại về 0',
]

function Lab2VmprintSolFlagSlide({ step }: { step: number }) {
  const codeCfg = [
    {
      file: 'user/printpgtbl.c',
      fn: 'main',
      hl: ['printvm();', 'exec(argv[1], &argv[1]);'],
      ann: { 'printvm();': 'bật cờ cho tiến trình hiện tại', 'exec(argv[1]': 'chạy lệnh mục tiêu' },
    },
    {
      file: 'kernel/sysproc.c',
      fn: 'sys_printvm',
      hl: ['myproc()->printPgtb = 1;'],
      ann: { 'printPgtb = 1': 'chỉ áp dụng cho 1 lần exec kế' },
    },
    {
      file: 'kernel/exec.c',
      start: 'oldpagetable = p->pagetable;',
      end: 'return argc;',
      hl: ['p->pagetable = pagetable;', 'proc_freepagetable(oldpagetable, oldsz);'],
      ann: { 'p->pagetable = pagetable;': 'đã nạp đủ ELF + stack mới' },
    },
    {
      file: 'kernel/exec.c',
      start: 'oldpagetable = p->pagetable;',
      end: 'return argc;',
      hl: ['if (p->printPgtb)', 'vmprint(p->pagetable);', 'p->printPgtb = 0;'],
      ann: { 'vmprint(p->pagetable);': 'in cây bảng trang mới', 'p->printPgtb = 0;': 'tự tắt cờ ngay sau khi in' },
    },
  ][step]

  const actors = [
    { id: 'user', x: 130, title: 'printpgtbl', sub: 'user/printpgtbl.c' },
    { id: 'sys', x: 376, title: 'sys_printvm', sub: 'kernel/sysproc.c' },
    { id: 'exec', x: 622, title: 'kexec()', sub: 'kernel/exec.c' },
    { id: 'vm', x: 868, title: 'vmprint()', sub: 'kernel/vm.c' },
  ]
  const activeActor = ['user', 'sys', 'exec', 'vm'][step]

  return (
    <SlideFrame
      section="lab2"
      phase="solution"
      title="Cách nhóm giải Task 2 (2): cờ p->printPgtb và syscall printvm()"
      subtitle="user/printpgtbl.c · kernel/sysproc.c · kernel/exec.c"
      step={step}
      steps={4}
      stepLabels={L2_FLAG_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file={codeCfg.file}
            fn={codeCfg.fn}
            start={codeCfg.start}
            end={codeCfg.end}
            highlight={codeCfg.hl}
            annotations={codeCfg.ann}
          />
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full" role="img" aria-labelledby="l2flg-t">
            <title id="l2flg-t">Sơ đồ tuần tự giữa printpgtbl, sys_printvm, kexec và vmprint</title>
            <DiagramDefs prefix="flg" />

            <LifelineColumns
              actors={actors}
              topY={32}
              bottomY={576}
              boxW={204}
              boxH={66}
              activeActor={activeActor}
            />

            <ActivationBar x={376} y={164} h={96} tone="link" visible={step >= 1} />
            <ActivationBar x={622} y={334} h={210} tone="accent" visible={step >= 2} />
            <ActivationBar x={868} y={422} h={76} tone="sage" visible={step >= 3} />

            <SeqMessage
              fromX={130}
              toX={376}
              y={170}
              label="PRINTVM()"
              tone="accent"
              visible={step >= 0}
              active={step === 0}
              prefix="flg"
            />
            <SeqMessage
              fromX={376}
              toX={130}
              y={254}
              label="P->PRINTPGTB = 1"
              tone="link"
              dashed
              visible={step >= 1}
              active={step === 1}
              prefix="flg"
            />
            <SeqMessage
              fromX={130}
              toX={622}
              y={346}
              label="EXEC(ECHO, ARGV)"
              tone="accent"
              visible={step >= 2}
              active={step === 2}
              prefix="flg"
            />
            <SeqMessage
              fromX={622}
              toX={868}
              y={438}
              label="VMPRINT(PAGETABLE)"
              tone="sage"
              visible={step >= 3}
              active={step === 3}
              prefix="flg"
            />
            <SeqMessage
              fromX={622}
              toX={130}
              y={530}
              label="RESET = 0 · CHẠY ECHO"
              tone="sage"
              dashed
              visible={step >= 3}
              active={step === 3}
              prefix="flg"
            />

            <rect x={42} y={602} width={916} height={54} rx={6} fill={T.paper3} stroke={T.ruleSolid} />
            <text x={500} y={635} fill={T.muted} fontSize={15} fontFamily={FONT.mono} textAnchor="middle">
              freeproc() cũng đặt p-&gt;printPgtb = 0 để slot tái dùng không in nhầm
            </text>
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 10 [KIỂM CHỨNG]: Decode 6 real leaf PTEs from printpgtbl     */
/* ------------------------------------------------------------------ */
interface LeafPteRow {
  slot: string
  va: string
  pte: bigint
  role: string
  flagsText: string
  reason: string
  tone: 'accent' | 'link' | 'red' | 'sage'
}

const LEAF_PTES: LeafPteRow[] = [
  {
    slot: 'L0[0]',
    va: '0x00000000',
    pte: 0x0000000021fc841bn,
    role: 'Mã lệnh (Text)',
    flagsText: '0x1b · V R X U',
    reason: 'Chỉ cho đọc và thực thi (W=0) để ngăn chương trình tự ghi đè mã máy.',
    tone: 'link',
  },
  {
    slot: 'L0[1]',
    va: '0x00001000',
    pte: 0x0000000021fc8c17n,
    role: 'Dữ liệu (Data/BSS)',
    flagsText: '0x17 · V R W U',
    reason: 'Cho đọc và ghi biến toàn cục, tắt quyền thực thi (X=0) để chặn thực thi dữ liệu.',
    tone: 'sage',
  },
  {
    slot: 'L0[2]',
    va: '0x00002000',
    pte: 0x0000000021fc9007n,
    role: 'Trang canh (Guard)',
    flagsText: '0x07 · V R W',
    reason: 'uvmclear() xóa bit U=0: tràn stack xuống trang này sẽ sinh page fault ngay.',
    tone: 'red',
  },
  {
    slot: 'L0[3]',
    va: '0x00003000',
    pte: 0x0000000021fd0817n,
    role: 'Ngăn xếp (Stack)',
    flagsText: '0x17 · V R W U',
    reason: 'Trang stack 4 KB chứa argv và biến cục bộ, cho đọc ghi user và tắt X=0.',
    tone: 'sage',
  },
  {
    slot: 'L0[510]',
    va: '0x3fffffe000',
    pte: 0x0000000021fc7007n,
    role: 'TRAPFRAME',
    flagsText: '0x07 · V R W',
    reason: 'Tắt bit U=0: chỉ S-mode trong uservec và userret được đọc ghi thanh ghi tiến trình.',
    tone: 'accent',
  },
  {
    slot: 'L0[511]',
    va: '0x3ffffff000',
    pte: 0x0000000020001c0bn,
    role: 'TRAMPOLINE',
    flagsText: '0x0b · V R X',
    reason: 'Giữ nguyên VA khi đổi satp user/kernel, đồng thời tắt U=0 để user không tự gọi.',
    tone: 'accent',
  },
]

const L2_VERIFY_PTE_STEPS = [
  '1. L0[0] Text',
  '2. L0[1] Data',
  '3. L0[2] Guard',
  '4. L0[3] Stack',
  '5. L0[510] Trapframe',
  '6. L0[511] Trampoline',
]

function Lab2VmprintVerifySlide({ step }: { step: number }) {
  const setStep = useDeckStore((s) => s.setStep)
  const replayNonce = useDeckStore((s) => s.replayNonce)
  const row = LEAF_PTES[step] ?? LEAF_PTES[0]
  const decoded = useMemo(() => decodePte(row.pte), [row.pte])
  const pteHex = formatHex(row.pte, 16)
  const paHex = formatHex(decoded.pa, 16)

  const flagCells: BitCell[] = [
    { bit: 7, value: decoded.flags.D ? 1 : 0, label: 'D', tone: 'default' },
    { bit: 6, value: decoded.flags.A ? 1 : 0, label: 'A', tone: 'default' },
    { bit: 5, value: decoded.flags.G ? 1 : 0, label: 'G', tone: 'default' },
    {
      bit: 4,
      value: decoded.flags.U ? 1 : 0,
      label: 'U',
      tone: decoded.flags.U ? 'link' : 'red',
    },
    { bit: 3, value: decoded.flags.X ? 1 : 0, label: 'X', tone: decoded.flags.X ? 'accent' : 'default' },
    { bit: 2, value: decoded.flags.W ? 1 : 0, label: 'W', tone: decoded.flags.W ? 'sage' : 'default' },
    { bit: 1, value: decoded.flags.R ? 1 : 0, label: 'R', tone: decoded.flags.R ? 'sage' : 'default' },
    { bit: 0, value: decoded.flags.V ? 1 : 0, label: 'V', tone: 'accent' },
  ]

  const activeBits = flagCells.filter((c) => c.value === 1).map((c) => c.bit)

  return (
    <SlideFrame
      section="lab2"
      phase="verify"
      title="Kiểm chứng Task 2: giải mã 6 PTE lá thật của printpgtbl echo hi"
      subtitle="Root 0x87f20000 · Bấm từng hàng để đối chiếu quyền và PA"
      step={step}
      steps={6}
      stepLabels={L2_VERIFY_PTE_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        {/* Left: Clickable 6-row real leaf PTE list */}
        <div className="col-span-5 flex min-h-0 flex-col justify-between gap-2.5">
          {LEAF_PTES.map((item, idx) => {
            const selected = idx === step
            return (
              <button
                key={item.slot}
                type="button"
                onClick={() => setStep(idx)}
                className="flex items-center justify-between rounded-[8px] border px-4 py-3.5 text-left transition-colors"
                style={{
                  borderColor: selected ? T.accent : T.ruleSolid,
                  backgroundColor: selected ? T.accentTint : T.paper2,
                }}
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="mono text-[15px] font-bold text-[var(--accent)]">
                      {item.slot}
                    </span>
                    <span className="text-[18px] font-semibold text-[var(--ink)]">{item.role}</span>
                  </div>
                  <div className="mono mt-1 text-[13px] text-[var(--muted)]">
                    VA {item.va} · pte 0x{item.pte.toString(16)}
                  </div>
                </div>
                <span
                  className="mono rounded-[4px] border px-2.5 py-1 text-[12px] font-bold"
                  style={{
                    borderColor: selected ? T.accent : T.rule,
                    color: selected ? T.ink : T.soft,
                  }}
                >
                  {item.flagsText.split(' · ')[0]}
                </span>
              </button>
            )
          })}
        </div>

        {/* Right: Single clean decoder panel */}
        <div
          className="col-span-7 flex min-h-0 flex-col justify-between rounded-[8px] border border-[var(--rule-solid)] bg-[var(--paper-3)] p-7"
          data-visual-pane="true"
        >
          <div className="flex items-baseline justify-between border-b border-[var(--rule)] pb-4">
            <div>
              <div className="mono text-xs uppercase tracking-widest text-[var(--soft)]">
                {row.slot} · VA {row.va}
              </div>
              <h2 className="serif mt-1 text-[34px] text-[var(--ink)]">{row.role}</h2>
            </div>
            <span className="mono rounded-[6px] border border-[var(--accent)] bg-[var(--accent-tint)] px-3.5 py-1.5 text-[15px] font-bold text-[var(--accent)]">
              {row.flagsText}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <div className="rounded-[6px] border border-[var(--rule)] bg-[var(--paper-2)] p-4">
              <div className="mono text-xs uppercase tracking-widest text-[var(--soft)]">
                Giá trị 64-bit PTE thật (QEMU)
              </div>
              <div className="mono mt-2 text-[22px] font-bold text-[var(--accent)]">
                <DecryptedText
                  key={`pte-${row.slot}-${replayNonce}`}
                  text={pteHex}
                  animateOn="view"
                  speed={22}
                  maxIterations={6}
                  characters="0123456789abcdef"
                />
              </div>
            </div>

            <div className="rounded-[6px] border border-[var(--rule)] bg-[var(--paper-2)] p-4">
              <div className="mono text-xs uppercase tracking-widest text-[var(--soft)]">
                PA = (PTE &gt;&gt; 10) &lt;&lt; 12
              </div>
              <div className="mono mt-2 text-[22px] font-bold text-[var(--sage)]">
                <DecryptedText
                  key={`pa-${row.slot}-${replayNonce}`}
                  text={paHex}
                  animateOn="view"
                  speed={22}
                  maxIterations={6}
                  characters="0123456789abcdef"
                />
              </div>
            </div>
          </div>

          <div className="rounded-[6px] border border-[var(--rule)] bg-[var(--paper-2)] p-5">
            <BitField
              caption="8 bit cờ thấp của PTE (bit 7..0)"
              cells={flagCells}
              activeBits={activeBits}
              columns={8}
            />
          </div>

          <div className="rounded-[6px] border border-[var(--rule-solid)] bg-[var(--paper-2)] px-5 py-4">
            <div className="mono text-xs uppercase tracking-widest text-[var(--link)]">
              Ý nghĩa bảo vệ của bộ cờ
            </div>
            <p className="mt-2 text-[19px] leading-relaxed text-[var(--ink)]">{row.reason}</p>
          </div>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 11 [BÀI TOÁN]: pgaccess working-set / GC problem             */
/* ------------------------------------------------------------------ */
const L2_PGA_PROB_STEPS = [
  '1. Tiến trình chạm vài trang',
  '2. Quét working set',
  '3. Trả bitmask 64 bit',
]

function Lab2PgaccessProblemSlide({ step }: { step: number }) {
  const p1: Pt[] = [
    { x: 530, y: 244 },
    { x: 680, y: 244 },
  ]
  const p2: Pt[] = [
    { x: 1120, y: 244 },
    { x: 1270, y: 244 },
  ]

  return (
    <SlideFrame
      section="lab2"
      phase="problem"
      title="Bài toán Task 3: phát hiện các trang vừa được truy cập bằng pgaccess()"
      subtitle="int pgaccess(void *base, int len, void *mask)"
      step={step}
      steps={3}
      stepLabels={L2_PGA_PROB_STEPS}
    >
      <svg viewBox="0 0 1800 720" className="h-full w-full" role="img" aria-labelledby="l2pp-t l2pp-d">
        <title id="l2pp-t">Bài toán phát hiện trang vừa truy cập bằng pgaccess</title>
        <desc id="l2pp-d">
          Tiến trình chỉ đọc ghi vài trang trong heap 32 trang; syscall pgaccess gom cờ truy cập vào bitmask 64 bit phục vụ thu gom rác và đo tập làm việc.
        </desc>
        <DiagramDefs prefix="pgap" />

        <Elbow points={p1} tone="accent" prefix="pgap" visible={step >= 1} flow={step === 1} />
        <ArrowLabel x={605} y={220} text="VA + 32" tone="accent" visible={step >= 1} />
        {step === 1 && <Packet points={p1} tone="accent" />}

        <Elbow points={p2} tone="sage" prefix="pgap" visible={step >= 2} flow={step === 2} />
        <ArrowLabel x={1195} y={220} text="COPYOUT" tone="sage" visible={step >= 2} />
        {step === 2 && <Packet points={p2} tone="sage" />}

        {/* 3 main flow boxes */}
        <Node
          x={90}
          y={136}
          w={440}
          h={216}
          tag="USER HEAP (32 TRANG)"
          title="Truy cập thưa thớt"
          sub="chỉ chạm P0, P2 và P31"
          kind={step === 0 ? 'focal' : 'store'}
          active={step === 0}
        />
        <Node
          x={680}
          y={136}
          w={440}
          h={216}
          tag="SYSCALL PGACCESS"
          title="pgaccess(buf, 32, &mask)"
          sub="quét bit PTE_A rồi xóa về 0"
          kind={step === 1 ? 'focal' : 'link'}
          active={step === 1}
          dim={step < 1}
        />
        <Node
          x={1270}
          y={136}
          w={440}
          h={216}
          tag="BITMASK 64 BIT"
          title="mask = 0x80000005"
          sub="bật đúng bit 0, 2 và 31"
          kind={step === 2 ? 'sage' : 'dim'}
          active={step === 2}
          dim={step < 2}
        />

        {/* 2 application boxes below (5 total) */}
        <line x1={90} y1={420} x2={1710} y2={420} stroke={T.rule} strokeDasharray="6 5" />

        <Node
          x={90}
          y={476}
          w={780}
          h={168}
          tag="ỨNG DỤNG 1 · GARBAGE COLLECTOR"
          title="Thu hẹp vùng cần quét con trỏ"
          sub="chỉ kiểm tra những trang vừa dùng thay vì quét toàn bộ heap"
          kind={step >= 1 ? 'link' : 'dim'}
          dim={step < 1}
        />
        <Node
          x={930}
          y={476}
          w={780}
          h={168}
          tag="ỨNG DỤNG 2 · WORKING SET"
          title="Đo tập trang nóng theo chu kỳ"
          sub="xóa PTE_A sau mỗi lần gọi để biết trang nào còn dùng ở nhịp tiếp theo"
          kind={step === 2 ? 'focal' : 'dim'}
          dim={step < 2}
        />
      </svg>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 12 [CÁCH XV6 GIẢI]: Hardware PTE_A bit & TLB miss            */
/* ------------------------------------------------------------------ */
const L2_HW_PTEA_STEPS = [
  '1. CPU truy cập VA',
  '2. Tra TLB bị hụt',
  '3. Walker bật PTE_A=1',
  '4. Nạp đệm vào TLB',
]

function Lab2PgaccessXv6Slide({ step }: { step: number }) {
  const cpuToTlb: Pt[] = [
    { x: 368, y: 146 },
    { x: 586, y: 146 },
  ]
  const tlbToWalker: Pt[] = [
    { x: 700, y: 222 },
    { x: 700, y: 422 },
  ]
  const walkerToRam: Pt[] = [
    { x: 586, y: 504 },
    { x: 392, y: 504 },
  ]
  const walkerToTlb: Pt[] = [
    { x: 864, y: 422 },
    { x: 864, y: 222 },
  ]

  return (
    <SlideFrame
      section="lab2"
      phase="xv6"
      title="Phần cứng RISC-V tự bật cờ PTE_A khi xử lý TLB miss"
      subtitle="kernel/riscv.h :: PTE_A (bit 6) & sfence_vma()"
      step={step}
      steps={4}
      stepLabels={L2_HW_PTEA_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          {step < 3 ? (
            <CodePanel
              file="kernel/riscv.h"
              start="#define PGSIZE"
              end="#define PTE_A"
              highlight={
                [
                  ['#define PGSIZE', '#define PGROUNDDOWN(a)'],
                  ['#define PTE_V'],
                  ['#define PTE_A (1L << 6)'],
                ][step]
              }
              annotations={{
                'PGROUNDDOWN(a)': 'làm tròn VA xuống đầu trang',
                'PTE_A (1L << 6)': 'bit 6: Accessed (phần cứng tự bật)',
              }}
            />
          ) : (
            <CodePanel
              file="kernel/riscv.h"
              fn="sfence_vma"
              highlight={['asm volatile("sfence.vma zero, zero" ::: "memory");']}
              annotations={{
                'sfence.vma': 'xóa sạch bản đệm cũ trong TLB',
              }}
            />
          )}
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full" role="img" aria-labelledby="l2hw-t">
            <title id="l2hw-t">Luồng phần cứng RISC-V bật bit PTE_A khi gặp TLB miss</title>
            <DiagramDefs prefix="hw" />

            {/* Connectors before nodes */}
            <Elbow points={cpuToTlb} tone={step === 1 ? 'red' : 'link'} prefix="hw" visible flow={step === 0 || step === 1} />
            <ArrowLabel x={477} y={122} text={step === 1 ? 'TLB MISS' : 'ĐỌC / GHI VA'} tone={step === 1 ? 'red' : 'link'} visible />

            <Elbow points={tlbToWalker} tone="accent" prefix="hw" visible={step >= 2} flow={step === 2} />
            <ArrowLabel x={604} y={322} text="WALK L2->L0" tone="accent" visible={step >= 2} />

            <Elbow points={walkerToRam} tone="accent" prefix="hw" visible={step >= 2} flow={step === 2} />
            <ArrowLabel x={489} y={480} text="GHI PTE_A = 1" tone="accent" visible={step >= 2} />

            <Elbow points={walkerToTlb} tone="sage" dashed prefix="hw" visible={step >= 3} flow={step === 3} />
            <ArrowLabel x={918} y={322} text="LƯU TLB" tone="sage" visible={step >= 3} />

            {step <= 1 && <Packet points={cpuToTlb} tone={step === 1 ? 'red' : 'link'} />}
            {step === 2 && (
              <>
                <Packet points={tlbToWalker} tone="accent" />
                <Packet points={walkerToRam} tone="accent" delay={0.18} />
              </>
            )}
            {step === 3 && <Packet points={walkerToTlb} tone="sage" />}

            {/* 4 Hardware Nodes */}
            <Node
              x={48}
              y={70}
              w={320}
              h={152}
              tag="CORE RISC-V"
              title="Lệnh load / store"
              sub="buf[0] = 1 (VA trang P0)"
              kind={step === 0 ? 'focal' : 'store'}
              active={step === 0}
            />
            <Node
              x={586}
              y={70}
              w={366}
              h={152}
              tag="BỘ ĐỆM ĐỊA CHỈ"
              title="TLB Cache"
              sub={step >= 3 ? 'đã đệm VA -> PA (A = 1)' : 'chưa có mục -> TLB MISS'}
              kind={step === 1 ? 'red' : step === 3 ? 'sage' : 'default'}
              active={step === 1 || step === 3}
            />
            <Node
              x={586}
              y={422}
              w={366}
              h={164}
              tag="PHẦN CỨNG MMU"
              title="Hardware Page Walker"
              sub="tự duyệt bảng trang khi miss"
              kind={step === 2 ? 'focal' : 'store'}
              active={step === 2}
              dim={step < 2}
            />
            <Node
              x={48}
              y={422}
              w={344}
              h={164}
              tag="PTE TRONG RAM"
              title="*pte (bit 6: PTE_A)"
              sub={step >= 2 ? 'phần cứng ghi PTE_A = 1' : 'ban đầu PTE_A = 0'}
              kind={step >= 2 ? 'focal' : 'dim'}
              active={step === 2}
              dim={step < 2}
            />
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 13 [CÁCH MÌNH GIẢI]: sys_pgaccess() scan loop & bitmask      */
/* ------------------------------------------------------------------ */
const L2_SCAN_STEPS = [
  '1. Chạm P0, P2, P7',
  '2. walk() đọc PTE_A',
  '3. Gom vào bitmask',
  '4. Xóa PTE_A về 0',
]

function Lab2PgaccessSolScanSlide({ step }: { step: number }) {
  const touched = useMemo(() => new Set([0, 2, 7]), [])

  const pages: PageCellState[] = Array.from({ length: 8 }, (_, idx) => {
    const isHit = touched.has(idx)
    return {
      index: idx,
      accessed: step < 3 && isHit,
      scanning: step === 1 && isHit,
      cleared: step === 3 && isHit,
      label: isHit ? (step === 3 ? 'đã xóa' : 'chạm') : 'yên',
    }
  })

  const maskBits: BitCell[] = [7, 6, 5, 4, 3, 2, 1, 0].map((bit) => {
    const on = step >= 2 && touched.has(bit)
    return {
      bit,
      value: on ? 1 : 0,
      label: `P${bit}`,
      tone: on ? (step === 3 ? 'sage' : 'accent') : 'default',
    }
  })

  return (
    <SlideFrame
      section="lab2"
      phase="solution"
      title="Cách nhóm giải Task 3 (1): vòng lặp walk(), gom mask và xóa PTE_A"
      subtitle="kernel/sysproc.c :: sys_pgaccess()"
      step={step}
      steps={4}
      stepLabels={L2_SCAN_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="kernel/sysproc.c"
            start="struct proc *p = myproc();"
            end="sfence_vma();"
            highlight={
              [
                ['uint64 mask = 0;'],
                ['for (int i = 0; i < pages; i++)', 'pte_t *pte = walk(p->pagetable, va + i * PGSIZE, 0);'],
                ['if (pte && (*pte & PTE_V) && (*pte & PTE_U) && (*pte & PTE_A))', 'mask |= 1UL << i;'],
                ['*pte &= ~PTE_A;', 'sfence_vma();'],
              ][step]
            }
            annotations={{
              'walk(p->pagetable': 'alloc = 0, không tạo bảng mới',
              'mask |= 1UL << i;': 'dùng 1UL (64-bit) tránh tràn bit',
              '*pte &= ~PTE_A;': 'xóa cờ cho chu kỳ tiếp theo',
            }}
          />
        </div>

        <div className="col-span-7 flex min-h-0 flex-col justify-between gap-6" data-visual-pane="true">
          <div className="rounded-[8px] border border-[var(--rule-solid)] bg-[var(--paper-3)] p-6">
            <MemGrid
              caption="Minh họa 8 trang liên tiếp (chạm P0, P2, P7)"
              pages={pages}
              columns={8}
            />
          </div>

          <div className="rounded-[8px] border border-[var(--rule-solid)] bg-[var(--paper-3)] p-6">
            <BitField
              caption={
                step >= 2
                  ? 'uint64 mask = 0b1000_0101 (0x85 · giữ nguyên khi đã xóa PTE_A)'
                  : 'uint64 mask = 0x00 (chưa gom)'
              }
              cells={maskBits}
              activeBits={step === 2 ? [7, 2, 0] : []}
              columns={8}
            />
          </div>

          <div className="flex items-center justify-between rounded-[8px] border border-[var(--rule-solid)] bg-[var(--paper-2)] px-6 py-5">
            <div>
              <div className="mono text-xs uppercase tracking-widest text-[var(--soft)]">
                Đối chiếu QEMU thật (pgaccesstest Test 1 · 32 trang)
              </div>
              <div className="mono mt-1.5 text-[18px] text-[var(--ink)]">
                Chạm P0, P2, P31 -&gt; mask = <span className="font-bold text-[var(--accent)]">0x80000005</span>
              </div>
            </div>
            <span className="mono rounded-[4px] border border-[var(--sage)] bg-[var(--sage-tint)] px-3.5 py-1.5 text-sm font-bold text-[var(--sage)]">
              [PASS] BIT 0, 2, 31
            </span>
          </div>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 14 [CÁCH MÌNH GIẢI]: Why sfence_vma() is mandatory           */
/* ------------------------------------------------------------------ */
const L2_TLB_STEPS = [
  '1. Lần 1: đọc & xóa A',
  '2. Quên sfence -> LỖI',
  '3. Có sfence -> Xóa TLB',
  '4. Chạm lại -> A=1 PASS',
]

function Lab2PgaccessSolTlbSlide({ step }: { step: number }) {
  const cpuToTlb: Pt[] = [
    { x: 368, y: 146 },
    { x: 586, y: 146 },
  ]
  const tlbToRam: Pt[] = [
    { x: 768, y: 222 },
    { x: 768, y: 422 },
  ]
  const ramToVerdict: Pt[] = [
    { x: 586, y: 498 },
    { x: 408, y: 498 },
  ]
  const bugToVerdict: Pt[] = [
    { x: 586, y: 498 },
    { x: 408, y: 498 },
  ]

  return (
    <SlideFrame
      section="lab2"
      phase="solution"
      title="Cách nhóm giải Task 3 (2): vì sao bắt buộc gọi sfence_vma()?"
      subtitle="user/pgaccesstest.c :: test_clear() · Đồng bộ TLB sau khi xóa PTE_A"
      step={step}
      steps={4}
      stepLabels={L2_TLB_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="user/pgaccesstest.c"
            fn="test_clear"
            highlight={
              [
                ['buf[PGSIZE * 3] = 1;', 'check(access_mask(buf, 8) == (1UL << 3), "lan 1: bit 3");'],
                ['buf[PGSIZE * 3] = 2; // page van con trong TLB neu khong sfence_vma'],
                ['buf[PGSIZE * 3] = 2;'],
                ['check(access_mask(buf, 8) == (1UL << 3),', '"truy cap lai cung page: bit 3 bat lai");'],
              ][step]
            }
            annotations={{
              'buf[PGSIZE * 3] = 1;': 'lần chạm 1 nạp P3 vào TLB',
              'buf[PGSIZE * 3] = 2;': 'lần chạm 2 kiểm thử xóa TLB',
            }}
          />
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full" role="img" aria-labelledby="l2tlb-t">
            <title id="l2tlb-t">So sánh khi quên và khi gọi sfence_vma sau lúc xóa cờ PTE_A</title>
            <DiagramDefs prefix="tlb" />

            {/* Connectors */}
            <Elbow
              points={cpuToTlb}
              tone={step === 1 ? 'red' : step === 3 ? 'accent' : 'link'}
              prefix="tlb"
              visible={step !== 2}
              flow={step === 1 || step === 3}
            />
            <ArrowLabel
              x={477}
              y={122}
              text={step === 1 ? 'TLB HIT CŨ' : step === 3 ? 'TLB MISS' : 'GHI P3'}
              tone={step === 1 ? 'red' : step === 3 ? 'accent' : 'link'}
              visible={step !== 2}
            />

            <Elbow
              points={tlbToRam}
              tone={step === 1 ? 'red' : 'sage'}
              dashed={step === 1}
              prefix="tlb"
              visible={step === 1 || step === 3}
              flow={step === 3}
            />
            <ArrowLabel
              x={852}
              y={322}
              text={step === 1 ? 'BỎ QUA RAM' : 'WALKER BẬT A=1'}
              tone={step === 1 ? 'red' : 'sage'}
              visible={step === 1 || step === 3}
            />

            <Elbow
              points={step === 1 ? bugToVerdict : ramToVerdict}
              tone={step === 1 ? 'red' : 'sage'}
              prefix="tlb"
              visible={step === 1 || step === 3}
              flow={step === 1 || step === 3}
            />
            <ArrowLabel
              x={497}
              y={474}
              text={step === 1 ? 'ĐỌC A=0' : 'ĐỌC A=1'}
              tone={step === 1 ? 'red' : 'sage'}
              visible={step === 1 || step === 3}
            />

            {/* Red X barrier on step 1 showing CPU bypasses RAM */}
            {step === 1 && (
              <g>
                <circle cx={768} cy={322} r={18} fill={T.paper} stroke={T.red} strokeWidth={2.2} />
                <line x1={760} y1={314} x2={776} y2={330} stroke={T.red} strokeWidth={2.4} />
                <line x1={776} y1={314} x2={760} y2={330} stroke={T.red} strokeWidth={2.4} />
              </g>
            )}

            {/* One-shot calm packets */}
            {step === 1 && (
              <>
                <Packet points={cpuToTlb} tone="red" />
                <Packet points={bugToVerdict} tone="red" delay={0.18} />
              </>
            )}
            {step === 3 && (
              <Packet points={[...cpuToTlb, { x: 768, y: 146 }, ...tlbToRam, ...ramToVerdict]} tone="sage" />
            )}

            {/* 4 Clean Nodes */}
            <Node
              x={48}
              y={70}
              w={320}
              h={152}
              tag="USER SPACE"
              title={step === 0 ? 'buf[3 * 4096] = 1' : 'buf[3 * 4096] = 2'}
              sub={step === 0 ? 'lần 1 ghi -> nạp P3 vào TLB' : 'lần 2 ghi lại đúng trang P3'}
              kind={step === 1 ? 'red' : step === 3 ? 'focal' : 'link'}
              active={step === 0 || step === 3}
            />
            <Node
              x={586}
              y={70}
              w={366}
              h={152}
              tag="BỘ ĐỆM TLB"
              title={
                step === 2
                  ? 'sfence_vma() -> RỖNG'
                  : step === 3
                    ? 'TLB MISS -> nạp lại'
                    : 'Giữ bản cũ: P3 (A=1)'
              }
              sub={
                step === 1
                  ? 'trúng đệm cũ, không đọc RAM!'
                  : step === 2
                    ? 'xóa sạch bản đệm ngay sau khi xóa A'
                    : step === 3
                      ? 'ép phần cứng đi qua Page Walker'
                      : 'CPU vẫn giữ mục P3 sau lần 1'
              }
              kind={step === 1 ? 'red' : step === 2 || step === 3 ? 'sage' : 'store'}
              active={step === 1 || step === 2}
            />
            <Node
              x={586}
              y={422}
              w={366}
              h={152}
              tag="PTE TRONG RAM"
              title={step === 3 ? 'P3: PTE_A = 1' : 'P3: PTE_A = 0'}
              sub={
                step === 1
                  ? 'nhân đã xóa, CPU không cập nhật lại'
                  : step === 3
                    ? 'Walker đi qua RAM và bật lại bit 6'
                    : '*pte &= ~PTE_A đã ghi xuống RAM'
              }
              kind={step === 1 ? 'red' : step === 3 ? 'sage' : 'default'}
              active={step === 3}
            />
            <Node
              x={48}
              y={422}
              w={360}
              h={152}
              tag={step === 1 ? 'LỖI THIẾU SFENCE' : step === 3 ? 'TEST 2 THÀNH CÔNG' : 'KẾT QUẢ'}
              title={
                step === 1
                  ? 'mask = 0 (FAIL!)'
                  : step === 3
                    ? 'mask = 1 << 3 (PASS)'
                    : step === 2
                      ? 'TLB đã đồng bộ RAM'
                      : 'Lần 1 trả bit 3'
              }
              sub={
                step === 1
                  ? 'bỏ sót hoàn toàn lần ghi = 2'
                  : step === 3
                    ? 'phát hiện đủ mọi lần truy cập lại'
                    : step === 2
                      ? 'lần chạm sau chắc chắn gây miss'
                      : 'rồi nhân xóa PTE_A về 0'
              }
              kind={step === 1 ? 'red' : step === 3 ? 'sage' : step === 2 ? 'link' : 'store'}
              active={step === 1 || step === 3}
            />
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 15 [KIỂM CHỨNG]: Boundary guards & 20/20 PASS                */
/* ------------------------------------------------------------------ */
const L2_PGA_VERIFY_STEPS = [
  '1. Chặn pages & MAXVA',
  '2. Bỏ qua trang lazy',
  '3. Ghi (pages+7)/8 byte',
  '4. Kết quả 20/20 PASS',
]

function Lab2PgaccessVerifySlide({ step }: { step: number }) {
  const guards = [
    {
      tag: 'BIÊN THAM SỐ · TEST 7',
      title: 'Chặn pages và MAXVA',
      body: 'Từ chối pages <= 0 hoặc > 64; dùng phép chia (MAXVA - va) / PGSIZE để không tràn cộng.',
      badge: '7/7 PASS',
      on: step === 0,
      tone: T.accent,
      bg: T.accentTint,
    },
    {
      tag: 'TRANG CHƯA MAP · TEST 5',
      title: 'An toàn với sbrklazy()',
      body: 'Gọi walk(..., 0) không tạo bảng mới; thiếu PTE_V hoặc PTE_U thì trả bit 0, không panic.',
      badge: '3/3 PASS',
      on: step === 1,
      tone: T.link,
      bg: T.linkTint,
    },
    {
      tag: 'BUFFER NHỎ · TEST 6',
      title: 'Ghi đủ (pages + 7) / 8 byte',
      body: 'Với 8 trang chỉ chép 1 byte vào out[0] = 0x80, giữ nguyên out[1] = 0x55; copyout chặn trang code.',
      badge: '3/3 PASS',
      on: step === 2,
      tone: T.accent,
      bg: T.accentTint,
    },
    {
      tag: 'ĐỦ 7 NHÓM KIỂM THỬ',
      title: 'Basic · Clear · Read · 64p',
      body: 'Đọc thuần cũng bật bit A; 64 trang trả 0xffffffffffffffff; lặp truy cập sau clear vẫn bật lại.',
      badge: '20/20 PASS',
      on: step === 3,
      tone: T.sage,
      bg: T.sageTint,
    },
  ]

  return (
    <SlideFrame
      section="lab2"
      phase="verify"
      title="Kiểm chứng Task 3: chặn biên an toàn và 20/20 PASS trên QEMU"
      subtitle="kernel/sysproc.c :: sys_pgaccess() · user/pgaccesstest.c"
      step={step}
      steps={4}
      stepLabels={L2_PGA_VERIFY_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          {step <= 1 ? (
            <CodePanel
              file="kernel/sysproc.c"
              start="if (pages <= 0"
              end="mask |= 1UL << i;"
              highlight={
                step === 0
                  ? [
                      'if (pages <= 0 || pages > 64)',
                      'va = PGROUNDDOWN(va);',
                      'if (va >= MAXVA || pages > (MAXVA - va) / PGSIZE)',
                    ]
                  : [
                      'pte_t *pte = walk(p->pagetable, va + i * PGSIZE, 0);',
                      'if (pte && (*pte & PTE_V) && (*pte & PTE_U) && (*pte & PTE_A))',
                    ]
              }
              annotations={{
                'pages > 64': 'mask chỉ đủ 64 bit',
                '(MAXVA - va) / PGSIZE': 'chống tràn uint64',
                '(*pte & PTE_U)': 'bỏ qua trang kernel/guard',
              }}
            />
          ) : (
            <CodePanel
              file="kernel/sysproc.c"
              start="if (pte && (*pte & PTE_V)"
              end="return 0;"
              highlight={
                step === 2
                  ? ['if (copyout(p->pagetable, p->sz, buff, (char *)&mask, (pages + 7) / 8) < 0)', 'return -1;']
                  : ['sfence_vma();', 'if (copyout(p->pagetable, p->sz, buff, (char *)&mask, (pages + 7) / 8) < 0)', 'return 0;']
              }
              annotations={{
                'sfence_vma();': 'xóa bản đệm TLB cũ',
                '(pages + 7) / 8': 'không ghi lố buffer user',
              }}
            />
          )}
        </div>

        <div className="col-span-7 flex min-h-0 flex-col justify-between gap-5" data-visual-pane="true">
          <div className="grid flex-1 grid-cols-2 gap-4">
            {guards.map((g) => (
              <motion.div
                key={g.tag}
                animate={{
                  borderColor: g.on ? g.tone : T.ruleSolid,
                  backgroundColor: g.on ? g.bg : T.paper2,
                  opacity: g.on ? 1 : 0.56,
                }}
                transition={{ duration: 0.22 }}
                className="flex flex-col justify-between rounded-[8px] border p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="mono text-xs font-bold" style={{ color: g.tone }}>
                      {g.tag}
                    </span>
                    <span
                      className="mono rounded-[4px] border px-2 py-0.5 text-[11px] font-bold"
                      style={{ borderColor: g.tone, color: g.tone }}
                    >
                      {g.badge}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-[20px] font-semibold text-[var(--ink)]">{g.title}</h3>
                  <p className="mt-2 text-[16px] leading-relaxed text-[var(--muted)]">{g.body}</p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Verified QEMU result strip */}
          <motion.div
            animate={{
              borderColor: step === 3 ? T.sage : T.ruleSolid,
              backgroundColor: step === 3 ? T.sageTint : T.paper3,
            }}
            className="flex items-center justify-between rounded-[8px] border px-6 py-4"
          >
            <div>
              <div className="mono text-xs uppercase tracking-widest text-[var(--soft)]">
                Đầu ra thật trên QEMU xv6-riscv
              </div>
              <div className="mono mt-1 text-[18px] text-[var(--ink)]">
                $ pgaccesstest -&gt; Test 1..7 hoàn tất, mask cơ bản 0x80000005
              </div>
            </div>
            <span className="mono rounded-[6px] border border-[var(--sage)] bg-[var(--paper-3)] px-4 py-2 text-[18px] font-bold text-[var(--sage)]">
              20/20 PASS
            </span>
          </motion.div>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 16 [VẤN ĐÁP]: Lab 2 Defense QA                               */
/* ------------------------------------------------------------------ */
const LAB2_BASIC: SlideQA[] = [
  {
    tier: 'basic',
    q: 'Tách địa chỉ ảo 0x3fffffe000 (TRAPFRAME) thành chỉ số L2, L1, L0 và offset.',
    a: 'Sv39 dùng 9 + 9 + 9 + 12 bit. Dịch phải 30 bit rồi & 0x1ff cho L2 = 255, dịch 21 bit cho L1 = 511, dịch 12 bit cho L0 = 510, offset = 0. Khớp với dòng "..255", ".. ..511", ".. .. ..510" trong đầu ra printpgtbl.',
  },
  {
    tier: 'basic',
    q: 'Từ pte = 0x21fc2801 tính ra địa chỉ vật lý và cờ.',
    a: 'PA = (pte >> 10) << 12 = 0x87f0a000. Byte thấp 0x01 chỉ có PTE_V nên R, W, X đều bằng 0: đây là PTE nhánh trỏ tới bảng trang tầng dưới, không phải trang dữ liệu.',
  },
  {
    tier: 'basic',
    q: 'Vì sao mỗi tầng bảng trang dùng đúng 9 bit chỉ số, và vì sao đầu ra thiếu nhánh 509 so với đề?',
    a: 'Một trang 4096 B chứa 4096 / 8 = 512 = 2^9 PTE 64-bit, nên 9 bit vừa đủ chọn một mục. Đề mẫu có thêm trang USYSCALL (chỉ số 509) ở bản xv6 khác; kernel xv6-riscv của nhóm không có USYSCALL, nên dưới ..255 .. ..511 chỉ còn 510 (TRAPFRAME) và 511 (TRAMPOLINE).',
  },
]

const LAB2_ORAL: SlideQA[] = [
  {
    q: 'Khi nào phần cứng RISC-V tự bật cờ PTE_A (bit 6)?',
    a: 'Khi CPU đọc hoặc ghi một trang ảo mà bị TLB miss, bộ duyệt bảng trang phần cứng đọc PTE trong RAM và tự bật bit PTE_A = 1 trước khi nạp vào TLB. Nếu trang vẫn còn trong TLB thì CPU không quay lại RAM, nên sau khi xóa cờ bắt buộc phải gọi sfence_vma().',
  },
  {
    q: 'Vì sao pgaccess() giới hạn tối đa 64 trang mỗi lần gọi?',
    a: 'Biến mask trong nhân có kiểu uint64 gồm đúng 64 bit, mỗi bit ứng với một trang. Nếu pages > 64 thì phép dịch 1UL << i vượt độ rộng 64 bit và gây hành vi không xác định, nên nhân chặn pages <= 0 || pages > 64 và trả về -1.',
  },
  {
    q: 'Tại sao sys_pgaccess() phải kiểm tra cả PTE_V lẫn PTE_U?',
    a: 'PTE_V đảm bảo trang đã được ánh xạ thật, bỏ qua các trang sbrklazy() chưa cấp khung vật lý. PTE_U đảm bảo chỉ báo các trang người dùng được phép truy cập, không làm lộ trạng thái của trang canh stack, TRAPFRAME hay TRAMPOLINE.',
  },
  {
    q: 'Vì sao TRAMPOLINE ánh xạ trong bảng trang user nhưng không bật PTE_U?',
    a: 'uservec và userret chạy ở Supervisor mode và cần đổi thanh ghi satp giữa bảng trang user và bảng trang kernel mà không làm lệch địa chỉ lệnh PC. Tắt PTE_U ngăn tiến trình ở User mode tự đọc hay nhảy vào mã trampoline.',
  },
  {
    q: 'Làm sao phân biệt PTE nhánh trung gian và PTE lá trong cây 3 tầng Sv39?',
    a: 'Với một PTE hợp lệ (PTE_V = 1), nếu cả ba bit R, W, X đều bằng 0 thì đó là PTE nhánh trỏ tới bảng trang tầng dưới và cần đệ quy tiếp. Ngược lại, chỉ cần có ít nhất một bit R, W hoặc X bằng 1 thì đó là PTE lá trỏ trực tiếp tới khung RAM 4 KB.',
  },
]

const LAB2_QA: SlideQA[] = [...LAB2_BASIC, ...LAB2_ORAL]

const L2_QA_STEPS = [
  'Gốc 1: Tách địa chỉ Sv39',
  'Gốc 2: Giải mã PTE',
  'Gốc 3: 9 bit và nhánh 509',
  'Bật cờ PTE_A',
  'Giới hạn 64 trang',
  'Kiểm tra PTE_U',
  'Cờ TRAMPOLINE',
  'Nhánh và lá',
]

/* ------------------------------------------------------------------ */
/* Exported Slide Definitions (16 slides)                             */
/* ------------------------------------------------------------------ */
export const LAB2_SLIDES: SlideDef[] = [
  {
    id: 'lab2-vm-problem',
    section: 'lab2',
    phase: 'problem',
    title: 'Bài toán: cô lập bộ nhớ ảo và ba nhiệm vụ Lab 2',
    steps: 3,
    stepLabels: L2_PROB_STEPS,
    notes: [
      'Trong hệ điều hành đa nhiệm, hai tiến trình echo và grep đều có thể đọc cùng địa chỉ ảo 0x1000 mà không được phép đụng dữ liệu của nhau.',
      'Phần cứng MMU dùng bảng trang Sv39 riêng qua thanh ghi satp để ánh xạ VA 0x1000 của echo sang khung 0x87f23000 và của grep sang khung 0x87f45000.',
      'Trên nền hệ thống bộ nhớ ảo đó, Lab 2 giao 3 nhiệm vụ: đếm RAM trống free_ram, in cây bảng trang bằng vmprint/printpgtbl, và phát hiện trang truy cập bằng pgaccess.',
    ],
    Component: Lab2VmProblemSlide,
  },
  {
    id: 'lab2-xv6-sv39',
    section: 'lab2',
    phase: 'xv6',
    title: 'Cách xv6 dịch địa chỉ ảo 3 tầng Sv39 trong walk()',
    steps: 5,
    stepLabels: L2_SV39_STEPS,
    notes: [
      'Với Sv39, địa chỉ ảo 39 bit có nghĩa được tách thành 3 chỉ số 9 bit cho tầng L2, L1, L0 và 12 bit offset trong trang 4 KB. Ví dụ TRAPFRAME 0x3fffffe000 tách ra 255, 511, 510 và 0.',
      'Vòng lặp trong walk() bắt đầu từ level = 2, dùng PX(2, va) lấy mục số 255 trong bảng gốc 0x87f20000 để đi tới bảng L1 0x87f1d000.',
      'Ở level = 1, nếu PTE hợp lệ (PTE_V = 1), hàm đổi PTE sang địa chỉ bảng con bằng PTE2PA(*pte) và lấy mục 511 để xuống bảng L0 0x87f1f000.',
      'Ra khỏi vòng lặp, walk() trả về con trỏ tới mục lá &pagetable[PX(0, va)], tức mục số 510 mang giá trị 0x21fc7007.',
      'Ghép địa chỉ khung vật lý PTE2PA(0x21fc7007) = 0x87f1c000 với 12 bit offset 0x000 sẽ thu được đúng khung RAM chứa p->trapframe.',
    ],
    Component: Lab2Xv6Sv39Slide,
  },
  {
    id: 'lab2-xv6-layout',
    section: 'lab2',
    phase: 'xv6',
    title: 'Cấu trúc 64-bit PTE và bản đồ bộ nhớ tiến trình',
    steps: 4,
    stepLabels: L2_LAYOUT_STEPS,
    notes: [
      'Mỗi PTE dài 64 bit: 8 bit thấp chứa các cờ quyền V, R, W, X, U, G, A, D dùng để phần cứng kiểm tra hợp lệ và quyền truy cập từng trang.',
      '44 bit từ vị trí 10 đến 53 lưu số khung vật lý PPN; macro PA2PTE bỏ 12 bit offset rồi dịch trái 10 bit, còn PTE2PA làm phép ngược lại.',
      'Trong không gian ảo người dùng, các trang thấp chứa mã lệnh Text (R X U), dữ liệu Data (R W U), trang canh stack bị xóa bit U, stack và vùng heap mở rộng lên trên.',
      'Hai trang cao nhất sát MAXVA là TRAPFRAME và TRAMPOLINE đều không bật bit U để chỉ Supervisor mode được phép dùng khi chuyển ngữ cảnh.',
    ],
    qa: [LAB2_ORAL[3]],
    Component: Lab2Xv6LayoutSlide,
  },
  {
    id: 'lab2-freeram-xv6',
    section: 'lab2',
    phase: 'xv6',
    title: 'Cách xv6 quản lý trang vật lý trống bằng kmem.freelist',
    steps: 3,
    stepLabels: L2_KALLOC_STEPS,
    notes: [
      'xv6 quản lý toàn bộ các khung RAM vật lý 4 KB còn trống bằng một danh sách liên kết đơn kmem.freelist, trong đó con trỏ next nằm ngay 8 byte đầu của mỗi trang trống.',
      'Khi kalloc() cấp một trang, nhân giữ kmem.lock, lấy nút đầu tiên rồi dời kmem.freelist sang r->next trong thời gian O(1), sau đó điền byte 5 để phát hiện lỗi đọc sớm.',
      'Khi kfree() trả trang, nhân điền rác rồi chèn trang ngược lại đầu danh sách; vì không lưu biến đếm tổng trang nên muốn biết RAM trống ta cần tự duyệt danh sách này.',
    ],
    Component: Lab2FreeramXv6Slide,
  },
  {
    id: 'lab2-freeram-sol',
    section: 'lab2',
    phase: 'solution',
    title: 'Cách nhóm giải Task 1: đếm RAM trống trong collect_freeram()',
    steps: 4,
    stepLabels: L2_FREERAM_STEPS,
    notes: [
      'Để đếm chính xác trên hệ thống đa nhân, collect_freeram() phải acquire(&kmem.lock) trước khi đọc kmem.freelist nhằm tránh CPU khác kalloc hoặc kfree xen ngang.',
      'Vòng lặp duyệt từng nút struct run cho tới NULL và tăng biến đếm n lên 1 cho mỗi trang 4 KB.',
      'Sau khi release(&kmem.lock), hàm trả về n * PGSIZE byte để sys_sysinfo() điền vào trường free_ram.',
      'Kiểm chứng trên QEMU với sysinfotest Test 10: ban đầu còn 133,132,288 byte, sau sbrk(10*4096) giảm đúng 40,960 byte xuống 133,091,328 byte, và trả lại đủ khi sbrk(-40960).',
    ],
    Component: Lab2FreeramSolSlide,
  },
  {
    id: 'lab2-vmprint-problem',
    section: 'lab2',
    phase: 'problem',
    title: 'Bài toán Task 2: in cây bảng trang sau exec mà không làm nhiễu lệnh khác',
    steps: 3,
    stepLabels: L2_VMP_PROB_STEPS,
    notes: [
      'Nếu gọi vmprint() vô điều kiện trong kexec(), mọi lệnh bình thường như ls hay cat đều in hàng chục dòng bảng trang và làm hỏng các bài kiểm thử khác.',
      'Ta cần một lệnh bọc printpgtbl cmd [args...] bật cờ riêng cho tiến trình hiện tại ngay trước khi gọi exec().',
      'Khi kexec() nạp xong bảng trang mới và thấy cờ đang bật, nó gọi vmprint() đúng một lần rồi tự đặt cờ về 0 trước khi chuyển sang chương trình mới.',
    ],
    Component: Lab2VmprintProblemSlide,
  },
  {
    id: 'lab2-vmprint-xv6',
    section: 'lab2',
    phase: 'xv6',
    title: 'Cách xv6 duyệt cây bảng trang đệ quy trong freewalk()',
    steps: 3,
    stepLabels: L2_FREEWALK_STEPS,
    notes: [
      'Hàm freewalk() có sẵn trong kernel/vm.c cho thấy mẫu duyệt toàn bộ cây bảng trang: mỗi trang bảng chứa 512 mục PTE, ta bỏ qua các mục có PTE_V = 0.',
      'Nếu PTE hợp lệ và cả ba bit R, W, X đều bằng 0 thì đó là PTE nhánh trung gian trỏ tới bảng con ở địa chỉ PTE2PA(pte), cần gọi đệ quy xuống tầng dưới.',
      'Ngược lại, nếu có ít nhất một bit R, W hoặc X khác 0 thì đó là PTE lá trỏ tới khung RAM thật; freewalk() báo panic, còn vmprint() chỉ cần in ra rồi dừng đệ quy.',
    ],
    qa: [LAB2_ORAL[4]],
    Component: Lab2VmprintXv6Slide,
  },
  {
    id: 'lab2-vmprint-sol-dfs',
    section: 'lab2',
    phase: 'solution',
    title: 'Cách nhóm giải Task 2 (1): duyệt sâu vmprint_dfs()',
    steps: 5,
    stepLabels: L2_DFS_STEPS,
    notes: [
      'Hàm vmprint() in dòng tiêu đề "page table" cùng địa chỉ bảng gốc 0x87f20000 rồi gọi hàm đệ quy vmprint_dfs(pagetable, 1).',
      'Ở độ sâu depth = 1, vòng lặp in 1 cụm " .." trước chỉ số 0; vì pte 0x21fc2801 chỉ có V=1 (R=W=X=0) nên tiếp tục đệ quy xuống bảng L1 0x87f0a000.',
      'Ở depth = 2, mục .. ..0 cũng là nhánh trung gian trỏ xuống bảng L0 0x87f0b000 ở depth = 3.',
      'Tại bảng L0 tầng thấp, 4 mục 0, 1, 2, 3 đều có bit quyền R/W/X nên là 4 PTE lá (text, data, guard, stack): in xong là dừng, không đi sâu thêm.',
      'Cuối cùng vòng lặp tại root gặp nhánh ..255, xuống .. ..511 rồi in 2 lá đỉnh 510 (TRAPFRAME) và 511 (TRAMPOLINE).',
    ],
    Component: Lab2VmprintSolDfsSlide,
  },
  {
    id: 'lab2-vmprint-sol-flag',
    section: 'lab2',
    phase: 'solution',
    title: 'Cách nhóm giải Task 2 (2): cờ p->printPgtb và syscall printvm()',
    steps: 4,
    stepLabels: L2_FLAG_STEPS,
    notes: [
      'Chương trình user/printpgtbl.c gọi syscall printvm() trước rồi mới gọi exec(argv[1], &argv[1]) trên cùng tiến trình đó.',
      'Trong kernel/sysproc.c, sys_printvm() chỉ bật duy nhất trường p->printPgtb = 1 trong struct proc của tiến trình hiện tại.',
      'Tiếp đó kexec() nạp ảnh ELF mới, gắn p->pagetable = pagetable và giải phóng bảng trang cũ, trong khi giữ nguyên struct proc nên cờ printPgtb vẫn còn.',
      'Ngay trước khi trả argc, nếu p->printPgtb khác 0 thì kexec() gọi vmprint(p->pagetable) rồi đặt p->printPgtb = 0; freeproc() cũng xóa cờ này khi thu hồi slot.',
    ],
    Component: Lab2VmprintSolFlagSlide,
  },
  {
    id: 'lab2-vmprint-verify',
    section: 'lab2',
    phase: 'verify',
    title: 'Kiểm chứng Task 2: giải mã 6 PTE lá thật của printpgtbl echo hi',
    steps: 6,
    stepLabels: L2_VERIFY_PTE_STEPS,
    notes: [
      'Lá L0[0] (0x21fc841b -> PA 0x87f21000) mang cờ 0x1b gồm V R X U: đây là trang mã lệnh text của echo, cấm ghi để tránh tự sửa mã.',
      'Lá L0[1] (0x21fc8c17 -> PA 0x87f23000) mang cờ 0x17 gồm V R W U: đây là trang dữ liệu data/bss, cho phép đọc ghi và tắt quyền thực thi.',
      'Lá L0[2] (0x21fc9007 -> PA 0x87f24000) mang cờ 0x07 chỉ có V R W mà thiếu U: đây là trang canh stack do uvmclear() tạo để bắt tràn ngăn xếp.',
      'Lá L0[3] (0x21fd0817 -> PA 0x87f42000) mang cờ 0x17 gồm V R W U: trang ngăn xếp 4 KB của tiến trình echo.',
      'Lá L0[510] (0x21fc7007 -> PA 0x87f1c000) mang cờ 0x07 (V R W, không U): trang TRAPFRAME ở sát đỉnh, chỉ nhân được phép truy cập.',
      'Lá L0[511] (0x20001c0b -> PA 0x80007000) mang cờ 0x0b (V R X, không U): trang TRAMPOLINE dùng chung giữa không gian user và kernel.',
      'Đề mẫu có thêm lá 509 (trang USYSCALL của bản xv6 khác). Kernel xv6-riscv của nhóm không có USYSCALL nên cây chỉ còn 510 và 511; thiếu 509 là đúng, không phải lỗi.',
    ],
    Component: Lab2VmprintVerifySlide,
  },
  {
    id: 'lab2-pgaccess-problem',
    section: 'lab2',
    phase: 'problem',
    title: 'Bài toán Task 3: phát hiện các trang vừa được truy cập bằng pgaccess()',
    steps: 3,
    stepLabels: L2_PGA_PROB_STEPS,
    notes: [
      'Một tiến trình có thể sở hữu hàng chục trang heap nhưng trong mỗi khoảng thời gian ngắn chỉ đọc ghi vào một vài trang nhất định như P0, P2 và P31.',
      'Syscall pgaccess(base, len, mask) cho phép chương trình hỏi nhân xem những trang nào trong vùng đó vừa được CPU chạm tới, đồng thời xóa dấu vết để đo chu kỳ sau.',
      'Kết quả trả về dưới dạng bitmask 64 bit (ví dụ 0x80000005), làm nền cho bộ thu gom rác (GC) và thuật toán theo dõi tập làm việc (working set).',
    ],
    Component: Lab2PgaccessProblemSlide,
  },
  {
    id: 'lab2-pgaccess-xv6',
    section: 'lab2',
    phase: 'xv6',
    title: 'Phần cứng RISC-V tự bật cờ PTE_A khi xử lý TLB miss',
    steps: 4,
    stepLabels: L2_HW_PTEA_STEPS,
    notes: [
      'Khi chương trình thực thi lệnh load hoặc store vào một địa chỉ ảo, CPU cần đổi địa chỉ đó sang địa chỉ vật lý trước khi chạm RAM.',
      'CPU tra bộ đệm TLB trước; nếu trang chưa có trong TLB thì xảy ra TLB miss.',
      'Bộ duyệt bảng trang phần cứng (Hardware Page Walker) tự duyệt 3 tầng L2 -> L1 -> L0 trong RAM và bật bit số 6 (PTE_A = 1 << 6) ngay trên PTE lá.',
      'Sau đó phần cứng nạp ánh xạ vào TLB để các lần truy cập kế tiếp chạy nhanh; muốn xóa bản đệm cũ trong TLB, nhân phải chạy lệnh sfence_vma().',
    ],
    qa: [LAB2_ORAL[0]],
    Component: Lab2PgaccessXv6Slide,
  },
  {
    id: 'lab2-pgaccess-sol-scan',
    section: 'lab2',
    phase: 'solution',
    title: 'Cách nhóm giải Task 3 (1): vòng lặp walk(), gom mask và xóa PTE_A',
    steps: 4,
    stepLabels: L2_SCAN_STEPS,
    notes: [
      'Trước khi gọi pgaccess(), tiến trình vừa chạm vào các trang P0, P2 và P7 nên phần cứng đã bật cờ PTE_A = 1 ở đúng ba PTE tương ứng.',
      'Trong sys_pgaccess(), vòng lặp đi qua từng trang i và gọi walk(p->pagetable, va + i * PGSIZE, 0) với alloc = 0 để chỉ tra cứu mà không cấp phát thêm bảng trang.',
      'Nếu PTE tồn tại và thỏa đủ ba cờ PTE_V, PTE_U, PTE_A, nhân bật bit thứ i bằng phép mask |= 1UL << i (dùng 1UL kiểu 64 bit để không tràn ở bit >= 32).',
      'Ngay sau khi ghi nhận vào mask, nhân xóa *pte &= ~PTE_A và gọi sfence_vma() sau vòng lặp; trên QEMU thật với 32 trang chạm P0, P2, P31, kết quả là 0x80000005.',
    ],
    Component: Lab2PgaccessSolScanSlide,
  },
  {
    id: 'lab2-pgaccess-sol-tlb',
    section: 'lab2',
    phase: 'solution',
    title: 'Cách nhóm giải Task 3 (2): vì sao bắt buộc gọi sfence_vma()?',
    steps: 4,
    stepLabels: L2_TLB_STEPS,
    notes: [
      'Trong test_clear(), lần ghi đầu buf[3*4096] = 1 nạp mục P3 vào TLB; gọi pgaccess() lần 1 thấy bit 3 bật rồi xóa PTE_A trong RAM về 0.',
      'Nếu nhân quên gọi sfence_vma(), mục P3 cũ (với A=1) vẫn nằm nguyên trong TLB. Khi user ghi lại buf[3*4096] = 2, CPU bị TLB hit nên không quay về RAM, bit A trong RAM vẫn là 0 và test bị FAIL.',
      'Khi có sfence_vma() ngay sau vòng lặp xóa cờ, toàn bộ bản đệm cũ trong TLB bị xóa sạch để đồng bộ với bảng trang trong RAM.',
      'Lần ghi buf[3*4096] = 2 lúc này chắc chắn gặp TLB miss, buộc Hardware Page Walker đọc lại RAM và bật PTE_A = 1, giúp test_clear() đạt PASS.',
    ],
    Component: Lab2PgaccessSolTlbSlide,
  },
  {
    id: 'lab2-pgaccess-verify',
    section: 'lab2',
    phase: 'verify',
    title: 'Kiểm chứng Task 3: chặn biên an toàn và 20/20 PASS trên QEMU',
    steps: 4,
    stepLabels: L2_PGA_VERIFY_STEPS,
    notes: [
      'sys_pgaccess() chặn pages <= 0 hoặc pages > 64, làm tròn va xuống đầu trang bằng PGROUNDDOWN, và kiểm tra pages > (MAXVA - va) / PGSIZE để không bị tràn số cộng.',
      'Nhờ walk(..., 0) và kiểm tra PTE_V cùng PTE_U, các trang sbrklazy() chưa cấp khung hoặc vùng vượt trên p->sz đều trả bit 0 an toàn mà không gây panic.',
      'Cuối hàm, copyout() chỉ chép đúng (pages + 7) / 8 byte sang buffer user nên với 8 trang chỉ ghi 1 byte vào out[0], không ghi đè out[1], đồng thời chặn buffer read-only hay vượt sz.',
      'Chạy pgaccesstest trực tiếp trên QEMU xv6-riscv vượt qua toàn bộ 7 nhóm kiểm thử với kết quả 20/20 PASS.',
    ],
    qa: [LAB2_ORAL[1], LAB2_ORAL[2]],
    Component: Lab2PgaccessVerifySlide,
  },
  {
    id: 'lab2-qa',
    section: 'lab2',
    phase: 'qa',
    title: 'Câu hỏi vấn đáp trọng tâm Lab 2',
    steps: LAB2_QA.length,
    stepLabels: L2_QA_STEPS,
    notes: LAB2_QA.map((q) => `${q.q} ${q.a}`),
    qa: LAB2_QA,
    Component: ({ step }) => (
      <QASlide
        section="lab2"
        title="Câu hỏi vấn đáp trọng tâm Lab 2"
        subtitle="Sv39 · freelist · vmprint · pgaccess & TLB"
        items={LAB2_QA}
        step={step}
        stepLabels={L2_QA_STEPS}
      />
    ),
  },
]
