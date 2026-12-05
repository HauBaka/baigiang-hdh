import DotGrid from '@/components/reactbits/DotGrid'
import StarBorder from '@/components/reactbits/StarBorder'
import { SlideFrame } from '@/deck/SlideFrame'
import { ArrowLabel } from '@/diagram/ArrowLabel'
import { Elbow, type Pt } from '@/diagram/Elbow'
import { Node } from '@/diagram/Node'
import { Packet } from '@/diagram/Packet'
import { DiagramDefs, FONT, T } from '@/diagram/tokens'
import type { SlideDef } from '../types'

function TitleSlide() {
  const cards = [
    { lab: 'LAB 0', title: 'System call trace', sub: 'ecall · trapframe · bitmask' },
    { lab: 'LAB 1', title: 'File & Tiến trình', sub: 'ofile · proc · sysinfo · lock' },
    { lab: 'LAB 2', title: 'Bộ nhớ ảo Sv39', sub: 'freelist · vmprint · pgaccess' },
  ]

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-[var(--paper)] px-20 py-16 text-[var(--ink)]">
      <div className="pointer-events-none absolute inset-0 opacity-25">
        <DotGrid
          dotSize={3}
          gap={38}
          baseColor="#5a6580"
          activeColor="#f08a59"
          opacity={0.45}
          glow={0}
          mouseInteraction={false}
          intro={false}
        />
      </div>

      <div className="relative z-10 flex items-center justify-between border-b border-[var(--rule)] pb-6">
        <span className="mono text-sm uppercase tracking-[0.2em] text-[var(--accent)]">
          Vấn đáp Hệ điều hành
        </span>
        <span className="mono text-sm text-[var(--soft)]">
          xv6-riscv · Nhóm 24120264 · 24120307 · 24120308
        </span>
      </div>

      <div className="relative z-10 my-auto max-w-[1460px]">
        <div className="mb-6">
          <StarBorder
            as="div"
            theme="dark"
            color="#f08a59"
            className="mono px-4 py-1.5 text-xs uppercase tracking-[0.16em]"
          >
            Bài toán · Cách xv6 giải · Cách nhóm giải
          </StarBorder>
        </div>

        <h1 className="serif text-[82px] leading-[1.08] font-normal tracking-[-0.015em] text-[var(--ink)]">
          Từ lời gọi hệ thống đến bộ nhớ ảo trong xv6
        </h1>

        <div className="mt-12 grid grid-cols-3 gap-7">
          {cards.map((c) => (
            <div
              key={c.lab}
              className="rounded-[8px] border border-[var(--rule-solid)] bg-[#393e53]/85 p-7"
            >
              <div className="mono text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">
                {c.lab}
              </div>
              <div className="mt-2.5 text-[26px] font-semibold text-[var(--ink)]">{c.title}</div>
              <div className="mono mt-2.5 text-[15px] text-[var(--muted)]">{c.sub}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-[var(--rule)] pt-5 text-sm text-[var(--soft)]">
        <span className="mono">
          Space / Chạy tiếp: sang chặng kế · R: chạy lại hiệu ứng · D: vẽ · N: ghi chú · K: tra cứu nhanh
        </span>
        <span className="mono">40/40 sysinfotest · 20/20 pgaccesstest</span>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 2: Overview architecture of xv6-riscv on QEMU                */
/* ------------------------------------------------------------------ */
const ARCH_LABELS = [
  '1. Máy ảo QEMU',
  '2. Ảnh đĩa fs.img',
  '3. Không gian User',
  '4. Nhân nguyên khối',
]

function IntroArchSlide({ step }: { step: number }) {
  const pDiskHw: Pt[] = [
    { x: 1340, y: 618 },
    { x: 1200, y: 618 },
  ]
  const pMkfsToRun: Pt[] = [
    { x: 1540, y: 196 },
    { x: 1540, y: 316 },
  ]
  const pRunToDisk: Pt[] = [
    { x: 1540, y: 440 },
    { x: 1540, y: 556 },
  ]
  const pExecLoad: Pt[] = [
    { x: 1340, y: 378 },
    { x: 1200, y: 378 },
  ]
  const pUlibToUsys: Pt[] = [
    { x: 600, y: 134 },
    { x: 670, y: 134 },
  ]
  const pEcall: Pt[] = [
    { x: 1030, y: 196 },
    { x: 1030, y: 316 },
  ]
  const pKrnCpu: Pt[] = [
    { x: 270, y: 440 },
    { x: 270, y: 556 },
  ]
  const pKrnRam: Pt[] = [
    { x: 650, y: 440 },
    { x: 650, y: 556 },
  ]
  const pKrnIo: Pt[] = [
    { x: 1030, y: 440 },
    { x: 1030, y: 556 },
  ]

  return (
    <SlideFrame
      section="intro"
      phase="xv6"
      title="Bức tranh tổng quan: xv6-riscv chạy trên phần cứng giả lập QEMU"
      subtitle="Phần cứng giả lập · Ảnh đĩa fs.img · Không gian user · Nhân nguyên khối"
      step={step}
      steps={4}
      stepLabels={ARCH_LABELS}
    >
      <svg
        viewBox="0 0 1800 720"
        className="h-full w-full"
        role="img"
        aria-labelledby="arch-t arch-d"
      >
        <title id="arch-t">Kiến trúc tổng quan xv6-riscv trên QEMU</title>
        <desc id="arch-d">
          Sơ đồ ba tầng phần cứng QEMU, nhân nguyên khối kernel và không gian người dùng user cùng quy trình đóng gói fs.img.
        </desc>
        <DiagramDefs prefix="arch" />

        {/* Zone 1: User Space */}
        <rect
          x={60}
          y={24}
          width={1180}
          height={196}
          rx={8}
          fill="rgba(115, 159, 223, 0.05)"
          stroke={T.link}
          strokeOpacity={step === 2 ? 0.75 : 0.3}
          strokeDasharray="6 4"
        />
        <text x={88} y={54} fill={T.link} fontSize={14} fontWeight={600} fontFamily={FONT.mono}>
          KHÔNG GIAN NGƯỜI DÙNG (U-MODE · user/)
        </text>

        {/* Zone 2: Monolithic Kernel */}
        <rect
          x={60}
          y={268}
          width={1180}
          height={196}
          rx={8}
          fill="rgba(240, 138, 89, 0.05)"
          stroke={T.accent}
          strokeOpacity={step === 3 ? 0.75 : 0.3}
        />
        <text x={88} y={298} fill={T.accent} fontSize={14} fontWeight={600} fontFamily={FONT.mono}>
          NHÂN NGUYÊN KHỐI (S-MODE · kernel/)
        </text>

        {/* Zone 3: QEMU Hardware */}
        <rect
          x={60}
          y={512}
          width={1180}
          height={192}
          rx={8}
          fill="rgba(156, 175, 143, 0.06)"
          stroke={T.sage}
          strokeOpacity={step === 0 ? 0.75 : 0.3}
        />
        <text x={88} y={540} fill={T.sage} fontSize={14} fontWeight={600} fontFamily={FONT.mono}>
          PHẦN CỨNG GIẢ LẬP QEMU (RISC-V 64-BIT)
        </text>

        {/* Right Zone: Disk Image & Static vs Dynamic */}
        <rect
          x={1308}
          y={24}
          width={452}
          height={680}
          rx={8}
          fill="rgba(191, 192, 192, 0.04)"
          stroke={T.ruleSolid}
          strokeOpacity={step === 1 ? 0.85 : 0.35}
          strokeDasharray="4 4"
        />
        <text x={1336} y={54} fill={T.muted} fontSize={14} fontWeight={600} fontFamily={FONT.mono}>
          CHƯƠNG TRÌNH TĨNH & ẢNH ĐĨA
        </text>

        {/* Connectors */}
        <Elbow points={pDiskHw} tone="sage" prefix="arch" visible flow={step === 0} />
        <ArrowLabel x={1270} y={594} text="VIRTIO" tone="sage" visible />
        {step === 0 && <Packet points={pDiskHw} tone="sage" />}

        <Elbow points={pMkfsToRun} tone="accent" prefix="arch" visible={step >= 1} flow={step === 1} />
        <ArrowLabel x={1540} y={256} text="NẠP ELF" tone="accent" visible={step >= 1} />
        <Elbow points={pRunToDisk} tone="muted" dashed prefix="arch" visible={step >= 1} />
        <ArrowLabel x={1540} y={498} text="LƯU TRỮ" tone="muted" visible={step >= 1} />
        <Elbow points={pExecLoad} tone="accent" prefix="arch" visible={step >= 1} flow={step === 1} />
        <ArrowLabel x={1270} y={354} text="EXEC()" tone="accent" visible={step >= 1} />
        {step === 1 && <Packet points={[...pMkfsToRun, { x: 1540, y: 378 }, ...pExecLoad]} tone="accent" />}

        <Elbow points={pUlibToUsys} tone="link" dashed prefix="arch" visible={step >= 2} flow={step === 2} />
        <Elbow points={pEcall} tone="link" prefix="arch" visible={step >= 2} flow={step === 2} />
        <ArrowLabel x={1030} y={244} text="ECALL" tone="link" visible={step >= 2} />
        {step === 2 && <Packet points={pEcall} tone="link" />}

        <Elbow points={pKrnCpu} tone="accent" prefix="arch" visible={step >= 3} flow={step === 3} />
        <ArrowLabel x={270} y={488} text="SWTCH" tone="accent" visible={step >= 3} />
        <Elbow points={pKrnRam} tone="accent" prefix="arch" visible={step >= 3} flow={step === 3} />
        <ArrowLabel x={650} y={488} text="SATP" tone="accent" visible={step >= 3} />
        <Elbow points={pKrnIo} tone="accent" prefix="arch" visible={step >= 3} flow={step === 3} />
        <ArrowLabel x={1030} y={488} text="MMIO / IRQ" tone="accent" visible={step >= 3} />
        {step === 3 && <Packet points={pKrnRam} tone="accent" />}

        {/* Row 1: User space nodes */}
        <Node
          x={100}
          y={72}
          w={500}
          h={124}
          tag="THƯ VIỆN THUẦN USER"
          title="user/ulib.c · printf · malloc"
          sub="chạy hoàn toàn trong U-mode, không gọi nhân"
          kind={step === 2 ? 'link' : 'default'}
          active={step === 2}
          dim={step < 2}
        />
        <Node
          x={670}
          y={72}
          w={530}
          h={124}
          tag="CỔNG SYSCALL"
          title="user/usys.S (sinh từ usys.pl)"
          sub="nạp số hiệu vào a7 -> gọi ecall xuống nhân"
          kind={step === 2 ? 'focal' : 'default'}
          active={step === 2}
          dim={step < 2}
        />

        {/* Row 2: Kernel nodes */}
        <Node
          x={100}
          y={316}
          w={340}
          h={124}
          tag="TIẾN TRÌNH"
          title="proc[64] & scheduler"
          sub="lập lịch · kfork · kexec"
          kind={step === 3 ? 'focal' : 'store'}
          active={step === 3}
          dim={step < 3 && step !== 1}
        />
        <Node
          x={480}
          y={316}
          w={340}
          h={124}
          tag="BỘ NHỚ ẢO SV39"
          title="kalloc & pagetable"
          sub="bảng trang 3 cấp · phân trang"
          kind={step === 3 ? 'focal' : 'store'}
          active={step === 3}
          dim={step < 3}
        />
        <Node
          x={860}
          y={316}
          w={340}
          h={124}
          tag="TẬP TIN & NGẮT"
          title="ftable · trap · PLIC"
          sub="pipe · inode · UART · disk"
          kind={step === 3 ? 'focal' : 'store'}
          active={step === 3}
          dim={step < 3 && step !== 2}
        />

        {/* Row 3: QEMU hardware nodes */}
        <Node
          x={100}
          y={556}
          w={340}
          h={124}
          tag="BỘ XỬ LÝ"
          title="CPUS = 3 lõi RISC-V 64"
          sub="RV64GC · hartid 0, 1, 2"
          kind={step === 0 ? 'sage' : 'store'}
          active={step === 0}
        />
        <Node
          x={480}
          y={556}
          w={340}
          h={124}
          tag="RAM VẬT LÝ"
          title="128 MB DRAM"
          sub="0x80000000 .. 0x88000000"
          kind={step === 0 ? 'sage' : 'store'}
          active={step === 0}
        />
        <Node
          x={860}
          y={556}
          w={340}
          h={124}
          tag="NGOẠI VI"
          title="VirtIO · UART0 · Timer"
          sub="đĩa ảo · console · ngắt đồng hồ"
          kind={step === 0 ? 'sage' : 'store'}
          active={step === 0}
        />

        {/* Right column nodes */}
        <Node
          x={1340}
          y={72}
          w={392}
          h={124}
          tag="ĐÓNG GÓI ĐĨA"
          title="mkfs -> fs.img"
          sub="chứa tệp ELF tĩnh: _sh, _grep, _trace"
          kind={step === 1 ? 'focal' : 'default'}
          active={step === 1}
          dim={step < 1}
        />
        <Node
          x={1340}
          y={316}
          w={392}
          h={124}
          tag="TĨNH vs ĐỘNG"
          title="Chương trình -> Tiến trình"
          sub="tệp trên đĩa vs proc[] đang chạy ở RAM"
          kind={step === 1 ? 'link' : 'default'}
          active={step === 1}
          dim={step < 1}
        />
        <Node
          x={1340}
          y={556}
          w={392}
          h={124}
          tag="Ổ ĐĨA ẢO QEMU"
          title="VirtIO Block (fs.img)"
          sub="cung cấp khối dữ liệu cho nhân"
          kind={step === 0 || step === 1 ? 'sage' : 'store'}
          active={step === 0}
        />
      </svg>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 3: Hardware privilege levels M-mode / S-mode / U-mode        */
/* ------------------------------------------------------------------ */
const PRIV_LABELS = [
  '1. Khởi động M-mode',
  '2. Cách ly ở U-mode',
  '3. Thư viện vs Syscall',
  '4. Toàn quyền S-mode',
]

function IntroPrivSlide({ step }: { step: number }) {
  const pMret: Pt[] = [
    { x: 310, y: 600 },
    { x: 310, y: 496 },
  ]
  const pDeleg: Pt[] = [
    { x: 600, y: 645 },
    { x: 540, y: 645 },
  ]
  const pBlock: Pt[] = [
    { x: 1420, y: 216 },
    { x: 1420, y: 284 },
  ]
  const pLibCall: Pt[] = [
    { x: 275, y: 216 },
    { x: 275, y: 244 },
    { x: 430, y: 244 },
    { x: 430, y: 216 },
  ]
  const pEcallDown: Pt[] = [
    { x: 785, y: 216 },
    { x: 785, y: 372 },
  ]
  const pKernelRun: Pt[] = [
    { x: 1120, y: 434 },
    { x: 1180, y: 434 },
  ]
  const pSretUp: Pt[] = [
    { x: 1440, y: 372 },
    { x: 1440, y: 290 },
    { x: 870, y: 290 },
    { x: 870, y: 216 },
  ]

  return (
    <SlideFrame
      section="intro"
      phase="xv6"
      title="Hai mức đặc quyền phần cứng: vì sao phải tách U-mode và S-mode?"
      subtitle="M-mode ủy quyền khi khởi động · U-mode bị cách ly · Chỉ vào S-mode qua cổng ecall"
      step={step}
      steps={4}
      stepLabels={PRIV_LABELS}
    >
      <svg
        viewBox="0 0 1800 720"
        className="h-full w-full"
        role="img"
        aria-labelledby="priv-t priv-d"
      >
        <title id="priv-t">Phân tách mức đặc quyền M-mode, S-mode và U-mode trong RISC-V</title>
        <desc id="priv-d">
          M-mode khởi động và ủy quyền bẫy xuống S-mode; tiến trình user chạy trong U-mode bị chặn lệnh đặc quyền và phải dùng ecall để nhờ nhân xử lý.
        </desc>
        <DiagramDefs prefix="priv" />

        {/* Band 1: U-mode */}
        <rect
          x={48}
          y={20}
          width={1704}
          height={232}
          rx={8}
          fill="rgba(115, 159, 223, 0.05)"
          stroke={T.link}
          strokeOpacity={step === 1 || step === 2 ? 0.75 : 0.3}
          strokeDasharray="6 4"
        />
        <text x={76} y={50} fill={T.link} fontSize={14} fontWeight={600} fontFamily={FONT.mono}>
          U-MODE (USER SPACE · BẢNG TRANG RIÊNG · CHỈ ĐƯỢC CHẠY TRANG CÓ CỜ PTE_U = 1)
        </text>

        {/* Hardware privilege barrier */}
        <line
          x1={48}
          y1={288}
          x2={1752}
          y2={288}
          stroke={step === 1 ? T.red : T.ruleSolid}
          strokeWidth={step === 1 ? 2.2 : 1.2}
          strokeDasharray="8 6"
          opacity={step === 1 ? 0.9 : 0.45}
        />

        {/* Band 2: S-mode */}
        <rect
          x={48}
          y={324}
          width={1704}
          height={196}
          rx={8}
          fill="rgba(240, 138, 89, 0.05)"
          stroke={T.accent}
          strokeOpacity={step === 3 ? 0.78 : 0.32}
        />
        <text x={76} y={354} fill={T.accent} fontSize={14} fontWeight={600} fontFamily={FONT.mono}>
          S-MODE (SUPERVISOR · NHÂN XV6 TOÀN QUYỀN BẢNG TRANG, RAM VÀ NGOẠI VI)
        </text>

        {/* Band 3: M-mode */}
        <rect
          x={48}
          y={568}
          width={1704}
          height={136}
          rx={8}
          fill="rgba(156, 175, 143, 0.06)"
          stroke={T.sage}
          strokeOpacity={step === 0 ? 0.78 : 0.3}
        />
        <text x={76} y={592} fill={T.sage} fontSize={13} fontWeight={600} fontFamily={FONT.mono}>
          M-MODE (MACHINE MODE · CHỈ DÙNG LÚC KHỞI ĐỘNG TRONG kernel/start.c)
        </text>

        {/* Connectors */}
        <Elbow points={pDeleg} tone="sage" prefix="priv" visible flow={step === 0} />
        <Elbow points={pMret} tone="sage" prefix="priv" visible flow={step === 0} />
        <ArrowLabel x={310} y={542} text="MRET -> MAIN()" tone="sage" visible />
        {step === 0 && <Packet points={pMret} tone="sage" />}

        <Elbow points={pBlock} tone="red" dashed prefix="priv" visible={step >= 1} flow={step === 1} />
        <ArrowLabel x={1420} y={288} text="BỊ CHẶN · SCAUSE = 2" tone="red" visible={step >= 1} />
        {step === 1 && <Packet points={pBlock} tone="red" />}

        <Elbow points={pLibCall} tone="link" dashed prefix="priv" visible={step >= 2} flow={step === 2} />
        <ArrowLabel x={352} y={244} text="CALL NỘI BỘ U-MODE" tone="link" visible={step >= 2} />
        <Elbow points={pEcallDown} tone="accent" prefix="priv" visible={step >= 2} flow={step === 2} />
        <ArrowLabel x={785} y={288} text="CỔNG ECALL" tone="accent" visible={step >= 2} />
        {step === 2 && <Packet points={pEcallDown} tone="accent" />}

        <Elbow points={pKernelRun} tone="accent" prefix="priv" visible={step >= 3} flow={step === 3} />
        <Elbow points={pSretUp} tone="sage" dashed prefix="priv" visible={step >= 3} flow={step === 3} />
        <ArrowLabel x={1156} y={290} text="SRET -> A0 (HẠ VỀ U-MODE)" tone="sage" visible={step >= 3} />
        {step === 3 && <Packet points={pSretUp} tone="sage" />}

        {/* U-mode Nodes */}
        <Node
          x={80}
          y={72}
          w={420}
          h={144}
          tag="HÀM THƯ VIỆN THƯỜNG"
          title="strlen() · atoi() · strcmp()"
          sub="nhảy call trực tiếp trong U-mode, không trap"
          kind={step === 2 ? 'link' : 'default'}
          active={step === 2}
          dim={step < 1}
        />
        <Node
          x={580}
          y={72}
          w={420}
          h={144}
          tag="SYSTEM CALL"
          title="read() · fork() · trace()"
          sub="bắt buộc đi qua usys.S -> ecall xuống nhân"
          kind={step === 2 ? 'focal' : 'link'}
          active={step === 2}
          dim={step < 1}
        />
        <Node
          x={1080}
          y={72}
          w={640}
          h={144}
          tag="CÁCH LY PHẦN CỨNG"
          title="Chạm CSR (satp, stvec) hoặc thiết bị"
          sub="phần cứng chặn ngay (scause = 2) -> không thể phá nhân"
          kind={step === 1 ? 'red' : 'dim'}
          active={step === 1}
          dim={step !== 1}
        />

        {/* S-mode Nodes */}
        <Node
          x={80}
          y={372}
          w={460}
          h={124}
          tag="KHỞI TẠO NHÂN"
          title="main() trong kernel/main.c"
          sub="kinit · kvminit · procinit · scheduler()"
          kind={step === 0 ? 'sage' : 'store'}
          active={step === 0}
        />
        <Node
          x={600}
          y={372}
          w={520}
          h={124}
          tag="XỬ LÝ TRONG NHÂN"
          title="Đổi bảng trang · đọc RAM/đĩa"
          sub="kiểm tra biên user · chạy hàm syscalls[num]()"
          kind={step === 3 ? 'focal' : 'store'}
          active={step === 3}
          dim={step < 2}
        />
        <Node
          x={1180}
          y={372}
          w={540}
          h={124}
          tag="TRẢ VỀ AN TOÀN"
          title="Ghi a0 = ret · xóa SPP · sret"
          sub="khôi phục 31 thanh ghi rồi hạ về U-mode"
          kind={step === 3 ? 'sage' : 'dim'}
          active={step === 3}
          dim={step < 3}
        />

        {/* M-mode Nodes */}
        <Node
          x={80}
          y={600}
          w={460}
          h={92}
          tag="KERNEL/START.C"
          title="start() đặt mepc = main"
          sub="đặt MPP = S-mode rồi chạy lệnh mret"
          kind={step === 0 ? 'sage' : 'dim'}
          active={step === 0}
          dim={step > 0}
        />
        <Node
          x={600}
          y={600}
          w={1120}
          h={92}
          tag="ỦY QUYỀN PHẦN CỨNG"
          title="Ghi medeleg · mideleg = 0xffff · cấu hình PMP"
          sub="mọi ngoại lệ, ecall và ngắt ngoại vi đi thẳng vào S-mode, không quay lại M-mode"
          kind={step === 0 ? 'store' : 'dim'}
          dim={step > 0}
        />
      </svg>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 4: 3-act roadmap across all 3 labs                           */
/* ------------------------------------------------------------------ */
const ROADMAP_LABELS = ['1. Mạch trình bày', '2. Lab 0: trace', '3. Lab 1: sysinfo', '4. Lab 2: bộ nhớ']

function RoadmapSlide({ step }: { step: number }) {
  const p12: Pt[] = [
    { x: 520, y: 184 },
    { x: 660, y: 184 },
  ]
  const p23: Pt[] = [
    { x: 1120, y: 184 },
    { x: 1260, y: 184 },
  ]
  const down0: Pt[] = [
    { x: 310, y: 268 },
    { x: 310, y: 456 },
  ]
  const down1: Pt[] = [
    { x: 890, y: 268 },
    { x: 890, y: 456 },
  ]
  const down2: Pt[] = [
    { x: 1470, y: 268 },
    { x: 1470, y: 456 },
  ]

  return (
    <SlideFrame
      section="intro"
      title="Cấu trúc trình bày 3 chặng cho từng bài lab"
      subtitle="Mỗi cơ chế đều đi từ bài toán đến nền tảng xv6 rồi tới lời giải của nhóm"
      step={step}
      steps={4}
      stepLabels={ROADMAP_LABELS}
    >
      <svg
        viewBox="0 0 1800 720"
        className="h-full w-full"
        role="img"
        aria-labelledby="rm-title rm-desc"
      >
        <title id="rm-title">Cấu trúc 3 chặng cho 3 bài lab xv6</title>
        <desc id="rm-desc">
          Mỗi bài lab trình bày lần lượt bài toán, cách xv6 đã thiết kế sẵn và cách nhóm cài đặt mở rộng.
        </desc>
        <DiagramDefs prefix="rm" />

        <text x={900} y={56} fill={T.soft} fontSize={14} fontFamily={FONT.mono} textAnchor="middle" letterSpacing="0.16em">
          MẠCH TRÌNH BÀY THỐNG NHẤT
        </text>

        {/* Top flow connectors */}
        <Elbow points={p12} tone="link" prefix="rm" visible flow={step === 0} />
        <ArrowLabel x={590} y={162} text="KHẢO SÁT" tone="link" visible />
        <Elbow points={p23} tone="accent" prefix="rm" visible flow={step === 0} />
        <ArrowLabel x={1190} y={162} text="MỞ RỘNG" tone="accent" visible />
        {step === 0 && <Packet points={[...p12, { x: 890, y: 184 }, ...p23]} tone="accent" duration={0.9} />}

        {/* Vertical links into the 3 labs */}
        <Elbow points={down0} tone={step === 1 ? 'accent' : 'muted'} prefix="rm" visible={step >= 1} flow={step === 1} />
        <Elbow points={down1} tone={step === 2 ? 'accent' : 'muted'} prefix="rm" visible={step >= 2} flow={step === 2} />
        <Elbow points={down2} tone={step === 3 ? 'accent' : 'muted'} prefix="rm" visible={step >= 3} flow={step === 3} />
        {step === 1 && <Packet points={down0} tone="accent" />}
        {step === 2 && <Packet points={down1} tone="accent" />}
        {step === 3 && <Packet points={down2} tone="accent" />}

        {/* Top row: 3 acts */}
        <Node
          x={100}
          y={104}
          w={420}
          h={160}
          tag="CHẶNG 1"
          title="1. Nêu bài toán"
          sub="cần làm gì · vướng giới hạn nào"
          kind="store"
          active={step === 0}
        />
        <Node
          x={660}
          y={104}
          w={460}
          h={160}
          tag="CHẶNG 2"
          title="2. Cách xv6 đang giải"
          sub="cơ chế sẵn có của nhân & phần cứng"
          kind="link"
          active={step === 0}
        />
        <Node
          x={1260}
          y={104}
          w={440}
          h={160}
          tag="CHẶNG 3"
          title="3. Cách nhóm giải & Kiểm chứng"
          sub="diff thực tế · chạy QEMU đối chiếu"
          kind="focal"
          active={step === 0}
        />

        {/* Bottom row: 3 Labs */}
        <Node
          x={100}
          y={456}
          w={440}
          h={176}
          tag="LAB 0 · 12 SLIDE"
          title="System call trace"
          sub="ecall · trapframe · bitmask"
          kind={step === 1 ? 'focal' : 'default'}
          dim={step > 0 && step !== 1}
        />
        <Node
          x={680}
          y={456}
          w={440}
          h={176}
          tag="LAB 1 · 18 SLIDE"
          title="File, Tiến trình & sysinfo"
          sub="ofile · proc · swtch · khóa"
          kind={step === 2 ? 'focal' : 'default'}
          dim={step > 0 && step !== 2}
        />
        <Node
          x={1260}
          y={456}
          w={440}
          h={176}
          tag="LAB 2 · 18 SLIDE"
          title="Bộ nhớ ảo Sv39"
          sub="free_ram · vmprint · pgaccess"
          kind={step === 3 ? 'focal' : 'default'}
          dim={step > 0 && step !== 3}
        />
      </svg>
    </SlideFrame>
  )
}

export const INTRO_SLIDES: SlideDef[] = [
  {
    id: 'intro-title',
    section: 'intro',
    title: 'Vấn đáp Hệ điều hành: xv6-riscv',
    steps: 1,
    notes: [
      'Bài trình bày tổng hợp toàn bộ 3 bài lab trên xv6-riscv của nhóm 24120264, 24120307 và 24120308: Lab 0 (trace), Lab 1 (sysinfo) và Lab 2 (bộ nhớ ảo Sv39). Nhấn K bất kỳ lúc nào để mở tra cứu nhanh.',
    ],
    Component: TitleSlide,
  },
  {
    id: 'intro-arch',
    section: 'intro',
    phase: 'xv6',
    title: 'Bức tranh tổng quan: xv6-riscv chạy trên phần cứng giả lập QEMU',
    steps: 4,
    stepLabels: ARCH_LABELS,
    notes: [
      'QEMU giả lập phần cứng RISC-V 64-bit với CPUS = 3 lõi CPU, 128 MB RAM vật lý nằm tại dải 0x80000000 đến 0x88000000 cùng ổ đĩa VirtIO gắn tệp fs.img.',
      'Khi biên dịch, công cụ mkfs đóng gói các chương trình người dùng (_sh, _grep, _trace) thành ảnh đĩa fs.img. Tệp ELF trên đĩa là chương trình tĩnh, còn khi exec() nạp vào RAM và gắn với một struct proc mới trở thành tiến trình đang chạy.',
      'Ở tầng user/, các hàm thư viện như ulib.c chạy thuần trong U-mode, còn khi cần dịch vụ hệ điều hành thì chương trình gọi stub trong usys.S để thực thi lệnh ecall xuống nhân.',
      'Nhân xv6 theo kiến trúc nguyên khối: toàn bộ bảng tiến trình proc[], bảng tập tin mở ftable, bộ nhớ ảo Sv39 và trình xử lý ngắt đều nằm chung trong không gian đặc quyền kernel/.',
    ],
    Component: IntroArchSlide,
  },
  {
    id: 'intro-priv',
    section: 'intro',
    phase: 'xv6',
    title: 'Hai mức đặc quyền phần cứng: vì sao phải tách U-mode và S-mode?',
    steps: 4,
    stepLabels: PRIV_LABELS,
    notes: [
      'Khi máy mới bật, CPU chạy ở M-mode trong kernel/start.c, cấu hình PMP và ủy quyền toàn bộ bẫy cùng ngắt xuống S-mode qua medeleg và mideleg, rồi dùng mret nhảy vào main().',
      'Mọi tiến trình người dùng chạy trong U-mode với bảng trang riêng chỉ truy cập được các trang có cờ PTE_U = 1; nếu cố sửa CSR như satp, stvec hoặc chạm thiết bị ngoại vi, phần cứng lập tức chặn bằng ngoại lệ scause = 2.',
      'Điểm cần phân biệt rõ: hàm thư viện thường như strlen hay atoi chỉ nhảy call nội bộ trong U-mode, còn system call như read, fork, trace bắt buộc phải đi qua cổng ecall.',
      'Trong S-mode, nhân toàn quyền chuyển bảng trang, truy cập RAM hay đĩa, kiểm tra an toàn rồi ghi kết quả vào a0 trước khi dùng sret hạ quyền về U-mode.',
    ],
    Component: IntroPrivSlide,
  },
  {
    id: 'intro-roadmap',
    section: 'intro',
    title: 'Cấu trúc trình bày 3 chặng cho từng bài lab',
    steps: 4,
    stepLabels: ROADMAP_LABELS,
    notes: [
      'Mỗi phần đều đi theo đúng ba bước: đặt bài toán cụ thể, xem xv6 đã có sẵn cơ chế gì, rồi mới xem đoạn mã nhóm thêm vào.',
      'Lab 0 gồm 12 slide đi từ bài toán theo dõi syscall, toàn bộ luồng nối 7 tệp và trampoline, đến cách cài đặt tracemask và chương trình user/trace.c.',
      'Lab 1 gồm 18 slide chia thành ba cụm: tập tin mở, tiến trình với bộ lập lịch, và thiết kế sysinfo tránh tràn stack lẫn deadlock.',
      'Lab 2 gồm 18 slide đi qua nền tảng Sv39 trước rồi tách riêng ba bài tập: free_ram, vmprint và pgaccess.',
    ],
    Component: RoadmapSlide,
  },
]
