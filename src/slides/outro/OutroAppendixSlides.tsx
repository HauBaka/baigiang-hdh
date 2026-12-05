import parseDiff from 'parse-diff'
import { motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { DiffViewer } from '@/code/DiffViewer'
import { getFile } from '@/code/extract'
import CountUp from '@/components/reactbits/CountUp'
import DotGrid from '@/components/reactbits/DotGrid'
import StarBorder from '@/components/reactbits/StarBorder'
import { SlideFrame } from '@/deck/SlideFrame'
import { Elbow } from '@/diagram/Elbow'
import { Packet } from '@/diagram/Packet'
import { DiagramDefs, FONT, T } from '@/diagram/tokens'
import type { SlideDef } from '../types'

interface FileHeatRow {
  file: string
  lab0: number
  lab1: number
  lab2: number
  total: number
}

function usePatchHeatmap(): { rows: FileHeatRow[]; totals: [number, number, number] } {
  return useMemo(() => {
    const patches = [
      parseDiff(getFile('patches/lab0.patch')),
      parseDiff(getFile('patches/lab1.patch')),
      parseDiff(getFile('patches/lab2.patch')),
    ]
    const map = new Map<string, [number, number, number]>()
    const totals: [number, number, number] = [0, 0, 0]

    patches.forEach((files, labIdx) => {
      for (const f of files) {
        const name = f.to && f.to !== '/dev/null' ? f.to : f.from ?? 'unknown'
        const churn = f.additions + f.deletions
        totals[labIdx] += churn
        const cur = map.get(name) ?? [0, 0, 0]
        cur[labIdx] += churn
        map.set(name, cur)
      }
    })

    const rows: FileHeatRow[] = [...map.entries()]
      .map(([file, [lab0, lab1, lab2]]) => ({
        file,
        lab0,
        lab1,
        lab2,
        total: lab0 + lab1 + lab2,
      }))
      .sort((a, b) => {
        const aKernel = a.file.startsWith('kernel/') ? 0 : 1
        const bKernel = b.file.startsWith('kernel/') ? 0 : 1
        if (aKernel !== bKernel) return aKernel - bKernel
        return b.total - a.total
      })

    return { rows, totals }
  }, [])
}

function cellBg(val: number, maxVal: number, isAccent: boolean): string {
  if (val === 0) return 'rgba(245,245,245,0.03)'
  const ratio = Math.min(1, 0.22 + (val / Math.max(1, maxVal)) * 0.78)
  return isAccent
    ? `rgba(240, 138, 89, ${(ratio * 0.45).toFixed(2)})`
    : `rgba(115, 159, 223, ${(ratio * 0.4).toFixed(2)})`
}

const HEAT_STEPS = ['1. File nhân cốt yếu', '2. Lab 0 (trace)', '3. Lab 1 (sysinfo)', '4. Lab 2 (memory)']

function HeatmapSlide({ step }: { step: number }) {
  const { rows, totals } = usePatchHeatmap()
  const maxCell = useMemo(
    () => Math.max(1, ...rows.flatMap((r) => [r.lab0, r.lab1, r.lab2])),
    [rows],
  )
  const kernelRows = rows.filter((r) => r.file.startsWith('kernel/'))
  const userRows = rows.filter((r) => !r.file.startsWith('kernel/'))
  const visibleRows = step === 0 ? kernelRows : [...kernelRows, ...userRows]
  const activeLab = step === 1 ? 0 : step === 2 ? 1 : step === 3 ? 2 : -1

  return (
    <SlideFrame
      section="outro"
      phase="verify"
      title="Bản đồ thay đổi mã nguồn qua 3 bài lab"
      subtitle="Đếm tự động từ lab0_patch, lab1_patch, lab2_patch"
      step={step}
      steps={4}
      stepLabels={HEAT_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-8 flex min-h-0 flex-col overflow-hidden rounded-[6px] border border-[var(--rule-solid)] bg-[var(--paper-3)]">
          <div className="mono grid grid-cols-12 border-b border-[var(--rule)] bg-[var(--paper-2)] px-4 py-2.5 text-xs uppercase tracking-widest text-[var(--soft)]">
            <div className="col-span-5">File</div>
            <div className="col-span-2 text-center" style={{ color: activeLab === 0 ? T.accent : undefined }}>
              Lab 0
            </div>
            <div className="col-span-2 text-center" style={{ color: activeLab === 1 ? T.accent : undefined }}>
              Lab 1
            </div>
            <div className="col-span-2 text-center" style={{ color: activeLab === 2 ? T.accent : undefined }}>
              Lab 2
            </div>
            <div className="col-span-1 text-right">Tổng</div>
          </div>

          <div className="thin-scroll flex-1 divide-y divide-[var(--rule)] overflow-y-auto px-2 py-1">
            {visibleRows.map((row) => {
              const hotAcrossAll = row.lab0 > 0 && row.lab1 > 0 && row.lab2 > 0
              return (
                <div
                  key={row.file}
                  className="mono grid grid-cols-12 items-center gap-2 px-2 py-1.5 text-[15px]"
                >
                  <div className="col-span-5 flex items-center gap-2 truncate">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{
                        background: hotAcrossAll
                          ? T.accent
                          : row.file.startsWith('kernel/')
                            ? T.link
                            : T.sage,
                      }}
                    />
                    <span className="truncate text-[var(--ink)]">{row.file}</span>
                  </div>
                  {[row.lab0, row.lab1, row.lab2].map((val, ci) => {
                    const isFocusCol = activeLab === ci
                    return (
                      <div
                        key={ci}
                        className="col-span-2 rounded-[4px] border py-1 text-center tabular-nums transition-colors"
                        style={{
                          borderColor: isFocusCol && val > 0 ? T.accent : 'rgba(245,245,245,0.08)',
                          background: cellBg(val, maxCell, isFocusCol || hotAcrossAll),
                          color: val > 0 ? T.ink : T.soft,
                        }}
                      >
                        {val > 0 ? val : '.'}
                      </div>
                    )
                  })}
                  <div className="col-span-1 text-right font-semibold tabular-nums text-[var(--muted)]">
                    {row.total}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="col-span-4 flex flex-col justify-between gap-4" data-visual-pane="true">
          {[
            { idx: 0, tag: 'LAB 0 · TRACE', lines: totals[0], desc: 'Đường vào syscall và bitmask theo tiến trình.' },
            { idx: 1, tag: 'LAB 1 · SYSINFO', lines: totals[1], desc: 'Thu thập file, tiến trình, nsched và thứ tự khóa.' },
            { idx: 2, tag: 'LAB 2 · MEMORY', lines: totals[2], desc: 'free_ram, DFS vmprint và quét PTE_A kèm sfence_vma.' },
          ].map((card) => {
            const focused = activeLab === card.idx || step === 0
            return (
              <motion.div
                key={card.tag}
                animate={{
                  borderColor: activeLab === card.idx ? T.accent : T.ruleSolid,
                  backgroundColor: activeLab === card.idx ? T.accentTint : T.paper2,
                  opacity: focused ? 1 : 0.42,
                }}
                className="flex flex-1 flex-col justify-between rounded-[6px] border p-5"
              >
                <div className="mono text-xs font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
                  {card.tag}
                </div>
                <div className="mono my-2 flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-[var(--ink)]">
                    <CountUp to={card.lines} duration={0.75} />
                  </span>
                  <span className="text-sm text-[var(--soft)]">dòng diff</span>
                </div>
                <p className="text-[16px] leading-relaxed text-[var(--muted)]">{card.desc}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </SlideFrame>
  )
}

function ThanksSlide({ step }: { step: number }) {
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

      <div className="relative z-10 flex items-center justify-between border-b border-[var(--rule)] pb-5">
        <span className="mono text-sm uppercase tracking-[0.2em] text-[var(--accent)]">
          Kết thúc phần trình bày
        </span>
        <span className="mono text-sm text-[var(--soft)]">24120264 · 24120307 · 24120308</span>
      </div>

      <div className="relative z-10 my-auto max-w-[1340px]">
        <h1 className="serif text-[86px] leading-[1.06] font-normal text-[var(--ink)]">
          Cảm ơn thầy đã lắng nghe
        </h1>
        <p className="mt-6 text-2xl text-[var(--muted)]">
          Sẵn sàng trả lời câu hỏi vấn đáp và mở diff trực tiếp theo từng file ở 3 slide phụ lục kế tiếp.
        </p>

        <motion.div animate={{ opacity: step >= 0 ? 1 : 0.7 }} className="mt-10 flex items-center gap-5">
          <StarBorder as="div" theme="dark" color="#f08a59" className="mono text-sm">
            Phụ lục diff tương tác: Lab 0 · Lab 1 · Lab 2
          </StarBorder>
          <span className="mono text-sm text-[var(--soft)]">
            Bấm O xem lưới slide · D vẽ giải thích · N mở ghi chú
          </span>
        </motion.div>
      </div>

      <div className="relative z-10 border-t border-[var(--rule)] pt-5 font-mono text-xs text-[var(--soft)]">
        xv6-riscv · 40/40 sysinfotest PASS · 20/20 pgaccesstest PASS
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Interactive Appendix: File Map SVG + synced DiffViewer             */
/* ------------------------------------------------------------------ */
function AppendixDiffSlide({
  patchPath,
  heading,
  subtitle,
  prefix,
  step,
}: {
  patchPath: string
  heading: string
  subtitle: string
  prefix: string
  step: number
}) {
  const files = useMemo(() => {
    const parsed = parseDiff(getFile(patchPath))
    return parsed.map((f) => ({
      name: f.to && f.to !== '/dev/null' ? f.to : f.from ?? 'unknown',
      adds: f.additions,
      dels: f.deletions,
      isKernel: (f.to ?? f.from ?? '').startsWith('kernel/'),
    }))
  }, [patchPath])

  const [selectedFile, setSelectedFile] = useState<string | null>(null)
  const kernelFiles = files.filter((f) => f.isKernel)
  const userFiles = files.filter((f) => !f.isKernel)

  const ordered = [...kernelFiles, ...userFiles]
  const activeIdx = selectedFile ? ordered.findIndex((f) => f.name === selectedFile) : -1
  const rowH = Math.min(56, Math.floor(620 / Math.max(1, ordered.length)))

  return (
    <SlideFrame
      section="appendix"
      title={heading}
      subtitle={subtitle}
      step={step}
      steps={1}
    >
      <div className="grid h-full grid-cols-12 gap-7">
        {/* Left: Interactive file map SVG */}
        <div className="col-span-4 flex min-h-0 flex-col rounded-[6px] border border-[var(--rule-solid)] bg-[var(--paper-3)] p-4">
          <div className="mb-3 flex items-center justify-between border-b border-[var(--rule)] pb-2">
            <span className="mono text-xs font-bold uppercase tracking-widest text-[var(--accent)]">
              Chọn file trên sơ đồ để lọc diff
            </span>
            {selectedFile && (
              <button
                type="button"
                onClick={() => setSelectedFile(null)}
                className="mono text-xs text-[var(--link)] hover:underline"
              >
                Hiện tất cả
              </button>
            )}
          </div>

          <svg viewBox="0 0 460 660" className="min-h-0 flex-1 w-full">
            <DiagramDefs prefix={prefix} />

            {/* Vertical spine */}
            <line x1={32} y1={24} x2={32} y2={ordered.length * rowH + 8} stroke={T.ruleSolid} strokeWidth={1.6} />

            {ordered.map((f, i) => {
              const y = 20 + i * rowH
              const cy = y + (rowH - 10) / 2
              const isSelected = selectedFile === f.name
              const tone = isSelected ? 'accent' : f.isKernel ? 'link' : 'sage'
              const stroke = isSelected ? T.accent : f.isKernel ? T.link : T.sage

              return (
                <g
                  key={f.name}
                  onClick={() => setSelectedFile(isSelected ? null : f.name)}
                  className="cursor-pointer"
                >
                  <Elbow
                    points={[
                      { x: 32, y: cy },
                      { x: 64, y: cy },
                    ]}
                    tone={isSelected ? 'accent' : 'muted'}
                    prefix={prefix}
                    noHead
                    flow={isSelected}
                  />
                  {isSelected && (
                    <Packet
                      points={[
                        { x: 32, y: cy },
                        { x: 440, y: cy },
                      ]}
                      tone="accent"
                    />
                  )}
                  <rect
                    x={64}
                    y={y}
                    width={376}
                    height={rowH - 10}
                    rx={6}
                    fill={isSelected ? T.accentTint : T.paper2}
                    stroke={isSelected ? T.accent : T.ruleSolid}
                    strokeWidth={isSelected ? 2 : 1}
                  />
                  <circle cx={82} cy={cy} r={4.5} fill={stroke} />
                  <text
                    x={98}
                    y={cy + 5}
                    fill={T.ink}
                    fontSize={14}
                    fontWeight={isSelected ? 700 : 500}
                    fontFamily={FONT.mono}
                  >
                    {f.name}
                  </text>
                  <text
                    x={426}
                    y={cy + 5}
                    fill={tone === 'accent' ? T.accent : T.sage}
                    fontSize={12.5}
                    fontFamily={FONT.mono}
                    textAnchor="end"
                  >
                    +{f.adds}
                    {f.dels > 0 ? ` -${f.dels}` : ''}
                  </text>
                </g>
              )
            })}

            {activeIdx >= 0 && (
              <Elbow
                points={[
                  { x: 440, y: 20 + activeIdx * rowH + (rowH - 10) / 2 },
                  { x: 458, y: 20 + activeIdx * rowH + (rowH - 10) / 2 },
                ]}
                tone="accent"
                prefix={prefix}
              />
            )}
          </svg>
        </div>

        {/* Right: Synced DiffViewer */}
        <div className="col-span-8 min-h-0">
          <DiffViewer
            patchPath={patchPath}
            heading={heading}
            selectedFile={selectedFile}
            onSelectFile={setSelectedFile}
          />
        </div>
      </div>
    </SlideFrame>
  )
}

export const OUTRO_SLIDES: SlideDef[] = [
  {
    id: 'outro-heatmap',
    section: 'outro',
    phase: 'verify',
    title: 'Bản đồ thay đổi mã nguồn qua 3 bài lab',
    steps: 4,
    stepLabels: HEAT_STEPS,
    notes: [
      'Năm file nhân được sửa xuyên suốt cả 3 bài lab là proc.h, proc.c, syscall.h, syscall.c và sysproc.c.',
      'Lab 0 gọn nhất vì tập trung vào giao diện syscall trace và bitmask.',
      'Lab 1 có khối lượng thay đổi lớn nhất do thêm cấu trúc sysinfo, hai hàm thu thập và 9 nhóm kiểm thử.',
      'Lab 2 mở rộng sang tầng bộ nhớ ảo (kalloc.c, vm.c, exec.c, riscv.h) để đo RAM trống, in bảng trang và quét PTE_A.',
    ],
    Component: HeatmapSlide,
  },
  {
    id: 'outro-thanks',
    section: 'outro',
    title: 'Cảm ơn và sẵn sàng vấn đáp',
    steps: 1,
    notes: [
      'Kết thúc phần trình bày chính. Ba slide phụ lục kế tiếp cho phép bấm trực tiếp vào từng file trên sơ đồ để xem git diff tương ứng.',
    ],
    Component: ThanksSlide,
  },
]

export const APPENDIX_SLIDES: SlideDef[] = [
  {
    id: 'appendix-diff-lab0',
    section: 'appendix',
    title: 'Phụ lục diff: Lab 0 (trace)',
    steps: 1,
    notes: [
      'Bấm vào từng nút file bên trái để lọc nhanh đúng đoạn diff của Lab 0 trong khung bên phải.',
    ],
    Component: ({ step }) => (
      <AppendixDiffSlide
        patchPath="patches/lab0.patch"
        heading="Phụ lục diff: Lab 0 (trace)"
        subtitle="labs/lab0_patch.txt"
        prefix="ap0"
        step={step}
      />
    ),
  },
  {
    id: 'appendix-diff-lab1',
    section: 'appendix',
    title: 'Phụ lục diff: Lab 1 (sysinfo)',
    steps: 1,
    notes: [
      'Bấm vào từng nút file bên trái để lọc nhanh đúng đoạn diff của Lab 1 trong khung bên phải.',
    ],
    Component: ({ step }) => (
      <AppendixDiffSlide
        patchPath="patches/lab1.patch"
        heading="Phụ lục diff: Lab 1 (sysinfo)"
        subtitle="labs/lab1_patch.txt"
        prefix="ap1"
        step={step}
      />
    ),
  },
  {
    id: 'appendix-diff-lab2',
    section: 'appendix',
    title: 'Phụ lục diff: Lab 2 (memory)',
    steps: 1,
    notes: [
      'Bấm vào từng nút file bên trái để lọc nhanh đúng đoạn diff của Lab 2 trong khung bên phải.',
    ],
    Component: ({ step }) => (
      <AppendixDiffSlide
        patchPath="patches/lab2.patch"
        heading="Phụ lục diff: Lab 2 (memory)"
        subtitle="labs/lab2_patch.txt"
        prefix="ap2"
        step={step}
      />
    ),
  },
]
