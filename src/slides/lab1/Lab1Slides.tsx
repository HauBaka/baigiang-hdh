import { motion } from 'motion/react'
import { useMemo } from 'react'
import { CodePanel } from '@/code/CodePanel'
import { getOutput } from '@/code/extract'
import { SlideFrame } from '@/deck/SlideFrame'
import { ArrowLabel } from '@/diagram/ArrowLabel'
import { Elbow, type Pt } from '@/diagram/Elbow'
import { Node } from '@/diagram/Node'
import { Packet } from '@/diagram/Packet'
import { StateBox } from '@/diagram/StateMachine'
import { Terminal } from '@/diagram/Terminal'
import { DiagramDefs, FONT, T } from '@/diagram/tokens'
import { QASlide } from '../QASlide'
import type { SlideDef, SlideQA } from '../types'

/* ================================================================== */
/* CUM 1A: TAP TIN & BANG MO TA FILE (Slides 1 - 4)                   */
/* ================================================================== */

/* ------------------------------------------------------------------ */
/* Slide 1 [BAI TOAN]: Open files, ofile[16], ftable[100] & FD_PIPE   */
/* ------------------------------------------------------------------ */
const L1_FILE_PROB_STEPS = [
  '1. Bảng riêng ofile[16] & 1 lần open',
  '2. Hai lần open độc lập',
  '3. Chung offset khi dup() / fork()',
  '4. Ống dẫn FD_PIPE tạo 2 struct file',
]

function Lab1FileProblemSlide({ step }: { step: number }) {
  const isPipe = step === 3

  const pA1: Pt[] = [
    { x: 500, y: 196 },
    { x: 730, y: 196 },
  ]
  const pA2: Pt[] = [
    { x: 500, y: 262 },
    { x: 604, y: 262 },
    { x: 604, y: 525 },
    { x: 730, y: 525 },
  ]
  const pBShared: Pt[] = [
    { x: 500, y: 525 },
    { x: 626, y: 525 },
    { x: 626, y: 244 },
    { x: 730, y: 244 },
  ]
  const p1Right: Pt[] = [
    { x: 1130, y: 215 },
    { x: 1236, y: 215 },
    { x: 1236, y: 332 },
    { x: 1340, y: 332 },
  ]
  const p2Right: Pt[] = [
    { x: 1130, y: 525 },
    { x: 1236, y: 525 },
    { x: 1236, y: 392 },
    { x: 1340, y: 392 },
  ]

  return (
    <SlideFrame
      section="lab1"
      phase="problem"
      title="Bài toán: bảng riêng ofile[16], bảng chung ftable[100] và ống dẫn FD_PIPE"
      subtitle="open() · dup() · fork() · pipe()"
      step={step}
      steps={4}
      stepLabels={L1_FILE_PROB_STEPS}
    >
      <svg
        viewBox="0 0 1800 720"
        className="h-full w-full"
        role="img"
        aria-labelledby="l1fp-t l1fp-d"
      >
        <title id="l1fp-t">Bài toán quản lý tập tin mở, offset và ống dẫn FD_PIPE</title>
        <desc id="l1fp-d">
          Mỗi tiến trình giữ bảng riêng ofile[16] trỏ vào bảng toàn cục ftable.file[100]. Hai lần
          open tạo hai offset riêng, dup và fork dùng chung một struct file, còn pipe(p) cấp 2
          struct file riêng nối chung một bộ đệm vòng.
        </desc>
        <DiagramDefs prefix="l1fp" />

        {/* Connectors */}
        <Elbow points={pA1} tone="accent" prefix="l1fp" visible flow={step === 0 || step === 1 || isPipe} />
        <ArrowLabel
          x={615}
          y={168}
          text={isPipe ? 'P[0] -> ĐẦU ĐỌC' : step === 2 ? 'FD 3 + DUP(3)' : 'FD 3 -> OPEN 1'}
          tone="accent"
          visible
        />

        <Elbow
          points={pA2}
          tone="link"
          prefix="l1fp"
          visible={step === 1 || isPipe}
          flow={step === 1 || isPipe}
        />
        <ArrowLabel
          x={604}
          y={388}
          text={isPipe ? 'P[1] -> ĐẦU GHI' : 'FD 4 -> OPEN 2'}
          tone="link"
          visible={step === 1 || isPipe}
        />

        <Elbow points={pBShared} tone="link" prefix="l1fp" visible={step === 2} flow={step === 2} />
        <ArrowLabel x={626} y={400} text="FORK CHUNG OFFSET" tone="link" visible={step === 2} />

        <Elbow
          points={p1Right}
          tone="sage"
          prefix="l1fp"
          visible
          flow={step === 0 || step === 2 || isPipe}
        />
        <Elbow
          points={p2Right}
          tone="sage"
          dashed={!isPipe}
          prefix="l1fp"
          visible={step === 1 || isPipe}
          flow={step === 1 || isPipe}
        />
        <ArrowLabel
          x={1236}
          y={186}
          text={isPipe ? 'CHUNG STRUCT PIPE' : 'CÙNG DỮ LIỆU ĐĨA'}
          tone="sage"
          visible
        />

        {step === 0 && <Packet points={[...pA1, { x: 930, y: 196 }, ...p1Right]} tone="accent" />}
        {step === 1 && <Packet points={[...pA2, { x: 930, y: 525 }, ...p2Right]} tone="link" label="off = 0" />}
        {step === 2 && <Packet points={pBShared} tone="link" label="chung off" />}
        {isPipe && <Packet points={[...pA2, { x: 930, y: 525 }, ...p2Right]} tone="link" label="write" />}
        {isPipe && <Packet points={[...pA1, { x: 930, y: 196 }, ...p1Right]} tone="accent" delay={0.18} label="read" />}

        {/* Left: per-process ofile[16] */}
        <Node
          x={100}
          y={130}
          w={400}
          h={170}
          tag="TIẾN TRÌNH A · OFILE[16]"
          title={isPipe ? 'p[0] = fd 3 · p[1] = fd 4' : 'fd 0, 1, 2 · fd 3 · fd 4'}
          sub={
            isPipe
              ? 'pipe(p) cấp 2 fd riêng trong bảng tiến trình'
              : 'bảng riêng NOFILE = 16, mỗi tiến trình đánh số từ 0'
          }
          kind="focal"
          active={step === 0 || isPipe}
        />
        <Node
          x={100}
          y={440}
          w={400}
          h={170}
          tag="TIẾN TRÌNH B · OFILE[16]"
          title="fd 0, 1, 2 · fd 3"
          sub={
            step === 2
              ? 'tạo bởi fork(): thừa kế con trỏ từ bảng cha'
              : 'bảng fd tách biệt hoàn toàn với tiến trình A'
          }
          kind={step === 2 ? 'link' : 'dim'}
          active={step === 2}
          dim={step !== 2}
        />

        {/* Center: global ftable.file[100] */}
        <Node
          x={730}
          y={130}
          w={400}
          h={170}
          tag={isPipe ? 'FTABLE.FILE[A] · FD_PIPE' : 'FTABLE.FILE[1] · FD_INODE'}
          title={isPipe ? 'Đầu đọc: readable = 1, writable = 0' : 'Vị trí đọc off = 128'}
          sub={
            isPipe
              ? 'f0->pipe = pi · đếm là 1 phần tử struct file riêng'
              : step === 2
                ? 'A đọc tiếp -> B thấy ngay off mới'
                : 'open("README") lần 1 (trong 100 slot toàn cục)'
          }
          kind={step === 2 || isPipe ? 'focal' : 'store'}
          active={step === 2 || isPipe}
        />
        <Node
          x={730}
          y={440}
          w={400}
          h={170}
          tag={isPipe ? 'FTABLE.FILE[B] · FD_PIPE' : 'FTABLE.FILE[2] · FD_INODE'}
          title={isPipe ? 'Đầu ghi: readable = 0, writable = 1' : 'Vị trí đọc off = 0'}
          sub={
            isPipe
              ? 'f1->pipe = pi · pipe(p) tốn 2 slot trong ftable'
              : 'open("README") lần 2 (độc lập vị trí đọc)'
          }
          kind={step === 1 || isPipe ? 'link' : 'dim'}
          active={step === 1 || isPipe}
          dim={step !== 1 && !isPipe}
        />

        {/* Right: underlying object */}
        <Node
          x={1340}
          y={250}
          w={360}
          h={220}
          tag={isPipe ? 'BỘ ĐỆM VÒNG TRONG RAM' : 'TRÊN ĐĨA'}
          title={isPipe ? 'struct pipe (512 B)' : 'Tệp README (inode #22)'}
          sub={
            isPipe
              ? 'data[512] · nread · nwrite · nối chung bởi 2 struct file'
              : 'cùng một nội dung, cần lớp ftable giữ off'
          }
          kind="sage"
          active={isPipe}
        />
      </svg>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 2 [CACH XV6 GIAI]: 3-layer file architecture & ref=9 boot    */
/* ------------------------------------------------------------------ */
const L1_LAYERS_STEPS = [
  '1. Tầng 1: p->ofile[0..15]',
  '2. Tầng 2: ftable.file[100]',
  '3. Tầng 3: inode / pipe / device',
  '4. Khởi động: file 0 ref = 9',
]

function Lab1Xv6FileLayersSlide({ step }: { step: number }) {
  const p12: Pt[] = [
    { x: 500, y: 170 },
    { x: 500, y: 242 },
  ]
  const p23L: Pt[] = [
    { x: 300, y: 374 },
    { x: 300, y: 422 },
    { x: 185, y: 422 },
    { x: 185, y: 468 },
  ]
  const p23M: Pt[] = [
    { x: 500, y: 374 },
    { x: 500, y: 468 },
  ]
  const p23R: Pt[] = [
    { x: 700, y: 374 },
    { x: 700, y: 422 },
    { x: 815, y: 422 },
    { x: 815, y: 468 },
  ]

  return (
    <SlideFrame
      section="lab1"
      phase="xv6"
      title="Ba tầng dữ liệu tập tin và nguồn gốc file 0: ref=9 lúc khởi động"
      subtitle="lab1/kernel/file.h · p->ofile[] -> struct file -> inode / pipe / device"
      step={step}
      steps={4}
      stepLabels={L1_LAYERS_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="lab1/kernel/file.h"
            start="struct file {"
            end="};"
            highlight={
              [
                ['struct file {'],
                [
                  'enum { FD_NONE, FD_PIPE, FD_INODE, FD_DEVICE } type;',
                  'int ref; // reference count',
                  'char readable;',
                  'char writable;',
                ],
                [
                  'struct pipe *pipe; // FD_PIPE',
                  'struct inode *ip;  // FD_INODE and FD_DEVICE',
                  'uint off;          // FD_INODE',
                  'short major;       // FD_DEVICE',
                ],
                ['int ref; // reference count', 'short major;       // FD_DEVICE'],
              ][step]
            }
            annotations={{
              'int ref;': 'số fd đang trỏ vào',
              'struct pipe *pipe;': 'đầu nối ống dẫn',
              'struct inode *ip;': 'trỏ xuống inode đĩa',
              'short major;': 'CONSOLE = 1 (type=3)',
            }}
          />
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full">
            <DiagramDefs prefix="l1fl" />

            <Elbow points={p12} tone="accent" prefix="l1fl" visible flow={step === 0 || step === 1} />
            <ArrowLabel x={648} y={206} text="CON TRỎ STRUCT FILE *" tone="accent" visible />
            {(step === 0 || step === 1) && <Packet points={p12} tone="accent" />}

            <Elbow points={p23L} tone="sage" prefix="l1fl" visible={step >= 2} flow={step === 2} />
            <Elbow points={p23M} tone="link" prefix="l1fl" visible={step >= 2} flow={step === 2} />
            <Elbow points={p23R} tone="accent" prefix="l1fl" visible={step >= 2} flow={step === 2 || step === 3} />
            {step === 2 && <Packet points={p23L} tone="sage" />}
            {step === 2 && <Packet points={p23M} tone="link" delay={0.12} />}
            {step === 3 && <Packet points={p23R} tone="accent" label="console" />}

            {/* Layer 1 */}
            <Node
              x={80}
              y={36}
              w={840}
              h={134}
              tag="TẦNG 1 · RIÊNG TIẾN TRÌNH (NOFILE = 16)"
              title="p->ofile[0..15] trong struct proc"
              sub="init mở console (fd 0) rồi dup(0) hai lần -> stdin(0), stdout(1), stderr(2)"
              kind={step === 0 ? 'focal' : 'link'}
              active={step === 0}
            />

            {/* Layer 2 */}
            <Node
              x={80}
              y={242}
              w={840}
              h={132}
              tag="TẦNG 2 · TOÀN HỆ THỐNG (NFILE = 100)"
              title="ftable.file[] (struct file)"
              sub={
                step === 3
                  ? 'file 0: type = 3 (FD_DEVICE) · mode = rw · ref = 9 · pids = 1 2 5'
                  : 'lưu type, ref (đếm tổng số fd), readable/writable và off'
              }
              kind={step === 1 || step === 3 ? 'focal' : 'store'}
              active={step === 1 || step === 3}
            />

            {/* Layer 3: 3 concrete targets */}
            <Node
              x={44}
              y={468}
              w={282}
              h={106}
              tag="FD_INODE (TYPE = 2)"
              title="struct inode"
              sub="siêu dữ liệu tệp trên đĩa"
              kind={step === 2 ? 'sage' : 'store'}
              active={step === 2}
              dim={step < 2}
            />
            <Node
              x={359}
              y={468}
              w={282}
              h={106}
              tag="FD_PIPE (TYPE = 1)"
              title="struct pipe"
              sub="bộ đệm vòng 512 B (2 file)"
              kind={step === 2 ? 'link' : 'store'}
              active={step === 2}
              dim={step < 2}
            />
            <Node
              x={674}
              y={468}
              w={282}
              h={106}
              tag="FD_DEVICE (TYPE = 3)"
              title="devsw[CONSOLE]"
              sub="major = 1 · nhập/xuất UART"
              kind={step >= 2 ? 'accent' === 'accent' ? (step === 3 ? 'focal' : 'sage') : 'store' : 'store'}
              active={step >= 2}
              dim={step < 2}
            />

            {/* Bottom boot derivation strip */}
            <rect
              x={44}
              y={592}
              width={912}
              height={72}
              rx={8}
              fill={step === 3 ? T.accentTint : T.paper3}
              stroke={step === 3 ? T.accent : T.ruleSolid}
              strokeWidth={step === 3 ? 2 : 1.2}
            />
            <text
              x={500}
              y={634}
              fill={T.ink}
              fontSize={17.5}
              fontWeight={500}
              fontFamily={FONT.sans}
              textAnchor="middle"
            >
              {step === 3
                ? 'init (PID 1) mở console + 2x dup(0) -> fork sh (PID 2) -> fork sysinfotest (PID 5): 3 tiến trình x 3 fd = ref 9'
                : 'Nhờ tách 3 tầng: nhiều fd có thể dùng chung 1 struct file, còn nhiều struct file có thể trỏ cùng 1 inode.'}
            </text>
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 3 [CACH XV6 GIAI]: sys_open() pipeline                       */
/* ------------------------------------------------------------------ */
const L1_OPEN_STEPS = [
  '1. begin_op() & namei() tìm inode',
  '2. ilock() khóa ngủ trên inode',
  '3. filealloc() & fdalloc()',
  '4. Gán thuộc tính, iunlock() & end_op()',
]

function Lab1Xv6OpenSlide({ step }: { step: number }) {
  const e01: Pt[] = [
    { x: 500, y: 146 },
    { x: 500, y: 202 },
  ]
  const e12: Pt[] = [
    { x: 500, y: 312 },
    { x: 500, y: 368 },
  ]
  const e23: Pt[] = [
    { x: 500, y: 478 },
    { x: 500, y: 534 },
  ]

  return (
    <SlideFrame
      section="lab1"
      phase="xv6"
      title="Đường đi của sys_open(): log giao dịch, khóa inode và cấp phát fd"
      subtitle="lab1/kernel/sysfile.c :: sys_open()"
      step={step}
      steps={4}
      stepLabels={L1_OPEN_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="lab1/kernel/sysfile.c"
            fn="sys_open"
            compact
            highlight={
              [
                ['begin_op();', 'ip = create(path, T_FILE, 0, 0);', 'if ((ip = namei(path)) == 0)'],
                ['ilock(ip);', 'if (ip->type == T_DIR && omode != O_RDONLY)'],
                ['if ((f = filealloc()) == 0 || (fd = fdalloc(f)) < 0)'],
                ['f->type = FD_INODE;', 'f->off = 0;', 'f->ip = ip;', 'iunlock(ip);', 'end_op();', 'return fd;'],
              ][step]
            }
            annotations={{
              'begin_op();': 'mở nhật ký giao dịch đĩa',
              'namei(path)': 'tra cây thư mục tìm inode',
              'ilock(ip);': 'khóa ngủ sleeplock trên inode',
              'filealloc()': 'chiếm 1 slot ref=1 ở ftable',
              'iunlock(ip);': 'nhả khóa ngủ, giữ ip->ref',
            }}
          />
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full">
            <DiagramDefs prefix="l1op" />

            <Elbow points={e01} tone="accent" prefix="l1op" visible={step >= 1} flow={step === 1} />
            <ArrowLabel x={648} y={174} text="IP->REF ĐÃ TĂNG" tone="accent" visible={step >= 1} />
            {step === 1 && <Packet points={e01} tone="accent" />}

            <Elbow points={e12} tone="link" prefix="l1op" visible={step >= 2} flow={step === 2} />
            <ArrowLabel x={648} y={340} text="INODE ĐÃ KHÓA NGỦ" tone="link" visible={step >= 2} />
            {step === 2 && <Packet points={e12} tone="link" />}

            <Elbow points={e23} tone="sage" prefix="l1op" visible={step >= 3} flow={step === 3} />
            <ArrowLabel x={645} y={506} text="F->REF = 1, CÓ FD" tone="sage" visible={step >= 3} />
            {step === 3 && <Packet points={e23} tone="sage" />}

            <Node
              x={110}
              y={36}
              w={780}
              h={110}
              tag="BƯỚC 1 · GIAO DỊCH LOG & TÌM INODE"
              title="begin_op() -> namei(path) / create()"
              sub="begin_op()/end_op() là nhật ký giao dịch chống hỏng đĩa khi mất điện · namei() tìm struct inode"
              kind={step === 0 ? 'focal' : 'store'}
              active={step === 0}
            />
            <Node
              x={110}
              y={202}
              w={780}
              h={110}
              tag="BƯỚC 2 · KHÓA NGỦ SLEEPLOCK"
              title="ilock(ip) đọc & khóa siêu dữ liệu trên đĩa"
              sub="ilock() giữ sleeplock để đọc/kiểm tra ip->type · khác hoàn toàn ip->ref (đếm tham chiếu RAM)"
              kind={step === 1 ? 'focal' : step > 1 ? 'link' : 'dim'}
              active={step === 1}
              dim={step < 1}
            />
            <Node
              x={110}
              y={368}
              w={780}
              h={110}
              tag="BƯỚC 3 · CẤP PHÁT FILE & FD"
              title="filealloc() -> fdalloc(f)"
              sub="tìm slot f->ref == 0 trong ftable.file[] (đặt ref = 1) và gắn vào ô trống p->ofile[fd]"
              kind={step === 2 ? 'focal' : step > 2 ? 'link' : 'dim'}
              active={step === 2}
              dim={step < 2}
            />
            <Node
              x={110}
              y={534}
              w={780}
              h={110}
              tag="BƯỚC 4 · GÁN THUỘC TÍNH & ĐÓNG LOG"
              title="f->type, f->off = 0, f->ip = ip -> iunlock(ip) -> end_op()"
              sub="nhả khóa ngủ (giữ ip->ref cho đến khi fileclose), kết thúc giao dịch và trả fd về user"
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
/* Slide 4 [CACH XV6 GIAI]: 2x open vs dup vs kfork                   */
/* ------------------------------------------------------------------ */
const L1_DUP_FORK_STEPS = [
  '1. Mở 2 lần (2x open)',
  '2. Gọi dup(fd)',
  '3. Gọi kfork()',
  '4. Bất biến f->ref >= n_procs',
]

function Lab1Xv6DupForkSlide({ step }: { step: number }) {
  const codeCfg = [
    {
      file: 'lab1/kernel/file.c',
      fn: 'filealloc',
      hl: ['if (f->ref == 0)', 'f->ref = 1;'],
      ann: { 'f->ref = 1;': 'mỗi lần open cấp struct file mới' },
    },
    {
      file: 'lab1/kernel/sysfile.c',
      fn: 'sys_dup',
      hl: ['if ((fd = fdalloc(f)) < 0)', 'filedup(f);'],
      ann: { 'fdalloc(f)': 'cấp thêm 1 fd trỏ cùng f', 'filedup(f);': 'tăng f->ref lên +1' },
    },
    {
      file: 'lab1/kernel/proc.c',
      start: 'np->trapframe->a0 = 0;',
      end: 'safestrcpy(np->name',
      hl: ['for (i = 0; i < NOFILE; i++)', 'np->ofile[i] = filedup(p->ofile[i]);'],
      ann: { 'filedup(p->ofile[i])': 'cha và con trỏ cùng struct file' },
    },
    {
      file: 'lab1/kernel/file.c',
      fn: 'filedup',
      hl: ['acquire(&ftable.lock);', 'f->ref++;', 'release(&ftable.lock);'],
      ann: { 'f->ref++;': 'đếm số fd, không đếm tiến trình' },
    },
  ][step]

  const pP1Fd3: Pt[] = [
    { x: 340, y: 128 },
    { x: 580, y: 128 },
  ]
  const pP1Fd4ToF2: Pt[] = [
    { x: 340, y: 196 },
    { x: 452, y: 196 },
    { x: 452, y: 368 },
    { x: 580, y: 368 },
  ]
  const pP1Fd4ToF1: Pt[] = [
    { x: 340, y: 196 },
    { x: 468, y: 196 },
    { x: 468, y: 162 },
    { x: 580, y: 162 },
  ]
  const pP2Fd3ToF1: Pt[] = [
    { x: 340, y: 368 },
    { x: 494, y: 368 },
    { x: 494, y: 196 },
    { x: 580, y: 196 },
  ]

  const refCount = step === 0 ? 1 : step === 3 ? 3 : 2
  const nProcs = step >= 2 ? 2 : 1
  const summaryText = [
    '2x open() -> 2 struct file tách biệt · mỗi file: ref = 1, n_procs = 1',
    'dup(3) -> 1 struct file duy nhất · ref = 2, n_procs = 1 (cùng PID 5)',
    'kfork() -> cha và con cùng trỏ ftable.file[7] · ref = 2, n_procs = 2',
    'Bất biến: f->ref >= n_procs luôn đúng (3 fd trỏ vào, 2 tiến trình giữ)',
  ][step]

  return (
    <SlideFrame
      section="lab1"
      phase="xv6"
      title="Đối chiếu 2x open(), dup() và kfork(): vì sao f->ref >= n_procs"
      subtitle="lab1/kernel/file.c · lab1/kernel/sysfile.c · lab1/kernel/proc.c"
      step={step}
      steps={4}
      stepLabels={L1_DUP_FORK_STEPS}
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
          <svg viewBox="0 0 1000 680" className="h-full w-full">
            <DiagramDefs prefix="l1df" />

            <Elbow points={pP1Fd3} tone="accent" prefix="l1df" visible flow={step === 0} />
            <ArrowLabel x={460} y={106} text="OFILE[3]" tone="accent" visible />

            <Elbow points={pP1Fd4ToF2} tone="link" prefix="l1df" visible={step === 0} flow={step === 0} />
            <ArrowLabel x={452} y={292} text="OFILE[4] (OPEN 2)" tone="link" visible={step === 0} />
            {step === 0 && <Packet points={pP1Fd4ToF2} tone="link" label="slot mới" />}

            <Elbow
              points={pP1Fd4ToF1}
              tone="accent"
              prefix="l1df"
              visible={step === 1 || step === 3}
              flow={step === 1 || step === 3}
            />
            <ArrowLabel x={458} y={222} text="OFILE[4] = DUP(3)" tone="accent" visible={step === 1 || step === 3} />
            {step === 1 && <Packet points={pP1Fd4ToF1} tone="accent" label="ref = 2" />}

            <Elbow
              points={pP2Fd3ToF1}
              tone="sage"
              prefix="l1df"
              visible={step >= 2}
              flow={step === 2 || step === 3}
            />
            <ArrowLabel x={494} y={322} text="CON OFILE[3]" tone="sage" visible={step >= 2} />
            {step === 2 && <Packet points={pP2Fd3ToF1} tone="sage" label="n_procs = 2" />}
            {step === 3 && <Packet points={pP2Fd3ToF1} tone="sage" label="ref 3 >= 2" />}

            <Node
              x={40}
              y={76}
              w={300}
              h={168}
              tag="TIẾN TRÌNH CHA · PID 5"
              title="p->ofile[]"
              sub={step === 2 ? 'ofile[3] -> file[7]' : 'ofile[3], ofile[4]'}
              kind="focal"
              active={step <= 1}
            />
            <Node
              x={40}
              y={296}
              w={300}
              h={148}
              tag="TIẾN TRÌNH CON · PID 6"
              title="np->ofile[]"
              sub="kfork(): chép con trỏ + filedup"
              kind={step >= 2 ? 'sage' : 'dim'}
              active={step === 2}
              dim={step < 2}
            />

            <Node
              x={580}
              y={76}
              w={380}
              h={168}
              tag="FTABLE.FILE[7]"
              title="README (FD_INODE)"
              sub={`ref = ${refCount} · n_procs = ${nProcs} · off chung`}
              kind="focal"
              active={step >= 1}
            />
            <Node
              x={580}
              y={296}
              w={380}
              h={148}
              tag="FTABLE.FILE[8]"
              title="README (lần open thứ 2)"
              sub="ref = 1 · n_procs = 1 · off riêng"
              kind={step === 0 ? 'link' : 'dim'}
              active={step === 0}
              dim={step !== 0}
            />

            <rect
              x={40}
              y={516}
              width={920}
              height={120}
              rx={8}
              fill={step === 3 ? T.accentTint : T.paper3}
              stroke={step === 3 ? T.accent : T.ruleSolid}
              strokeWidth={step === 3 ? 2 : 1.2}
            />
            <text x={72} y={558} fill={T.accent} fontSize={14} fontWeight={700} fontFamily={FONT.mono} letterSpacing="0.1em">
              {`F->REF = ${refCount}   ·   N_PROCS = ${nProcs}`}
            </text>
            <text x={72} y={602} fill={T.ink} fontSize={20} fontWeight={500} fontFamily={FONT.sans}>
              {summaryText}
            </text>
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ================================================================== */
/* CUM 1B: TIEN TRINH, KFORK() & LAP LICH DA LOI (Slides 5 - 10)      */
/* ================================================================== */

/* ------------------------------------------------------------------ */
/* Slide 5 [BAI TOAN]: Multi-core scheduling (CPUS = 3 harts)         */
/* ------------------------------------------------------------------ */
const L1_PROC_PROB_STEPS = [
  '1. Hart 0 khởi tạo nhân',
  '2. Hart 1 & 2 đồng bộ bật',
  '3. 3 hart cùng vào scheduler()',
  '4. Yêu cầu đếm sched_events',
]

function Lab1ProcProblemSlide({ step }: { step: number }) {
  const eSync1: Pt[] = [
    { x: 314, y: 118 },
    { x: 368, y: 118 },
  ]
  const eSync2: Pt[] = [
    { x: 632, y: 118 },
    { x: 686, y: 118 },
  ]
  const eH0Proc: Pt[] = [
    { x: 182, y: 196 },
    { x: 182, y: 316 },
  ]
  const eH1Proc: Pt[] = [
    { x: 500, y: 196 },
    { x: 500, y: 316 },
  ]
  const eH2Proc: Pt[] = [
    { x: 818, y: 196 },
    { x: 818, y: 316 },
  ]
  const eProcMetric: Pt[] = [
    { x: 500, y: 468 },
    { x: 500, y: 534 },
  ]

  return (
    <SlideFrame
      section="lab1"
      phase="problem"
      title="Bài toán: theo dõi tiến trình và lập lịch trên hệ đa lõi (CPUS = 3 hart)"
      subtitle="lab1/kernel/main.c :: main() · 3 lõi CPU cùng chạy scheduler()"
      step={step}
      steps={4}
      stepLabels={L1_PROC_PROB_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="lab1/kernel/main.c"
            start="if (cpuid() == 0) {"
            end="scheduler();"
            compact
            highlight={
              [
                [
                  'if (cpuid() == 0) {',
                  'procinit();         // process table',
                  'sysinfoinit();      // khoa cua sysinfo',
                  'userinit();         // first user process',
                  '__atomic_store_n(&started, 1, __ATOMIC_RELEASE);',
                ],
                [
                  '} else {',
                  'while (__atomic_load_n(&started, __ATOMIC_ACQUIRE) == 0)',
                  'printk("hart %d starting\\n", cpuid());',
                ],
                ['scheduler();'],
                ['procinit();         // process table', 'scheduler();'],
              ][step]
            }
            annotations={{
              'sysinfoinit();': 'khởi tạo khóa sysinfo lúc boot',
              '__atomic_store_n(&started': 'báo hiệu hart 1, 2 bắt đầu',
              'scheduler();': 'cả 3 hart đều chạy vòng lặp này',
            }}
          />
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full">
            <DiagramDefs prefix="l1pp" />

            {/* Boot sync barrier arrows */}
            <Elbow points={eSync1} tone="link" dashed prefix="l1pp" visible={step >= 1} flow={step === 1} />
            <Elbow points={eSync2} tone="link" dashed prefix="l1pp" visible={step >= 1} flow={step === 1} />
            <ArrowLabel x={500} y={32} text="STARTED = 1 (RELEASE / ACQUIRE)" tone="link" visible={step >= 1} />
            {step === 1 && <Packet points={eSync1} tone="link" />}
            {step === 1 && <Packet points={eSync2} tone="link" delay={0.14} />}

            {/* 3 harts into shared proc[64] */}
            <Elbow points={eH0Proc} tone="accent" prefix="l1pp" visible={step >= 2} flow={step === 2} />
            <Elbow points={eH1Proc} tone="link" prefix="l1pp" visible={step >= 2} flow={step === 2} />
            <Elbow points={eH2Proc} tone="sage" prefix="l1pp" visible={step >= 2} flow={step === 2} />
            <ArrowLabel x={500} y={260} text="CÙNG QUÉT PROC[64] VỚI P->LOCK" tone="accent" visible={step >= 2} />
            {step === 2 && <Packet points={eH0Proc} tone="accent" label="hart 0" />}
            {step === 2 && <Packet points={eH1Proc} tone="link" delay={0.12} label="hart 1" />}
            {step === 2 && <Packet points={eH2Proc} tone="sage" delay={0.24} label="hart 2" />}

            <Elbow points={eProcMetric} tone="sage" prefix="l1pp" visible={step >= 3} flow={step === 3} />
            {step === 3 && <Packet points={eProcMetric} tone="sage" label="nsched++" />}

            {/* 3 CPU hart nodes */}
            <Node
              x={50}
              y={54}
              w={264}
              h={142}
              tag="CPU #0 · HART 0"
              title="Khởi tạo & scheduler()"
              sub="procinit -> sysinfoinit -> userinit"
              kind={step === 0 || step === 2 ? 'focal' : 'store'}
              active={step === 0 || step === 2}
            />
            <Node
              x={368}
              y={54}
              w={264}
              h={142}
              tag="CPU #1 · HART 1"
              title="Chờ started -> scheduler()"
              sub="kvminithart · trapinithart"
              kind={step === 1 || step === 2 ? 'link' : 'dim'}
              active={step === 1 || step === 2}
              dim={step < 1}
            />
            <Node
              x={686}
              y={54}
              w={264}
              h={142}
              tag="CPU #2 · HART 2"
              title="Chờ started -> scheduler()"
              sub="kvminithart · trapinithart"
              kind={step === 1 || step === 2 ? 'sage' : 'dim'}
              active={step === 1 || step === 2}
              dim={step < 1}
            />

            {/* Shared proc[64] table */}
            <Node
              x={50}
              y={316}
              w={900}
              h={152}
              tag="BẢNG DÙNG CHUNG · PROC[0..63]"
              title="Mảng struct proc[64] chia sẻ cho cả 3 lõi CPU"
              sub="Mỗi hart gọi acquire(&p->lock) trước khi kiểm tra RUNNABLE -> hai hart không chọn trùng cùng tiến trình"
              kind={step === 2 ? 'focal' : 'store'}
              active={step === 2}
              dim={step < 2}
            />

            {/* Bottom Lab 1 requirement */}
            <Node
              x={50}
              y={534}
              w={900}
              h={112}
              tag="YÊU CẦU LAB 1 · THỐNG KÊ ĐA LÕI"
              title="Đếm chính xác sched_events cho từng tiến trình"
              sub="Một tiến trình có thể chạy trên hart 0 rồi lần sau chạy trên hart 2 -> bộ đếm phải nằm trong struct proc dưới p->lock"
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
/* Slide 6 [CACH XV6 GIAI]: 6 states + sleep_prepare/sleep/wakeup     */
/* ------------------------------------------------------------------ */
const L1_STATES_STEPS = [
  '1. allocproc -> USED -> RUNNABLE',
  '2. scheduler -> RUNNING / yield',
  '3. Kênh p->chan & sleep_prepare()',
  '4. sleep() & wakeup() chống lost wakeup',
  '5. kexit -> ZOMBIE -> kwait',
]

function Lab1Xv6StatesSlide({ step }: { step: number }) {
  const eUnusedUsed: Pt[] = [
    { x: 280, y: 103 },
    { x: 390, y: 103 },
  ]
  const eUsedRun: Pt[] = [
    { x: 610, y: 103 },
    { x: 720, y: 103 },
  ]
  const eSched: Pt[] = [
    { x: 885, y: 146 },
    { x: 885, y: 344 },
  ]
  const eYield: Pt[] = [
    { x: 815, y: 344 },
    { x: 815, y: 146 },
  ]
  const eSleep: Pt[] = [
    { x: 720, y: 387 },
    { x: 610, y: 387 },
  ]
  const eWake: Pt[] = [
    { x: 500, y: 344 },
    { x: 500, y: 222 },
    { x: 750, y: 222 },
    { x: 750, y: 146 },
  ]
  const eExit: Pt[] = [
    { x: 830, y: 430 },
    { x: 830, y: 492 },
    { x: 170, y: 492 },
    { x: 170, y: 430 },
  ]
  const eWait: Pt[] = [
    { x: 170, y: 344 },
    { x: 170, y: 146 },
  ]

  const isSleepStep = step === 2 || step === 3

  return (
    <SlideFrame
      section="lab1"
      phase="xv6"
      title="Vòng đời 6 trạng thái tiến trình và cặp sleep_prepare() / sleep()"
      subtitle="lab1/kernel/proc.h · lab1/kernel/proc.c :: sleep_prepare() · sleep() · wakeup()"
      step={step}
      steps={5}
      stepLabels={L1_STATES_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          {isSleepStep ? (
            <CodePanel
              file="lab1/kernel/proc.c"
              start="sleep_prepare(void *chan)"
              end="p->state = RUNNABLE;"
              compact
              highlight={
                step === 2
                  ? ['sleep_prepare(void *chan)', 'p->chan = chan;']
                  : [
                      'if (p->chan != 0) {',
                      'p->state = SLEEPING;',
                      'p->chan = 0;',
                      'p->state = RUNNABLE;',
                    ]
              }
              annotations={{
                'p->chan = chan;': 'đăng ký nhãn đợi trước khi nhả khóa',
                'if (p->chan != 0) {': 'đã bị wakeup trước -> không ngủ nữa',
                'p->chan = 0;': 'wakeup đánh dấu sự kiện đã tới',
              }}
            />
          ) : (
            <CodePanel
              file="lab1/kernel/proc.h"
              start="enum procstate"
              end="struct proc *parent;"
              highlight={
                step === 0
                  ? [
                      'enum procstate { UNUSED, USED, SLEEPING, RUNNABLE, RUNNING, ZOMBIE };',
                      'int pid;',
                    ]
                  : step === 1
                    ? ['struct spinlock lock;', 'enum procstate state;']
                    : ['int xstate;', 'struct proc *parent;']
              }
              annotations={{
                'struct spinlock lock;': 'khóa bảo vệ state, chan, pid',
                'void *chan;': 'địa chỉ quy ước làm kênh ngủ',
                'struct proc *parent;': 'bảo vệ bởi wait_lock',
              }}
            />
          )}
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full">
            <DiagramDefs prefix="l1st" />

            <Elbow points={eUnusedUsed} tone="accent" prefix="l1st" visible flow={step === 0} />
            <ArrowLabel x={335} y={76} text="ALLOCPROC" tone="accent" visible />

            <Elbow points={eUsedRun} tone="link" prefix="l1st" visible flow={step === 0} />
            <ArrowLabel x={665} y={76} text="KFORK" tone="link" visible />

            <Elbow points={eSched} tone="accent" prefix="l1st" visible={step >= 1} flow={step === 1} />
            <ArrowLabel x={885} y={244} text="SCHEDULER" tone="accent" visible={step >= 1} />

            <Elbow points={eYield} tone="muted" dashed prefix="l1st" visible={step >= 1} flow={step === 1} />
            <ArrowLabel x={815} y={292} text="YIELD" tone="muted" visible={step >= 1} />

            <Elbow points={eSleep} tone="link" prefix="l1st" visible={step >= 2} flow={isSleepStep} />
            <ArrowLabel x={665} y={362} text="SLEEP()" tone="link" visible={step >= 2} />

            <Elbow points={eWake} tone="sage" prefix="l1st" visible={step >= 3} flow={step === 3} />
            <ArrowLabel x={612} y={198} text="WAKEUP(CHAN)" tone="sage" visible={step >= 3} />

            <Elbow points={eExit} tone="red" prefix="l1st" visible={step >= 4} flow={step === 4} />
            <ArrowLabel x={500} y={470} text="KEXIT()" tone="red" visible={step >= 4} />

            <Elbow points={eWait} tone="sage" dashed prefix="l1st" visible={step >= 4} flow={step === 4} />
            <ArrowLabel x={170} y={245} text="KWAIT + FREEPROC" tone="sage" visible={step >= 4} />

            {step === 0 && <Packet points={[...eUnusedUsed, ...eUsedRun]} tone="accent" duration={0.85} />}
            {step === 1 && <Packet points={eSched} tone="accent" />}
            {step === 2 && <Packet points={eSleep} tone="link" label="p->chan" />}
            {step === 3 && <Packet points={[...eSleep, ...eWake]} tone="sage" duration={0.95} />}
            {step === 4 && <Packet points={[...eExit, ...eWait]} tone="red" duration={0.95} />}

            {/* 6 StateBox nodes */}
            <StateBox
              x={60}
              y={60}
              w={220}
              h={86}
              name="UNUSED"
              sub="slot proc[] trống"
              active={step === 0 || step === 4}
              tone={step === 4 ? 'sage' : 'muted'}
            />
            <StateBox
              x={390}
              y={60}
              w={220}
              h={86}
              name="USED"
              sub="đã cấp PID & kstack"
              active={step === 0}
              tone="accent"
            />
            <StateBox
              x={720}
              y={60}
              w={220}
              h={86}
              name="RUNNABLE"
              sub="chờ scheduler() chọn"
              active={step === 0 || step === 1 || step === 3}
              tone="link"
            />

            <StateBox
              x={60}
              y={344}
              w={220}
              h={86}
              name="ZOMBIE"
              sub="đã đóng file · chờ kwait"
              active={step === 4}
              tone="red"
              dim={step < 4}
            />
            <StateBox
              x={390}
              y={344}
              w={220}
              h={86}
              name="SLEEPING"
              sub="ngủ trên nhãn p->chan"
              active={isSleepStep}
              tone="link"
              dim={step < 2}
            />
            <StateBox
              x={720}
              y={344}
              w={220}
              h={86}
              name="RUNNING"
              sub="đang thực thi trên CPU"
              active={step >= 1}
              tone="accent"
              dim={step < 1}
            />

            {/* Bottom sleep_prepare / lost wakeup explanation box */}
            <rect
              x={60}
              y={528}
              width={880}
              height={122}
              rx={8}
              fill={isSleepStep ? T.linkTint : T.paper3}
              stroke={isSleepStep ? T.link : T.ruleSolid}
              strokeWidth={isSleepStep ? 2 : 1.2}
            />
            <text
              x={88}
              y={566}
              fill={isSleepStep ? T.link : T.accent}
              fontSize={13.5}
              fontWeight={700}
              fontFamily={FONT.mono}
              letterSpacing="0.08em"
            >
              {step === 2
                ? 'KÊNH NGỦ P->CHAN & SLEEP_PREPARE(CHAN)'
                : step === 3
                  ? 'TRIỆT TIÊU LOST WAKEUP BẰNG IF (P->CHAN != 0)'
                  : 'VÒNG ĐỜI TIẾN TRÌNH TRONG LAB1/KERNEL/PROC.C'}
            </text>
            <text x={88} y={602} fill={T.ink} fontSize={17.5} fontWeight={500} fontFamily={FONT.sans}>
              {step === 0 && 'allocproc() chuyển slot UNUSED -> USED; kfork() sao chép xong mới chuyển sang RUNNABLE.'}
              {step === 1 && 'scheduler() đưa tiến trình RUNNABLE sang RUNNING; hết lát thời gian, yield() trả về RUNNABLE.'}
              {step === 2 && 'chan là địa chỉ quy ước làm nhãn đợi (như &ticks, p); sleep_prepare() ghi p->chan TRƯỚC khi nhả khóa điều kiện.'}
              {step === 3 && 'Nếu wakeup(chan) chen ngang trước sleep(), nó xóa p->chan = 0 nên sleep() thấy p->chan == 0 và bỏ ngủ.'}
              {step === 4 && 'kexit() đóng toàn bộ ofile[] rồi đặt ZOMBIE; cha gọi kwait() thu xstate và freeproc() trả về UNUSED.'}
            </text>
            <text x={88} y={632} fill={T.muted} fontSize={15} fontFamily={FONT.mono}>
              {step === 2
                ? 'Ví dụ sys_pause(): sleep_prepare(&ticks) -> release(&tickslock) -> sleep()'
                : step === 3
                  ? 'Hai bước tách biệt giúp không giữ khóa điều kiện khi vào sched() mà vẫn không mất tín hiệu đánh thức'
                  : 'Mọi thay đổi p->state và p->chan đều được bảo vệ dưới p->lock'}
            </text>
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 7 [NEW - CACH XV6 GIAI]: kfork() pipeline & forkret          */
/* ------------------------------------------------------------------ */
const L1_FORK_STEPS = [
  '1. allocproc() & context.ra = forkret',
  '2. uvmcopy() nhân bản bộ nhớ user',
  '3. trapframe->a0 = 0 & filedup()',
  '4. wait_lock -> parent -> RUNNABLE',
]

function Lab1Xv6ForkSlide({ step }: { step: number }) {
  const e01: Pt[] = [
    { x: 500, y: 146 },
    { x: 500, y: 202 },
  ]
  const e12: Pt[] = [
    { x: 500, y: 312 },
    { x: 500, y: 368 },
  ]
  const e23: Pt[] = [
    { x: 500, y: 478 },
    { x: 500, y: 534 },
  ]

  return (
    <SlideFrame
      section="lab1"
      phase="xv6"
      title="Luồng chạy của kfork(): allocproc(), uvmcopy() và điểm nhảy forkret"
      subtitle="lab1/kernel/proc.c :: kfork() · allocproc()"
      step={step}
      steps={4}
      stepLabels={L1_FORK_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="lab1/kernel/proc.c"
            fn="kfork"
            compact
            highlight={
              [
                ['if ((np = allocproc()) == 0) {'],
                ['if (uvmcopy(p->pagetable, np->pagetable, p->sz) < 0) {', 'np->sz = p->sz;'],
                [
                  '*(np->trapframe) = *(p->trapframe);',
                  'np->trapframe->a0 = 0;',
                  'np->ofile[i] = filedup(p->ofile[i]);',
                ],
                ['release(&np->lock);', 'acquire(&wait_lock);', 'np->parent = p;', 'np->state = RUNNABLE;'],
              ][step]
            }
            annotations={{
              'allocproc()': 'gán sẵn np->context.ra = forkret',
              'uvmcopy(': 'sao chép từng trang nhớ user',
              'np->trapframe->a0 = 0;': 'con nhận 0, cha nhận np->pid',
              'release(&np->lock);': 'nhả trước khi lấy wait_lock',
            }}
          />
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full">
            <DiagramDefs prefix="l1fk" />

            <Elbow points={e01} tone="accent" prefix="l1fk" visible={step >= 1} flow={step === 1} />
            <ArrowLabel x={662} y={174} text="NP->LOCK ĐANG GIỮ" tone="accent" visible={step >= 1} />
            {step === 1 && <Packet points={e01} tone="accent" />}

            <Elbow points={e12} tone="link" prefix="l1fk" visible={step >= 2} flow={step === 2} />
            <ArrowLabel x={656} y={340} text="ĐÃ CHÉP BẢNG TRANG" tone="link" visible={step >= 2} />
            {step === 2 && <Packet points={e12} tone="link" />}

            <Elbow points={e23} tone="sage" prefix="l1fk" visible={step >= 3} flow={step === 3} />
            <ArrowLabel x={664} y={506} text="NHẢ NP->LOCK -> WAIT_LOCK" tone="sage" visible={step >= 3} />
            {step === 3 && <Packet points={e23} tone="sage" />}

            <Node
              x={80}
              y={36}
              w={840}
              h={110}
              tag="BƯỚC 1 · ALLOCPROC() & KHỞI TẠO CONTEXT"
              title="Tìm ô UNUSED, cấp trapframe, đặt np->context.ra = (uint64)forkret"
              sub="Tiến trình con chưa từng gọi swtch(), nên allocproc() nạp sẵn ra = forkret và sp = kstack + PGSIZE"
              kind={step === 0 ? 'focal' : 'store'}
              active={step === 0}
            />
            <Node
              x={80}
              y={202}
              w={840}
              h={110}
              tag="BƯỚC 2 · NHÂN BẢN KHÔNG GIAN ĐỊA CHỈ"
              title="uvmcopy(p->pagetable, np->pagetable, p->sz)"
              sub="Cấp trang vật lý mới và sao chép toàn bộ mã lệnh, dữ liệu, heap, stack user sang bảng trang con"
              kind={step === 1 ? 'focal' : step > 1 ? 'link' : 'dim'}
              active={step === 1}
              dim={step < 1}
            />
            <Node
              x={80}
              y={368}
              w={840}
              h={110}
              tag="BƯỚC 3 · GIÁ TRỊ TRẢ VỀ & TỆP MỞ"
              title="*(np->trapframe) = *(p->trapframe) · a0 = 0 · filedup(p->ofile[i])"
              sub="Sửa riêng a0 = 0 -> tiến trình con nhận 0, cha trả về np->pid; tăng f->ref trên mọi file mở"
              kind={step === 2 ? 'focal' : step > 2 ? 'link' : 'dim'}
              active={step === 2}
              dim={step < 2}
            />
            <Node
              x={80}
              y={534}
              w={840}
              h={110}
              tag="BƯỚC 4 · THỨ TỰ KHÓA & ĐƯA VÀO HÀNG CHỜ"
              title="release(&np->lock) -> acquire(&wait_lock): np->parent = p -> RUNNABLE"
              sub="Phải nhả np->lock trước khi lấy wait_lock để không vi phạm thứ tự khóa, sau đó mới đặt state = RUNNABLE"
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
/* Slide 8 [NEW - CACH XV6 GIAI]: yield -> sched -> scheduler handoff */
/* ------------------------------------------------------------------ */
const L1_SCHED_LOOP_STEPS = [
  '1. Nửa 1: trapframe A & yield()',
  '2. sched(): 4 bất biến & giữ p->lock',
  '3. scheduler(): nhận A, chọn p_B',
  '4. Bàn giao khóa & về User B',
]

function Lab1Xv6SchedLoopSlide({ step }: { step: number }) {
  const eUserAYield: Pt[] = [
    { x: 170, y: 158 },
    { x: 170, y: 234 },
  ]
  const eYieldSched: Pt[] = [
    { x: 296, y: 312 },
    { x: 374, y: 312 },
  ]
  const eSchedToB: Pt[] = [
    { x: 626, y: 312 },
    { x: 704, y: 312 },
  ]
  const eBToUserB: Pt[] = [
    { x: 830, y: 234 },
    { x: 830, y: 158 },
  ]

  return (
    <SlideFrame
      section="lab1"
      phase="xv6"
      title="Bộ ba yield() -> sched() -> scheduler() và bàn giao p->lock qua swtch()"
      subtitle="lab1/kernel/proc.c :: sched() · yield() · scheduler() · forkret()"
      step={step}
      steps={4}
      stepLabels={L1_SCHED_LOOP_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="lab1/kernel/proc.c"
            start="sched(void)"
            end="release(&p->lock);"
            compact
            highlight={
              [
                ['yield(void)', 'acquire(&p->lock);', 'p->state = RUNNABLE;'],
                [
                  'if (!holding(&p->lock))',
                  'if (mycpu()->noff != 1)',
                  'if (p->state == RUNNING)',
                  'if (intr_get())',
                  'swtch(&p->context, &mycpu()->context);',
                ],
                ['swtch(&p->context, &mycpu()->context);'],
                ['mycpu()->intena = intena;', 'release(&p->lock);'],
              ][step]
            }
            annotations={{
              'if (mycpu()->noff != 1)': 'chỉ được giữ đúng 1 khóa p->lock',
              'swtch(&p->context': 'nhảy sang c->context khi còn giữ khóa',
              'release(&p->lock);': 'nhả khóa nhận bàn giao từ scheduler',
            }}
          />
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full">
            <DiagramDefs prefix="l1sl" />

            {/* User / Kernel boundary dashed line */}
            <line x1={32} y1={196} x2={968} y2={196} stroke={T.ruleSolid} strokeDasharray="6 4" />
            <text x={500} y={186} fill={T.soft} fontSize={12.5} fontWeight={700} fontFamily={FONT.mono} textAnchor="middle" letterSpacing="0.08em">
              RANH GIỚI USER SPACE (TRAPFRAME: 31 REGS) / KERNEL SPACE (CONTEXT: 14 REGS)
            </text>

            {/* Connectors */}
            <Elbow points={eUserAYield} tone="accent" prefix="l1sl" visible flow={step === 0} />
            <ArrowLabel x={256} y={196} text="USERVEC" tone="accent" visible />
            {step === 0 && <Packet points={eUserAYield} tone="accent" />}

            <Elbow points={eYieldSched} tone="link" prefix="l1sl" visible={step >= 1} flow={step === 1} />
            <ArrowLabel x={335} y={282} text="SWTCH (GIỮ P_A)" tone="link" visible={step >= 1} />
            {step === 1 && <Packet points={eYieldSched} tone="link" />}

            <Elbow points={eSchedToB} tone="accent" prefix="l1sl" visible={step >= 2} flow={step === 2} />
            <ArrowLabel x={665} y={282} text="SWTCH (GIỮ P_B)" tone="accent" visible={step >= 2} />
            {step === 2 && <Packet points={eSchedToB} tone="accent" />}

            <Elbow points={eBToUserB} tone="sage" prefix="l1sl" visible={step >= 3} flow={step === 3} />
            <ArrowLabel x={746} y={196} text="USERRET" tone="sage" visible={step >= 3} />
            {step === 3 && <Packet points={eBToUserB} tone="sage" />}

            {/* Top row: User A & User B */}
            <Node
              x={44}
              y={44}
              w={252}
              h={114}
              tag="NỬA 1 · USER A"
              title="trapframe A (31 regs)"
              sub="ngắt đồng hồ -> usertrap()"
              kind={step === 0 ? 'focal' : 'store'}
              active={step === 0}
            />
            <Node
              x={704}
              y={44}
              w={252}
              h={114}
              tag="NỬA 2 · USER B"
              title="trapframe B (31 regs)"
              sub="userret khôi phục thanh ghi"
              kind={step === 3 ? 'sage' : 'dim'}
              active={step === 3}
              dim={step < 3}
            />

            {/* Middle row: Kernel A -> Scheduler -> Kernel B */}
            <Node
              x={44}
              y={234}
              w={252}
              h={168}
              tag="KERNEL THREAD A"
              title="yield() -> sched()"
              sub={
                step === 0
                  ? 'acquire(p_A->lock), RUNNABLE'
                  : '4 bất biến OK -> giữ p_A->lock vào swtch'
              }
              kind={step === 0 || step === 1 ? 'focal' : 'store'}
              active={step === 0 || step === 1}
            />
            <Node
              x={374}
              y={234}
              w={252}
              h={168}
              tag="CPU SCHEDULER"
              title="c->context"
              sub={
                step === 2
                  ? 'release(p_A->lock) -> acquire(p_B->lock) -> swtch'
                  : 'vòng quét proc[64] trên lõi CPU'
              }
              kind={step === 2 ? 'focal' : 'store'}
              active={step === 2}
              dim={step < 2}
            />
            <Node
              x={704}
              y={234}
              w={252}
              h={168}
              tag="KERNEL THREAD B"
              title="yield() / forkret()"
              sub="nhận p_B->lock từ scheduler -> tự gọi release(p_B->lock)"
              kind={step === 3 ? 'sage' : 'dim'}
              active={step === 3}
              dim={step < 3}
            />

            {/* Bottom lock handoff summary bar */}
            <rect
              x={44}
              y={462}
              width={912}
              height={176}
              rx={8}
              fill={step === 1 ? T.linkTint : step === 3 ? T.sageTint : T.paper3}
              stroke={step === 1 ? T.link : step === 3 ? T.sage : T.ruleSolid}
              strokeWidth={step >= 1 ? 2 : 1.2}
            />
            <text x={74} y={502} fill={step === 3 ? T.sage : T.accent} fontSize={14} fontWeight={700} fontFamily={FONT.mono} letterSpacing="0.08em">
              {step === 0 && 'BƯỚC 1: LƯU 31 THANH GHI USER VÀO TRAPFRAME A'}
              {step === 1 && 'BƯỚC 2: 4 BẤT BIẾN CỦA SCHED() TRƯỚC KHI ĐỔI STACK'}
              {step === 2 && 'BƯỚC 3: BÀN GIAO KHÓA TẠI SCHEDULER() (A -> NHẢ, B -> GIỮ)'}
              {step === 3 && 'BƯỚC 4: BÀN GIAO KHÓA BÊN KIA SWTCH() & VỀ USER B'}
            </text>
            <text x={74} y={544} fill={T.ink} fontSize={18} fontWeight={500} fontFamily={FONT.sans}>
              {step === 0 && 'Ngắt đồng hồ đưa tiến trình A vào nhân; yield() lấy p_A->lock và đổi p_A->state = RUNNABLE.'}
              {step === 1 && 'sched() kiểm tra: holding(&p->lock), noff == 1, state != RUNNING, !intr_get() rồi giữ khóa vào swtch().'}
              {step === 2 && 'scheduler() tỉnh lại trên c->context, nhả p_A->lock, chọn p_B, lấy p_B->lock và gọi swtch() sang B.'}
              {step === 3 && 'Bên kia swtch(), B tỉnh dậy trong yield() (hoặc forkret() nếu mới tạo) và tự gọi release(&p_B->lock).'}
            </text>
            <text x={74} y={584} fill={T.muted} fontSize={15.5} fontFamily={FONT.mono}>
              {step === 0 && 'Nếu không giữ p_A->lock trong lúc swtch, hart khác có thể chạy A trước khi A rời kernel stack.'}
              {step === 1 && 'Cấm giữ thêm bất kỳ spinlock nào khác (noff == 1) để tránh deadlock khi tiến trình ngủ lâu.'}
              {step === 2 && 'Trách nhiệm khóa được chuyển tay: A lấy -> scheduler nhả; scheduler lấy -> B nhả.'}
              {step === 3 && 'Sau khi nhả p_B->lock, userret khôi phục 31 thanh ghi từ trapframe B và chạy tiếp User B.'}
            </text>
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 9 [CACH XV6 GIAI]: Context switch in swtch.S                 */
/* ------------------------------------------------------------------ */
const L1_SWTCH_STEPS = [
  '1. Nhận a0 (old) & a1 (new)',
  '2. Cất 14 thanh ghi (sd)',
  '3. Nạp 14 thanh ghi (ld)',
  '4. Lệnh ret nhảy tới ra mới',
]

function Lab1Xv6SwtchSlide({ step }: { step: number }) {
  const showLoad = step >= 2

  const pSave: Pt[] = [
    { x: 380, y: 248 },
    { x: 270, y: 248 },
  ]
  const pLoad: Pt[] = [
    { x: 730, y: 248 },
    { x: 620, y: 248 },
  ]
  const pRet: Pt[] = [
    { x: 500, y: 404 },
    { x: 500, y: 508 },
  ]

  const stripText = [
    'Quy ước RISC-V: a0 = &old (context đang chạy), a1 = &new (context cần chuyển sang)',
    '14 lệnh sd ghi ra, sp và s0..s11 (112 byte) của ngữ cảnh cũ ra bộ nhớ old',
    '14 lệnh ld nạp ra, sp và s0..s11 từ new vào CPU (đổi luôn kernel stack sp)',
    'Lệnh ret nhảy pc = ra mới: không cần lệnh chuyển ngữ cảnh phần cứng đặc biệt',
  ][step]

  return (
    <SlideFrame
      section="lab1"
      phase="xv6"
      title="Chuyển ngữ cảnh kernel bằng 14 cặp lệnh trong swtch.S"
      subtitle="lab1/kernel/swtch.S · void swtch(struct context *old, struct context *new)"
      step={step}
      steps={4}
      stepLabels={L1_SWTCH_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="lab1/kernel/swtch.S"
            start={showLoad ? 'ld ra, 0(a1)' : 'swtch:'}
            end={showLoad ? 'ret' : 'sd s11, 104(a0)'}
            highlight={
              [
                ['swtch:', 'sd ra, 0(a0)'],
                ['sd ra, 0(a0)', 'sd sp, 8(a0)', 'sd s0, 16(a0)', 'sd s11, 104(a0)'],
                ['ld ra, 0(a1)', 'ld sp, 8(a1)', 'ld s0, 16(a1)', 'ld s11, 104(a1)'],
                ['ld ra, 0(a1)', 'ret'],
              ][step]
            }
            annotations={{
              'sd ra, 0(a0)': 'cất địa chỉ trở về old',
              'sd sp, 8(a0)': 'cất đỉnh stack old',
              'ld ra, 0(a1)': 'nạp điểm tiếp tục new',
              ret: 'nhảy sang ra mới',
            }}
          />
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full">
            <DiagramDefs prefix="l1sw" />

            <Elbow points={pSave} tone="link" prefix="l1sw" visible={step >= 1} flow={step === 1} />
            <ArrowLabel x={325} y={222} text="SD X14" tone="link" visible={step >= 1} />
            {step === 1 && <Packet points={pSave} tone="link" />}

            <Elbow points={pLoad} tone="accent" prefix="l1sw" visible={step >= 2} flow={step === 2} />
            <ArrowLabel x={675} y={222} text="LD X14" tone="accent" visible={step >= 2} />
            {step === 2 && <Packet points={pLoad} tone="accent" />}

            <Elbow points={pRet} tone="sage" prefix="l1sw" visible={step >= 3} flow={step === 3} />
            <ArrowLabel x={586} y={456} text="RET -> PC = RA" tone="sage" visible={step >= 3} />
            {step === 3 && <Packet points={pRet} tone="sage" />}

            <Node
              x={30}
              y={104}
              w={240}
              h={296}
              tag="A0 = &OLD"
              title="c->context"
              sub={step >= 1 ? 'đã lưu ra, sp, s0..s11' : 'chờ cất 14 thanh ghi'}
              kind={step === 1 ? 'link' : 'store'}
              active={step === 1}
            />
            <Node
              x={380}
              y={104}
              w={240}
              h={296}
              tag="CPU #0 REGS"
              title="ra · sp · s0..s11"
              sub={step >= 2 ? 'đang giữ ngữ cảnh new' : 'đang giữ ngữ cảnh old'}
              kind={step === 0 || step === 2 ? 'focal' : 'default'}
              active={step === 0 || step === 2}
            />
            <Node
              x={730}
              y={104}
              w={240}
              h={296}
              tag="A1 = &NEW"
              title="p->context"
              sub="ra = forkret / sched"
              kind={step === 2 ? 'focal' : 'store'}
              active={step === 2}
              dim={step === 1}
            />

            <Node
              x={30}
              y={508}
              w={940}
              h={124}
              tag={step === 3 ? 'SAU LỆNH RET' : 'CƠ CHẾ CALLEE-SAVED (112 BYTE)'}
              title={step === 3 ? 'CPU chạy tiếp đúng tại ra của tiến trình mới' : 'Chỉ cần lưu 14 thanh ghi theo ABI'}
              sub={stripText}
              kind={step === 3 ? 'sage' : 'store'}
              active={step === 3}
            />
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 10 [CACH MINH GIAI]: p->nsched++ in scheduler() (3 steps)    */
/* ------------------------------------------------------------------ */
const L1_NSCHED_STEPS = [
  '1. Duyệt vòng proc[64] & khóa p->lock',
  '2. Tăng p->nsched++ khi chọn RUNNABLE',
  '3. swtch() & xóa sạch khi tái dùng slot',
]

function Lab1SolNschedSlide({ step }: { step: number }) {
  const slots = [
    { idx: 0, pid: 'PID 1', name: 'init', state: 'SLEEPING', nsched: 24 },
    { idx: 1, pid: 'PID 2', name: 'sh', state: 'SLEEPING', nsched: 17 },
    {
      idx: 2,
      pid: 'PID 5',
      name: 'sysinfotest',
      state: step >= 1 ? 'RUNNING' : 'RUNNABLE',
      nsched: step >= 1 ? 12 : 11,
      target: true,
    },
    { idx: 3, pid: 'PID 6', name: 'child', state: 'RUNNABLE', nsched: 3 },
    { idx: 4, pid: '---', name: 'trống', state: 'UNUSED', nsched: 0 },
  ]

  const ptrX = step === 0 ? 124 : 492
  const ePick: Pt[] = [
    { x: 492, y: 314 },
    { x: 492, y: 396 },
  ]

  return (
    <SlideFrame
      section="lab1"
      phase="solution"
      title="Bộ lập lịch Round-Robin và cách nhóm đếm p->nsched++"
      subtitle="lab1/kernel/proc.c :: scheduler() · allocproc() · freeproc()"
      step={step}
      steps={3}
      stepLabels={L1_NSCHED_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="lab1/kernel/proc.c"
            start="int found = 0;"
            end="mycpu()->intena = 0;"
            highlight={
              [
                ['for (p = proc; p < &proc[NPROC]; p++) {', 'acquire(&p->lock);', 'if (p->state == RUNNABLE) {'],
                ['p->state = RUNNING;', 'p->nsched++;'],
                ['c->proc = p;', 'swtch(&c->context, &p->context);'],
              ][step]
            }
            annotations={{
              'acquire(&p->lock);': 'khóa slot tránh 2 hart chọn trùng',
              'p->nsched++;': 'tăng nguyên tử dưới p->lock',
              'swtch(&c->context': 'chuyển sang ngữ cảnh tiến trình',
            }}
          />
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full">
            <DiagramDefs prefix="l1ns" />

            {/* Header strip */}
            <text x={44} y={44} fill={T.soft} fontSize={13.5} fontWeight={700} fontFamily={FONT.mono} letterSpacing="0.08em">
              BẢNG PROC[0..4] (NPROC = 64) · QUÉT ROUND-ROBIN
            </text>

            {/* Animated pointer badge */}
            <motion.g
              animate={{ x: ptrX - 80 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <rect x={0} y={66} width={160} height={32} rx={5} fill={T.accent} />
              <text
                x={80}
                y={87}
                fill="#111111"
                fontSize={13.5}
                fontWeight={700}
                fontFamily={FONT.mono}
                textAnchor="middle"
              >
                {step === 0 ? 'p = &proc[0]' : 'p = &proc[2]'}
              </text>
              <polygon points="73,98 87,98 80,108" fill={T.accent} />
            </motion.g>

            {/* 5 proc slots */}
            {slots.map((s) => {
              const x = 44 + s.idx * 184
              const isSelected = (step === 0 && s.idx === 0) || (step >= 1 && s.idx === 2)
              const isRunning = s.target && step >= 1
              const stroke = isRunning
                ? T.sage
                : isSelected
                  ? T.accent
                  : s.state === 'UNUSED'
                    ? T.rule
                    : T.ruleSolid
              const fill = isRunning ? T.sageTint : isSelected ? T.accentTint : T.paper2

              return (
                <g key={s.idx} opacity={s.state === 'UNUSED' ? 0.42 : 1}>
                  <rect
                    x={x}
                    y={118}
                    width={168}
                    height={196}
                    rx={8}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isSelected || isRunning ? 2.2 : 1.2}
                  />
                  <text x={x + 84} y={148} fill={T.soft} fontSize={12.5} fontFamily={FONT.mono} textAnchor="middle">
                    {`proc[${s.idx}]`}
                  </text>
                  <text x={x + 84} y={182} fill={T.ink} fontSize={20} fontWeight={700} fontFamily={FONT.sans} textAnchor="middle">
                    {s.pid}
                  </text>
                  <text x={x + 84} y={208} fill={T.muted} fontSize={13.5} fontFamily={FONT.mono} textAnchor="middle">
                    {s.name}
                  </text>
                  <rect
                    x={x + 22}
                    y={224}
                    width={124}
                    height={28}
                    rx={4}
                    fill={T.paper3}
                    stroke={isRunning ? T.sage : s.state === 'RUNNABLE' ? T.link : T.ruleSolid}
                  />
                  <text
                    x={x + 84}
                    y={243}
                    fill={isRunning ? T.sage : s.state === 'RUNNABLE' ? T.link : T.soft}
                    fontSize={12}
                    fontWeight={700}
                    fontFamily={FONT.mono}
                    textAnchor="middle"
                  >
                    {s.state}
                  </text>
                  <text
                    x={x + 84}
                    y={292}
                    fill={isRunning ? T.sage : T.ink}
                    fontSize={15}
                    fontWeight={700}
                    fontFamily={FONT.mono}
                    textAnchor="middle"
                  >
                    {`nsched = ${s.nsched}`}
                  </text>
                </g>
              )
            })}

            <Elbow points={ePick} tone="sage" prefix="l1ns" visible={step >= 1} flow={step >= 1} />
            <ArrowLabel x={630} y={356} text={step === 2 ? 'SWTCH(&C, &P)' : 'P->NSCHED++ (11 -> 12)'} tone="sage" visible={step >= 1} />
            {step >= 1 && <Packet points={ePick} tone="sage" />}

            {/* Bottom counter & lifecycle readout */}
            <Node
              x={44}
              y={396}
              w={912}
              h={126}
              tag={step >= 1 ? 'PID 5 · ĐANG GIỮ P->LOCK' : 'VỊ TRÍ ĐẾM AN TOÀN ĐA LÕI'}
              title={
                step === 0
                  ? 'Chỉ tăng ngay sau khi vượt qua điều kiện p->state == RUNNABLE'
                  : step === 1
                    ? 'p->state = RUNNING; p->nsched++; (11 -> 12)'
                    : 'c->proc = p; swtch(&c->context, &p->context);'
              }
              sub={
                step === 2
                  ? 'Đếm đủ cả lần chạy đầu vào forkret() lẫn mỗi lần thức dậy sau yield()/sleep()'
                  : 'Đang giữ p->lock nên hai lõi CPU không bao giờ cộng đè hoặc chọn trùng cùng tiến trình'
              }
              kind={step >= 1 ? 'sage' : 'store'}
              active={step >= 1}
            />

            <rect
              x={44}
              y={548}
              width={912}
              height={96}
              rx={8}
              fill={step === 2 ? T.accentTint : T.paper3}
              stroke={step === 2 ? T.accent : T.ruleSolid}
              strokeWidth={step === 2 ? 2 : 1.2}
            />
            <text x={72} y={584} fill={T.accent} fontSize={13.5} fontWeight={700} fontFamily={FONT.mono} letterSpacing="0.08em">
              TÁI SỬ DỤNG Ô PROC[] SAU FREEPROC()
            </text>
            <text x={72} y={620} fill={T.ink} fontSize={17.5} fontWeight={500} fontFamily={FONT.sans}>
              freeproc() trả slot về UNUSED; khi allocproc() cấp lại slot cho tiến trình mới, p-&gt;nsched = 0 để không dính số cũ.
            </text>
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ================================================================== */
/* CUM 1C: THIET KE SYSINFO, KHOA DONG BO & KIEM CHUNG (Slides 11-17) */
/* ================================================================== */

/* ------------------------------------------------------------------ */
/* Slide 11 [BAI TOAN]: sysinfo() Lab 1 design barriers (34,952 B)    */
/* ------------------------------------------------------------------ */
const L1_SYSINFO_PROB_STEPS = [
  '1. Mục tiêu sysinfo() bản Lab 1',
  '2. Rào cản 1: 34.952 B >> stack 4 KB',
  '3. Rào cản 2: đa khóa & deadlock',
]

function Lab1SysinfoProblemSlide({ step }: { step: number }) {
  const pTop: Pt[] = [
    { x: 480, y: 296 },
    { x: 580, y: 296 },
    { x: 580, y: 200 },
    { x: 680, y: 200 },
  ]
  const pBot: Pt[] = [
    { x: 480, y: 404 },
    { x: 580, y: 404 },
    { x: 580, y: 512 },
    { x: 680, y: 512 },
  ]
  const pTopOut: Pt[] = [
    { x: 1160, y: 200 },
    { x: 1250, y: 200 },
    { x: 1250, y: 316 },
    { x: 1340, y: 316 },
  ]
  const pBotOut: Pt[] = [
    { x: 1160, y: 512 },
    { x: 1250, y: 512 },
    { x: 1250, y: 392 },
    { x: 1340, y: 392 },
  ]

  return (
    <SlideFrame
      section="lab1"
      phase="problem"
      title="Bài toán thiết kế sysinfo() bản Lab 1: tràn stack 4 KB và kẹt đa khóa"
      subtitle="struct sysinfo (34.952 B) · Gom đồng thời ftable.file[100] và proc[64]"
      step={step}
      steps={3}
      stepLabels={L1_SYSINFO_PROB_STEPS}
    >
      <svg
        viewBox="0 0 1800 720"
        className="h-full w-full"
        role="img"
        aria-labelledby="l1sp-t l1sp-d"
      >
        <title id="l1sp-t">Bài toán thiết kế sysinfo bản Lab 1 và hai rào cản trong nhân</title>
        <desc id="l1sp-d">
          sysinfo bản Lab 1 thu thập danh sách 100 tập tin mở và 64 tiến trình với kích thước 34952
          byte, gấp 8.5 lần kernel stack 4096 byte, đồng thời phải đọc an toàn hai bảng dùng khóa
          riêng trên hệ đa lõi.
        </desc>
        <DiagramDefs prefix="l1sp" />

        <Elbow points={pTop} tone="red" prefix="l1sp" visible={step >= 1} flow={step === 1} />
        <ArrowLabel x={580} y={176} text="8.5X KSTACK" tone="red" visible={step >= 1} />
        {step === 1 && <Packet points={pTop} tone="red" label="PANIC" />}

        <Elbow points={pBot} tone="red" prefix="l1sp" visible={step >= 2} flow={step === 2} />
        <ArrowLabel x={580} y={538} text="NHIỀU KHÓA" tone="red" visible={step >= 2} />
        {step === 2 && <Packet points={pBot} tone="red" label="DEADLOCK?" />}

        <Elbow points={pTopOut} tone="sage" dashed prefix="l1sp" visible={step >= 1} />
        <Elbow points={pBotOut} tone="sage" dashed prefix="l1sp" visible={step >= 2} flow={step === 2} />

        <Node
          x={100}
          y={240}
          w={380}
          h={220}
          tag="LỜI GỌI USER · LAB 1"
          title="sysinfo(&buf)"
          sub="chụp 2 bảng: files[100] (o_files) · processes[64] (n_procs)"
          kind="focal"
          active={step === 0}
        />

        <Node
          x={680}
          y={96}
          w={480}
          h={208}
          tag="RÀO CẢN 1 · BỘ NHỚ STACK"
          title="34.952 B >> 4.096 B kernel stack"
          sub="8 + 100 x 288 + 64 x 96 = 34.952 B -> biến cục bộ đè guard page -> panic"
          kind={step === 1 ? 'red' : 'store'}
          active={step === 1}
          dim={step < 1}
        />

        <Node
          x={680}
          y={408}
          w={480}
          h={208}
          tag="RÀO CẢN 2 · ĐỒNG BỘ ĐA KHÓA"
          title="Gom đồng thời ftable.file[] & proc[]"
          sub="lồng khóa ngược chiều hoặc copyout() dưới spinlock -> treo hệ thống"
          kind={step === 2 ? 'red' : 'store'}
          active={step === 2}
          dim={step < 2}
        />

        <Node
          x={1340}
          y={240}
          w={360}
          h={220}
          tag="MỤC TIÊU THIẾT KẾ"
          title="Không tràn stack · Không deadlock"
          sub="vùng đệm static .bss + sleeplock + tách pha khóa"
          kind={step >= 1 ? 'sage' : 'dim'}
          dim={step === 0}
        />
      </svg>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 12 [CACH XV6 GIAI]: spinlock vs sleeplock & copyout() rules  */
/* ------------------------------------------------------------------ */
const L1_LOCKS_STEPS = [
  '1. So sánh spinlock vs sleeplock',
  '2. Lý do 1: copyout() gọi vmfault()',
  '3. Lý do 2: tắt ngắt khi chép ~35 KB',
  '4. Quy tắc cùng chiều wait_lock -> p->lock',
]

function Lab1Xv6LocksSlide({ step }: { step: number }) {
  const eFault: Pt[] = [
    { x: 262, y: 392 },
    { x: 356, y: 392 },
  ]
  const eOrder: Pt[] = [
    { x: 656, y: 392 },
    { x: 744, y: 392 },
  ]

  return (
    <SlideFrame
      section="lab1"
      phase="xv6"
      title="Spinlock vs sleeplock và 2 lý do cấm gọi copyout() dưới spinlock"
      subtitle="lab1/kernel/vm.c :: copyout() · lab1/kernel/sleeplock.c"
      step={step}
      steps={4}
      stepLabels={L1_LOCKS_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="lab1/kernel/vm.c"
            start="pa0 = walkaddr(pagetable, va0);"
            end="memmove((void *)"
            highlight={
              [
                ['pa0 = walkaddr(pagetable, va0);', 'memmove((void *)(pa0 + (dstva - va0)), src, n);'],
                ['if (pa0 == 0) {', 'if ((pa0 = vmfault(pagetable, psz, va0, 0)) == 0) {'],
                ['n = PGSIZE - (dstva - va0);', 'memmove((void *)(pa0 + (dstva - va0)), src, n);'],
                ['pte = walk(pagetable, va0, 0);', 'if ((*pte & PTE_W) == 0)'],
              ][step]
            }
            annotations={{
              'vmfault(pagetable': 'gặp trang cấp phát lười -> gọi kalloc()',
              '(*pte & PTE_W) == 0': 'chặn ghi đè trang chỉ đọc (Test 8)',
              'memmove((void *)': 'vòng lặp chép ~35 KB (~9 trang)',
            }}
          />
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full">
            <DiagramDefs prefix="l1lk" />

            {/* Top pair: spinlock vs sleeplock */}
            <Node
              x={44}
              y={36}
              w={426}
              h={168}
              tag="SPINLOCK (ACQUIRE)"
              title="Tắt ngắt (push_off) · Xoay chờ"
              sub="chỉ giữ rất ngắn · cấm gọi sleep() và copyout()"
              kind={step === 0 ? 'focal' : 'store'}
              active={step === 0}
            />
            <Node
              x={530}
              y={36}
              w={426}
              h={168}
              tag="SLEEPLOCK (ACQUIRESLEEP)"
              title="Ngủ nhường CPU · Bật ngắt"
              sub="giữ an toàn qua thao tác dài như copyout() 34.952 B"
              kind={step === 0 ? 'sage' : 'store'}
              active={step === 0}
            />

            {/* Divider */}
            <line x1={44} y1={244} x2={956} y2={244} stroke={T.rule} strokeDasharray="6 4" />
            <text
              x={500}
              y={278}
              fill={step === 1 || step === 2 ? T.red : step === 3 ? T.sage : T.soft}
              fontSize={13.5}
              fontWeight={700}
              fontFamily={FONT.mono}
              textAnchor="middle"
              letterSpacing="0.08em"
            >
              {step === 1
                ? 'LÝ DO 1: COPYOUT() CÓ THỂ GỌI VMFAULT() -> KALLOC() ĐỤNG KHÓA KHÁC'
                : step === 2
                  ? 'LÝ DO 2: GIỮ SPINLOCK TẮT NGẮT ĐỒNG HỒ QUÁ LÂU KHI CHÉP ~35 KB'
                  : 'QUY TẮC KHÓA AN TOÀN: SLEEPLOCK CHO COPYOUT(), CÙNG CHIỀU CHO SPINLOCK'}
            </text>

            {/* Middle row: 2 reasons visually laid out */}
            <Elbow points={eFault} tone="red" prefix="l1lk" visible={step >= 1} flow={step === 1} />
            {step === 1 && <Packet points={eFault} tone="red" />}

            <Elbow points={eOrder} tone="red" prefix="l1lk" visible={step >= 2} flow={step === 2} />
            {step === 2 && <Packet points={eOrder} tone="red" />}

            <Node
              x={44}
              y={308}
              w={218}
              h={168}
              tag="LÝ DO 1"
              title="copyout()"
              sub="pa0 == 0 (lazy page)"
              kind={step === 1 ? 'red' : 'store'}
              active={step === 1}
              dim={step < 1}
            />
            <Node
              x={356}
              y={308}
              w={220}
              h={168}
              tag="PHÁT SINH KHÓA"
              title="vmfault -> kalloc"
              sub="lồng khóa cấp phát trang"
              kind={step === 1 ? 'red' : 'store'}
              active={step === 1}
              dim={step < 1}
            />

            <Node
              x={608}
              y={308}
              w={348}
              h={168}
              tag="LÝ DO 2 · CHÉP ~35 KB (~9 TRANG)"
              title="Bịt ngắt đồng hồ kéo dài"
              sub="spinlock tắt ngắt trên lõi CPU -> các lõi khác xoay chờ, nghẽn lập lịch"
              kind={step === 2 ? 'red' : 'store'}
              active={step === 2}
              dim={step < 2}
            />

            {/* Bottom takeaway / Step 3 lock ordering */}
            <rect
              x={44}
              y={520}
              width={912}
              height={120}
              rx={8}
              fill={step === 3 ? T.sageTint : step >= 1 ? T.redTint : T.paper3}
              stroke={step === 3 ? T.sage : step >= 1 ? T.red : T.ruleSolid}
              strokeWidth={step >= 1 ? 2 : 1.2}
            />
            <text x={74} y={560} fill={step === 3 ? T.sage : T.red} fontSize={14} fontWeight={700} fontFamily={FONT.mono} letterSpacing="0.08em">
              {step === 0 && 'CHỌN ĐÚNG LOẠI KHÓA CHO TỪNG TẦNG'}
              {step === 1 && 'CẤM LỒNG COPYOUT() TRONG VÙNG SPINLOCK (VMFAULT -> KALLOC)'}
              {step === 2 && 'CHÉP 34.952 BYTE PHẢI CHẠY DƯỚI SLEEPLOCK (BẬT NGẮT)'}
              {step === 3 && 'THỨ TỰ KHÓA BẮT BUỘC TRONG PROC.C: LUÔN WAIT_LOCK -> P->LOCK'}
            </text>
            <text x={74} y={602} fill={T.ink} fontSize={18} fontWeight={500} fontFamily={FONT.sans}>
              {step === 0 && 'Spinlock bảo vệ thao tác bộ nhớ rất ngắn; sleeplock bọc toàn bộ sys_sysinfo() cho phép ngủ chờ.'}
              {step === 1 && 'Trang cấp phát lười từ sbrk() chưa có PA; copyout() gọi vmfault() -> kalloc() dễ vi phạm thứ tự khóa.'}
              {step === 2 && 'Khi đã nhả hết spinlock, copyout() chạy dưới sysinfo_lock vẫn cho phép ngắt đồng hồ và lập lịch bình thường.'}
              {step === 3 && 'kwait(), kexit() và collect_procs() đều lấy wait_lock trước p->lock -> loại bỏ hoàn toàn vòng chờ deadlock.'}
            </text>
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 13 [CACH MINH GIAI]: Static sysinfo_buf (34,952 B) + init    */
/* ------------------------------------------------------------------ */
const L1_BUF_STEPS = [
  '1. Header 8 B + files + processes',
  '2. Tổng 34.952 B vs stack 4.096 B',
  '3. Đặt static .bss & sleeplock',
  '4. Khởi tạo sysinfoinit() trong main()',
]

function Lab1SolBufferSlide({ step }: { step: number }) {
  const codeCfg = [
    {
      file: 'lab1/kernel/sysinfo.h',
      start: 'struct processinfo {',
      end: '#endif',
      hl: ['struct sysinfo {', 'int o_files; // so file hop le', 'int n_procs; // so process hop le'],
      ann: { 'int o_files;': '4 B + 4 B = 8 B header' },
    },
    {
      file: 'lab1/kernel/sysinfo.h',
      start: 'struct processinfo {',
      end: '#endif',
      hl: ['struct fileinfo files[NFILE];', 'struct processinfo processes[NPROC];'],
      ann: {
        'files[NFILE];': '100 x 288 B = 28.800 B',
        'processes[NPROC];': '64 x 96 B = 6.144 B',
      },
    },
    {
      file: 'lab1/kernel/sysproc.c',
      start: '// struct sysinfo ~35KB',
      end: '}',
      hl: [
        'static struct sysinfo sysinfo_buf;',
        'static struct sleeplock sysinfo_lock;',
        'initsleeplock(&sysinfo_lock, "sysinfo");',
      ],
      ann: {
        'static struct sysinfo sysinfo_buf;': 'nằm ở vùng .bss nhân (34.952 B)',
        'static struct sleeplock sysinfo_lock;': 'tuần tự hóa truy cập đệm',
      },
    },
    {
      file: 'lab1/kernel/main.c',
      start: 'procinit();',
      end: 'fileinit();',
      hl: ['procinit();         // process table', 'sysinfoinit();      // khoa cua sysinfo'],
      ann: { 'sysinfoinit();': 'gọi 1 lần trên hart 0 lúc boot' },
    },
  ][step]

  const pBoot: Pt[] = [
    { x: 356, y: 540 },
    { x: 432, y: 540 },
  ]
  const pCopy: Pt[] = [
    { x: 676, y: 540 },
    { x: 744, y: 540 },
  ]

  return (
    <SlideFrame
      section="lab1"
      phase="solution"
      title="Cách nhóm giải (1): vùng đệm tĩnh static sysinfo_buf (34.952 B) & sysinfoinit()"
      subtitle="lab1/kernel/sysinfo.h · lab1/kernel/sysproc.c · lab1/kernel/main.c"
      step={step}
      steps={4}
      stepLabels={L1_BUF_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file={codeCfg.file}
            start={codeCfg.start}
            end={codeCfg.end}
            highlight={codeCfg.hl}
            annotations={codeCfg.ann}
          />
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full">
            <DiagramDefs prefix="l1bf" />

            {/* Bar 1: Kernel stack 4,096 B */}
            <text x={56} y={64} fill={T.muted} fontSize={14} fontWeight={600} fontFamily={FONT.mono} letterSpacing="0.06em">
              KERNEL STACK MỖI TIẾN TRÌNH: 4.096 B (1 TRANG PGSIZE)
            </text>
            <rect
              x={56}
              y={82}
              width={104}
              height={60}
              rx={5}
              fill={T.redTint}
              stroke={T.red}
              strokeWidth={step === 1 ? 2.2 : 1.4}
            />
            <text x={108} y={118} fill={T.ink} fontSize={14} fontWeight={700} fontFamily={FONT.mono} textAnchor="middle">
              4.096 B
            </text>
            <rect
              x={168}
              y={82}
              width={186}
              height={60}
              rx={5}
              fill="none"
              stroke={T.red}
              strokeDasharray="5 4"
              strokeOpacity={0.75}
            />
            <text x={261} y={118} fill={T.red} fontSize={13} fontWeight={600} fontFamily={FONT.mono} textAnchor="middle">
              GUARD PAGE (PANIC)
            </text>

            {/* Bar 2: struct sysinfo 34,952 B */}
            <text x={56} y={214} fill={T.ink} fontSize={14} fontWeight={700} fontFamily={FONT.mono} letterSpacing="0.06em">
              STRUCT SYSINFO BẢN LAB 1 = 8 + 28.800 + 6.144 = 34.952 B (GẤP 8,5 LẦN STACK)
            </text>

            {/* Header 8 B */}
            <rect x={56} y={236} width={24} height={76} rx={4} fill={T.sageTint} stroke={T.sage} strokeWidth={step === 0 ? 2.2 : 1.5} />
            {/* files[100] = 28,800 B */}
            <rect
              x={84}
              y={236}
              width={704}
              height={76}
              rx={4}
              fill={T.accentTint}
              stroke={T.accent}
              strokeWidth={step === 1 ? 2.2 : 1.5}
            />
            <text x={436} y={268} fill={T.ink} fontSize={18} fontWeight={600} fontFamily={FONT.sans} textAnchor="middle">
              files[100]: 100 x 288 B = 28.800 B
            </text>
            <text x={436} y={295} fill={T.accent} fontSize={13.5} fontFamily={FONT.mono} textAnchor="middle">
              82,4% dung lượng (mỗi fileinfo chứa pids[64] + 4 B căn lề)
            </text>

            {/* processes[64] = 6,144 B */}
            <rect
              x={792}
              y={236}
              width={152}
              height={76}
              rx={4}
              fill={T.linkTint}
              stroke={T.link}
              strokeWidth={step === 1 ? 2.2 : 1.5}
            />
            <text x={868} y={268} fill={T.ink} fontSize={15} fontWeight={600} fontFamily={FONT.sans} textAnchor="middle">
              procs[64]
            </text>
            <text x={868} y={293} fill={T.link} fontSize={13} fontFamily={FONT.mono} textAnchor="middle">
              6.144 B
            </text>

            <text x={56} y={342} fill={T.sage} fontSize={13.5} fontWeight={600} fontFamily={FONT.mono}>
              ^ header: 8 B (int o_files + int n_procs, vừa khít căn lề 8 B trước uint64 id)
            </text>

            {/* Bottom boot & static .bss diagram */}
            <Elbow points={pBoot} tone="link" prefix="l1bf" visible={step >= 3} flow={step === 3} />
            {step === 3 && <Packet points={pBoot} tone="link" />}

            <Elbow points={pCopy} tone="sage" prefix="l1bf" visible={step >= 2} flow={step === 2} />
            {step === 2 && <Packet points={pCopy} tone="sage" />}

            <Node
              x={56}
              y={454}
              w={300}
              h={172}
              tag="BOOT TRÊN HART 0"
              title="main() -> sysinfoinit()"
              sub='initsleeplock(&sysinfo_lock, "sysinfo")'
              kind={step === 3 ? 'link' : 'store'}
              active={step === 3}
              dim={step < 2}
            />
            <Node
              x={432}
              y={454}
              w={244}
              h={172}
              tag="VÙNG .BSS NHÂN"
              title="static sysinfo_buf"
              sub="34.952 B · bảo vệ bởi sysinfo_lock"
              kind={step === 2 ? 'focal' : 'store'}
              active={step === 2}
              dim={step < 2}
            />
            <Node
              x={744}
              y={454}
              w={200}
              h={172}
              tag="USER SPACE"
              title="copyout()"
              sub="chép 34.952 B sang addr"
              kind={step >= 2 ? 'sage' : 'dim'}
              active={step === 2 || step === 3}
              dim={step < 2}
            />
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 14 [CACH MINH GIAI]: 3-phase locks & non-atomic trade-off    */
/* ------------------------------------------------------------------ */
const L1_LOCK_ORDER_STEPS = [
  '1. Giữ sleeplock sysinfo_lock',
  '2. Pha 1: ftable.lock -> nhả',
  '3. Pha 2: wait_lock -> p->lock -> nhả',
  '4. Pha 3: copyout() & đánh đổi non-atomic',
]

function Lab1SolLockOrderSlide({ step }: { step: number }) {
  const lanes = [
    {
      y: 62,
      x: 68,
      w: 864,
      tag: 'SLEEPLOCK BAO TRÙM',
      label: 'sysinfo_lock (acquiresleep -> releasesleep)',
      tone: 'accent' as const,
      active: step === 0 || step === 3,
      visible: true,
    },
    {
      y: 196,
      x: 80,
      w: 224,
      tag: 'PHA 1 · FILE.C',
      label: 'ftable.lock',
      tone: 'link' as const,
      active: step === 1,
      visible: step >= 1,
    },
    {
      y: 314,
      x: 372,
      w: 260,
      tag: 'PHA 2 · PROC.C',
      label: 'wait_lock -> p->lock',
      tone: 'accent' as const,
      active: step === 2,
      visible: step >= 2,
    },
    {
      y: 432,
      x: 668,
      w: 256,
      tag: 'PHA 3 · VM.C (0 SPINLOCK)',
      label: 'copyout(34.952 B)',
      tone: 'sage' as const,
      active: step === 3,
      visible: step >= 3,
    },
  ]

  const packetPaths: Pt[][] = [
    [
      { x: 68, y: 104 },
      { x: 932, y: 104 },
    ],
    [
      { x: 80, y: 238 },
      { x: 304, y: 238 },
    ],
    [
      { x: 372, y: 356 },
      { x: 632, y: 356 },
    ],
    [
      { x: 668, y: 474 },
      { x: 924, y: 474 },
    ],
  ]

  return (
    <SlideFrame
      section="lab1"
      phase="solution"
      title="Cách nhóm giải (2): 3 pha khóa tách rời và đánh đổi non-atomic snapshot"
      subtitle="lab1/kernel/sysproc.c :: sys_sysinfo()"
      step={step}
      steps={4}
      stepLabels={L1_LOCK_ORDER_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <CodePanel
            file="lab1/kernel/sysproc.c"
            fn="sys_sysinfo"
            compact
            highlight={
              [
                ['acquiresleep(&sysinfo_lock);', 'sysinfo_buf.o_files = 0;', 'sysinfo_buf.n_procs = 0;'],
                ['collect_files(&sysinfo_buf);'],
                ['collect_procs(&sysinfo_buf);'],
                [
                  'r = copyout(myproc()->pagetable, myproc()->sz, addr, (char *)&sysinfo_buf,',
                  'releasesleep(&sysinfo_lock);',
                ],
              ][step]
            }
            annotations={{
              'acquiresleep(&sysinfo_lock);': 'tuần tự hóa sysinfo_buf',
              'collect_files(&sysinfo_buf);': 'Pha 1: lấy rồi nhả ftable.lock',
              'collect_procs(&sysinfo_buf);': 'Pha 2: wait_lock -> p->lock',
              'releasesleep(&sysinfo_lock);': 'nhả sau khi copyout() xong',
            }}
          />
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full">
            <DiagramDefs prefix="l1lo" />

            <text x={68} y={40} fill={T.soft} fontSize={13} fontWeight={600} fontFamily={FONT.mono} letterSpacing="0.1em">
              {'TRỤC THỜI GIAN THỰC THI (TRÁI -> PHẢI)'}
            </text>

            {/* Non-atomic gap highlight between Phase 1 and Phase 2 */}
            <rect
              x={312}
              y={180}
              width={52}
              height={348}
              rx={4}
              fill={step === 3 ? T.redTint : 'transparent'}
              stroke={step === 3 ? T.red : T.ruleSolid}
              strokeDasharray="5 4"
            />
            <text
              x={338}
              y={170}
              fill={step === 3 ? T.red : T.soft}
              fontSize={11}
              fontWeight={700}
              fontFamily={FONT.mono}
              textAnchor="middle"
            >
              KHE HỞ
            </text>

            <line x1={650} y1={180} x2={650} y2={528} stroke={T.ruleSolid} strokeDasharray="5 4" />
            <text x={650} y={170} fill={T.soft} fontSize={11} fontFamily={FONT.mono} textAnchor="middle">
              NHẢ XONG
            </text>

            {lanes.map((lane) => {
              const stroke =
                lane.tone === 'sage' ? T.sage : lane.tone === 'link' ? T.link : T.accent
              const fill =
                lane.tone === 'sage' ? T.sageTint : lane.tone === 'link' ? T.linkTint : T.accentTint

              return (
                <motion.g
                  key={lane.tag}
                  animate={{ opacity: lane.visible ? 1 : 0.24 }}
                  transition={{ duration: 0.25 }}
                >
                  <rect
                    x={lane.x}
                    y={lane.y}
                    width={lane.w}
                    height={84}
                    rx={8}
                    fill={lane.active ? fill : T.paper2}
                    stroke={lane.active ? stroke : T.ruleSolid}
                    strokeWidth={lane.active ? 2.2 : 1.2}
                  />
                  <text
                    x={lane.x + 16}
                    y={lane.y + 27}
                    fill={lane.active ? stroke : T.soft}
                    fontSize={12}
                    fontWeight={700}
                    fontFamily={FONT.mono}
                    letterSpacing="0.06em"
                  >
                    {lane.tag}
                  </text>
                  <text
                    x={lane.x + 16}
                    y={lane.y + 59}
                    fill={T.ink}
                    fontSize={17}
                    fontWeight={600}
                    fontFamily={FONT.mono}
                  >
                    {lane.label}
                  </text>
                </motion.g>
              )
            })}

            <Packet
              points={packetPaths[step]}
              tone={step === 1 ? 'link' : step === 3 ? 'sage' : 'accent'}
            />

            {/* Bottom note with explicit non-atomic snapshot trade-off */}
            <rect
              x={68}
              y={544}
              width={864}
              height={112}
              rx={8}
              fill={step === 3 ? T.redTint : T.paper3}
              stroke={step === 3 ? T.red : T.ruleSolid}
              strokeWidth={step === 3 ? 2 : 1.2}
            />
            <text
              x={94}
              y={578}
              fill={step === 3 ? T.red : T.accent}
              fontSize={13.5}
              fontWeight={700}
              fontFamily={FONT.mono}
              letterSpacing="0.08em"
            >
              {step === 0 && 'TUẦN TỰ HÓA BẰNG SYSINFO_LOCK'}
              {step === 1 && 'KHÔNG LỒNG FTABLE.LOCK VỚI WAIT_LOCK'}
              {step === 2 && 'ĐÚNG CHIỀU WAIT_LOCK -> P->LOCK'}
              {step === 3 && 'ĐÁNH ĐỔI: ẢNH CHỤP KHÔNG NGUYÊN TỬ (NON-ATOMIC SNAPSHOT)'}
            </text>
            <text x={94} y={612} fill={T.ink} fontSize={17} fontWeight={500} fontFamily={FONT.sans}>
              {step === 0 && 'Tiến trình thứ 2 gọi sysinfo() sẽ ngủ chờ trên sysinfo_lock, không ghi đè sysinfo_buf.'}
              {step === 1 && 'collect_files() nhả xong ftable.lock trước khi collect_procs() chạy -> không bao giờ lồng khóa file + proc.'}
              {step === 2 && 'collect_procs() lấy wait_lock trước p->lock khớp hoàn toàn với kwait() và kexit() -> không deadlock.'}
              {step === 3 && 'Giữa Pha 1 và Pha 2 có khe hở: nếu hart khác gọi open/close đúng lúc đó, f->ref và ofiles[] có thể lệch tạm.'}
            </text>
            <text x={94} y={640} fill={T.muted} fontSize={14.5} fontFamily={FONT.mono}>
              {step === 3
                ? 'Nhóm chấp nhận đánh đổi này để tuyệt đối không giữ lồng nhiều spinlock gây deadlock.'
                : 'Khi tới Pha 3 copyout(), mọi spinlock đã được nhả hoàn toàn.'}
            </text>
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 15 [CACH MINH GIAI]: Address matching & ofiles[] = index j   */
/* ------------------------------------------------------------------ */
const L1_MATCH_STEPS = [
  '1. Pha 1: gắn fi->id = (uint64)f',
  '2. Pha 2: quét p->ofile[i] khớp id',
  '3. ofiles[k] lưu chỉ số j (KHÔNG phải fd)',
  '4. Khử trùng PID O(1) khi dup()',
]

function Lab1SolMatchSlide({ step }: { step: number }) {
  const pConsole: Pt[] = [
    { x: 400, y: 126 },
    { x: 580, y: 126 },
  ]
  const pFd3: Pt[] = [
    { x: 400, y: 274 },
    { x: 580, y: 274 },
  ]
  const pFd4: Pt[] = [
    { x: 400, y: 422 },
    { x: 492, y: 422 },
    { x: 492, y: 316 },
    { x: 580, y: 316 },
  ]

  return (
    <SlideFrame
      section="lab1"
      phase="solution"
      title="Cách nhóm giải (3): khớp địa chỉ (uint64)f, chỉ số j trong files[] và khử trùng PID"
      subtitle="lab1/kernel/file.c :: collect_files() · lab1/kernel/proc.c :: collect_procs()"
      step={step}
      steps={4}
      stepLabels={L1_MATCH_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          {step === 0 ? (
            <CodePanel
              file="lab1/kernel/file.c"
              fn="collect_files"
              highlight={['fi->id = (uint64)f;', 'fi->ref = f->ref;', 'fi->n_procs = 0;']}
              annotations={{
                'fi->id = (uint64)f;': 'địa chỉ thật làm khóa khớp',
                'fi->n_procs = 0;': 'sẽ điền ở pha 2',
              }}
            />
          ) : (
            <CodePanel
              file="lab1/kernel/proc.c"
              start="for (int i = 0; i < NOFILE; i++) {"
              end="release(&p->lock);"
              highlight={
                [
                  [],
                  [
                    'for (int i = 0; i < NOFILE; i++) {',
                    'if (p->ofile[i] == 0)',
                    'if (fi->id != (uint64)p->ofile[i])',
                  ],
                  ['pi->ofiles[pi->n_files++] = j;'],
                  [
                    'if (fi->n_procs == 0 || fi->pids[fi->n_procs - 1] != p->pid)',
                    'fi->pids[fi->n_procs++] = p->pid;',
                  ],
                ][step]
              }
              annotations={{
                'fi->id != (uint64)p->ofile[i]': 'khớp con trỏ bảng file',
                'pi->ofiles[pi->n_files++] = j;': 'lưu chỉ số j trong s->files[]',
                'fi->pids[fi->n_procs - 1] != p->pid': 'chống trùng PID O(1)',
              }}
            />
          )}
        </div>

        <div className="col-span-7 min-h-0">
          <svg viewBox="0 0 1000 680" className="h-full w-full">
            <DiagramDefs prefix="l1mt" />

            <text x={44} y={44} fill={T.soft} fontSize={13} fontWeight={700} fontFamily={FONT.mono} letterSpacing="0.08em">
              {'PID 5 · P->OFILE[] (CHỈ SỐ FD)'}
            </text>
            <text x={580} y={44} fill={T.soft} fontSize={13} fontWeight={700} fontFamily={FONT.mono} letterSpacing="0.08em">
              {'S->FILES[] (CHỈ SỐ J)'}
            </text>

            {/* Console mapping (emphasized at step 2!) */}
            <Elbow points={pConsole} tone="link" prefix="l1mt" visible={step >= 2} flow={step === 2} />
            <ArrowLabel x={490} y={102} text="FD 0,1,2 -> J = 0" tone="link" visible={step >= 2} />
            {step === 2 && <Packet points={pConsole} tone="link" label="files=0 0 0" />}

            {/* README mapping */}
            <Elbow points={pFd3} tone="accent" prefix="l1mt" visible={step >= 1} flow={step === 1} />
            <ArrowLabel x={490} y={248} text="0X80021F10 -> J = 1" tone="accent" visible={step >= 1} />
            {step === 1 && <Packet points={pFd3} tone="accent" label="khớp j=1" />}

            <Elbow points={pFd4} tone="sage" dashed prefix="l1mt" visible={step >= 3} flow={step === 3} />
            <ArrowLabel x={492} y={390} text="TRÙNG PID 5 -> BỎ QUA" tone="sage" visible={step >= 3} />
            {step === 3 && <Packet points={pFd4} tone="sage" label="chỉ +ofiles" />}

            {/* Left: p->ofile slots */}
            <Node
              x={44}
              y={70}
              w={356}
              h={112}
              tag="OFILE[0], OFILE[1], OFILE[2]"
              title="0x80021e80 (console)"
              sub="3 số fd khác nhau cùng trỏ 1 struct file"
              kind={step === 2 ? 'link' : 'store'}
              active={step === 2}
              dim={step === 1 || step === 3}
            />
            <Node
              x={44}
              y={216}
              w={356}
              h={116}
              tag="OFILE[3]"
              title="0x80021f10 (README)"
              sub="open() ban đầu"
              kind={step === 1 ? 'focal' : 'store'}
              active={step === 1}
            />
            <Node
              x={44}
              y={364}
              w={356}
              h={116}
              tag="OFILE[4]"
              title="0x80021f10 (sau dup(3))"
              sub="cùng địa chỉ struct file với ofile[3]"
              kind={step === 3 ? 'sage' : 'store'}
              active={step === 3}
              dim={step < 1}
            />

            {/* Right: s->files[] entries */}
            <Node
              x={580}
              y={70}
              w={376}
              h={112}
              tag="S->FILES[0] (J = 0) · FD_DEVICE"
              title="id = 0x80021e80"
              sub="ref = 9 · console"
              kind={step === 2 ? 'link' : 'store'}
              active={step === 2}
              dim={step === 1 || step === 3}
            />
            <Node
              x={580}
              y={216}
              w={376}
              h={264}
              tag="S->FILES[1] (J = 1) · FD_INODE"
              title="id = 0x80021f10"
              sub={
                step < 1
                  ? 'ref = 2 · n_procs = 0 · pids = []'
                  : 'ref = 2 · n_procs = 1 · pids = [5]'
              }
              kind={step === 0 || step === 1 || step === 3 ? 'focal' : 'store'}
              active={step === 0 || step === 1 || step === 3}
            />

            {/* Bottom callout highlighting files=0 0 0 meaning */}
            <rect
              x={44}
              y={522}
              width={912}
              height={128}
              rx={8}
              fill={step === 2 ? T.linkTint : step === 3 ? T.sageTint : T.paper3}
              stroke={step === 2 ? T.link : step === 3 ? T.sage : T.ruleSolid}
              strokeWidth={step >= 2 ? 2 : 1.2}
            />
            <text
              x={72}
              y={558}
              fill={step === 2 ? T.link : step === 3 ? T.sage : T.accent}
              fontSize={14}
              fontWeight={700}
              fontFamily={FONT.mono}
            >
              {step === 0 && 'PHA 1: ĐỊA CHỈ (UINT64)F LÀ KHÓA DUY NHẤT'}
              {step === 1 && 'PHA 2: KHỚP CON TRỎ P->OFILE[I] VỚI S->FILES[J].ID'}
              {step === 2 && 'LƯU Ý QUAN TRỌNG: PI->OFILES[K] LƯU CHỈ SỐ J, KHÔNG PHẢI SỐ FD'}
              {step === 3 && 'KHỬ TRÙNG PID O(1): PI->OFILES = [0,0,0,1,1] · FI->PIDS = [5]'}
            </text>
            <text x={72} y={596} fill={T.ink} fontSize={17.5} fontWeight={500} fontFamily={FONT.sans}>
              {step === 0 && 'Mỗi struct file trong ftable có địa chỉ cố định; collect_files() ghi sẵn fi->id = (uint64)f.'}
              {step === 1 && 'Với mỗi tiến trình khác UNUSED, nhân quét p->ofile[0..15] tìm vị trí j khớp fi->id.'}
              {step === 2 && 'Đầu ra files=0 0 0 nghĩa là fd 0, 1, 2 đều trỏ về s->files[0] (console), không phải mở 3 lần fd 0.'}
              {step === 3 && 'Vì duyệt từng tiến trình tuần tự, chỉ cần kiểm tra fi->pids[n_procs - 1] != p->pid trong O(1).'}
            </text>
            <text x={72} y={628} fill={T.muted} fontSize={14.5} fontFamily={FONT.mono}>
              {step === 2
                ? 'Nhờ lưu chỉ số j, user chỉ cần truy cập s->files[p->ofiles[k]] để biết ngay thông tin file.'
                : 'Nếu tiến trình mở thêm README rồi dup(3): pi->ofiles thành [0, 0, 0, 1, 1], còn n_procs của files[1] vẫn = 1.'}
            </text>
          </svg>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 16 [KIEM CHUNG]: sysinfotest Lab 1 (9 groups, 37/37 PASS)    */
/* ------------------------------------------------------------------ */
const L1_VERIFY_STEPS = [
  '1. Ảnh chụp mở đầu: ref = 9 & files=0 0 0',
  '2. Test 1-3: open, dup & pipe (2 file)',
  '3. Test 4-7: fork, zombie & scheduling',
  '4. Test 8-9: địa chỉ sai (-1) & 37/37 PASS',
]

function Lab1VerifySlide({ step }: { step: number }) {
  const rawOut = useMemo(() => getOutput('sysinfotest_lab1.txt'), [])
  const { lines, groups, tail } = useMemo(() => {
    const all = rawOut.split('\n')
    const foundTail = all.find((l) => l.includes('37/37 PASS'))?.trim() ?? '37/37 PASS'
    const foundGroups = all.filter((l) => l.startsWith('Test ')).map((l) => l.trim())
    return { lines: all, groups: foundGroups, tail: foundTail }
  }, [rawOut])

  const termSlice = useMemo(() => {
    if (step === 0) return lines.slice(0, 17)
    if (step === 1) return lines.slice(7, 30)
    if (step === 2) return lines.slice(29, 49)
    return lines.slice(45)
  }, [lines, step])

  const cards = [
    [
      {
        tag: 'FILE 0 · CONSOLE',
        title: 'type=3 (FD_DEVICE) · mode=rw · ref=9',
        body: '3 tiến trình nền (init PID 1, sh PID 2, sysinfotest PID 5), mỗi tiến trình giữ 3 fd (0, 1, 2) cùng trỏ về console -> 3 x 3 = 9.',
        tone: 'accent' as const,
      },
      {
        tag: 'OFILES[]',
        title: 'files=0 0 0 trên cả 3 tiến trình',
        body: 'Cột files in mảng pi->ofiles[] lưu chỉ số j = 0 trong s->files[], chứng minh fd 0, 1, 2 cùng trỏ vào s->files[0].',
        tone: 'link' as const,
      },
      {
        tag: 'STATE & PPID',
        title: 'PID 1 ppid=0 · PID 5 state=4 (RUNNING)',
        body: 'init được tạo bởi userinit() nên ppid = 0; sysinfotest đang chạy trên CPU gọi sysinfo() nên state = 4 (RUNNING).',
        tone: 'sage' as const,
      },
    ],
    [
      {
        tag: 'TEST 1 · OPEN / CLOSE',
        title: 'open("README") 2 lần -> o_files +2',
        body: 'Mỗi lần open() cấp một struct file tách biệt (type = FD_INODE, mode = r-, ref = 1); đóng hết thì o_files quay về mốc ban đầu.',
        tone: 'link' as const,
      },
      {
        tag: 'TEST 2 · DUP',
        title: 'dup(fd): ref = 2, n_procs = 1',
        body: 'o_files không tăng, n_files của tiến trình tăng +1 nhưng mảng pids[] chỉ ghi PID hiện tại đúng 1 lần nhờ khử trùng O(1).',
        tone: 'accent' as const,
      },
      {
        tag: 'TEST 3 · PIPE -> 2 FILE',
        title: 'pipe(p) tạo 2 struct file loại FD_PIPE',
        body: 'Một phần tử readable=1 (đầu đọc p[0]) và một phần tử writable=1 (đầu ghi p[1]); đóng cả hai thì o_files trở về ban đầu.',
        tone: 'sage' as const,
      },
    ],
    [
      {
        tag: 'TEST 4 · FORK',
        title: 'n_procs +1 · ref = 2 · pids gồm cha & con',
        body: 'fork() không tạo struct file mới mà gọi filedup() lên các fd của cha; sau wait(0), con biến mất và ref giảm về 1.',
        tone: 'accent' as const,
      },
      {
        tag: 'TEST 5 · ZOMBIE',
        title: 'state = ZOMBIE (5) · n_files = 0',
        body: 'Trước khi sang ZOMBIE trong kexit(), tiến trình con đã đóng sạch p->ofile[], chỉ giữ slot chờ cha gọi wait(0) dọn.',
        tone: 'link' as const,
      },
      {
        tag: 'TEST 6 & 7 · SCHEDULING & 10 FILE',
        title: 'sched_events: 17 -> 22 sau 5 lần pause(1)',
        body: 'Mỗi lần ngủ dậy scheduler() cộng +1 vào p->nsched; Test 7 mở đồng thời 10 file (o_files +10) rồi đóng sạch không rò slot.',
        tone: 'sage' as const,
      },
    ],
    [
      {
        tag: 'TEST 8 · ĐỊA CHỈ SAI -> -1',
        title: 'Chặn sát MAXVA, địa chỉ 0 và vượt sz',
        body: 'copyout() kiểm tra giới hạn MAXVA, gọi vmfault() kiểm tra va < psz và chặn trang chỉ đọc thiếu PTE_W (địa chỉ 0) -> trả -1 an toàn.',
        tone: 'red' as const,
      },
      {
        tag: 'TEST 9 · NHẤT QUÁN REF',
        title: 'ref == tổng số fd trỏ tới file trên toàn bảng',
        body: 'Đếm ngược mọi phần tử pi->ofiles[k] == i trên toàn bộ n_procs tiến trình đều khớp chính xác với s->files[i].ref.',
        tone: 'sage' as const,
      },
    ],
  ][step]

  return (
    <SlideFrame
      section="lab1"
      phase="verify"
      title="Kiểm chứng sysinfotest bản Lab 1: 9 nhóm kiểm thử (37/37 PASS)"
      subtitle="lab1/user/sysinfotest.c · Kết quả chạy thật trên QEMU xv6-riscv"
      step={step}
      steps={4}
      stepLabels={L1_VERIFY_STEPS}
    >
      <div className="grid h-full grid-cols-12 gap-8">
        <div className="col-span-5 min-h-0">
          <Terminal
            title="xv6-riscv (Lab 1) :: sysinfotest"
            command="sysinfotest"
            typingKey="lab1-sysinfotest"
            lines={termSlice}
            highlightLine={(line) => {
              if (line.includes('37/37 PASS')) return 'sage'
              if (line.includes('ref=9') || line.includes('files=0 0 0')) return 'accent'
              if (line.includes('pipe: tao 2 file') || line.includes('mot dau doc')) return 'accent'
              if (line.includes('sched_events:') || line.includes('Test 8:')) return 'link'
              if (line.includes('[PASS]')) return 'sage'
              if (line.startsWith('Test ')) return 'accent'
              return null
            }}
          />
        </div>

        <div className="col-span-7 flex min-h-0 flex-col justify-between rounded-[8px] border border-[var(--rule-solid)] bg-[var(--paper-3)] p-7">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[var(--rule)] pb-4">
            <div>
              <div className="mono text-xs font-bold uppercase tracking-widest text-[var(--soft)]">
                KẾT QUẢ CHẠY THẬT TỪ SYSINFOTEST_LAB1.TXT
              </div>
              <div className="mt-1 text-[23px] font-semibold text-[var(--ink)]">
                {step === 0 && 'Giải mã ảnh chụp khởi đầu của nhân Lab 1'}
                {step === 1 && 'Test 1 - 3: quản lý struct file, dup() và ống dẫn pipe()'}
                {step === 2 && 'Test 4 - 7: kế thừa fork(), ZOMBIE và đếm lập lịch'}
                {step === 3 && 'Test 8 - 9 & tổng kết 9 nhóm kiểm thử'}
              </div>
            </div>
            <div className="mono rounded-[6px] border border-[var(--sage)] bg-[var(--sage-tint)] px-4 py-2 text-lg font-bold text-[var(--sage)]">
              {tail}
            </div>
          </div>

          {/* Explanation cards */}
          <div className="my-4 space-y-3.5">
            {cards.map((c) => {
              const toneColor =
                c.tone === 'sage'
                  ? T.sage
                  : c.tone === 'link'
                    ? T.link
                    : c.tone === 'red'
                      ? T.red
                      : T.accent
              return (
                <motion.div
                  key={c.tag}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                  className="rounded-[8px] border border-[var(--rule)] bg-[var(--paper-2)] px-5 py-3.5"
                  style={{ borderLeftWidth: 4, borderLeftColor: toneColor }}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="mono text-xs font-bold uppercase tracking-wider" style={{ color: toneColor }}>
                      {c.tag}
                    </span>
                    <span className="mono text-[15px] font-semibold text-[var(--ink)]">{c.title}</span>
                  </div>
                  <p className="mt-1.5 text-[16.5px] leading-snug text-[var(--muted)]">{c.body}</p>
                </motion.div>
              )
            })}

            {step === 3 && (
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                {groups.map((g) => (
                  <div
                    key={g}
                    className="flex items-center justify-between rounded-[6px] border border-[var(--sage)]/35 bg-[var(--paper-2)] px-3 py-2"
                  >
                    <span className="mono truncate text-[12.5px] text-[var(--ink)]">{g}</span>
                    <span className="mono ml-2 shrink-0 rounded-[3px] bg-[var(--sage-tint)] px-1.5 py-0.5 text-[10.5px] font-bold text-[var(--sage)]">
                      PASS
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="mono flex items-center justify-between border-t border-[var(--rule)] pt-3.5 text-[13.5px] text-[var(--muted)]">
            <span>console ref=9 · files=0 0 0 · sched_events: 17 -&gt; 22</span>
            <span className="font-semibold text-[var(--sage)]">9/9 nhóm đạt · {tail}</span>
          </div>
        </div>
      </div>
    </SlideFrame>
  )
}

/* ------------------------------------------------------------------ */
/* Slide 17 [VAN DAP]: Lab 1 2-tier QA (3 basic + 5 oral = 8 steps)   */
/* ------------------------------------------------------------------ */
const LAB1_QA_LABELS = [
  'B1. open + dup + fork',
  'B2. ref = 9 & files=0 0 0',
  'B3. Kích thước 34.952 B',
  'Q1. Cấm copyout dưới spinlock',
  'Q2. Bàn giao p->lock',
  'Q3. Chống lost wakeup',
  'Q4. Non-atomic snapshot',
  'Q5. Thứ tự wait_lock -> p->lock',
]

const LAB1_QA: SlideQA[] = [
  {
    tier: 'basic',
    q: 'Nếu một tiến trình mở 1 tệp, gọi dup(), rồi gọi fork(), hãy tính f->ref, n_procs và giá trị trong pi->ofiles[].',
    a: 'open() tạo 1 struct file mới (ref = 1, giả sử ở chỉ số j = 1 trong s->files[]). dup() thêm 1 fd ở cha (ref = 2, n_procs = 1). fork() gọi filedup() lên cả 2 fd sang con nên f->ref = 4, fi->n_procs = 2 (cha và con). Mảng pi->ofiles[] của cả cha lẫn con đều ghi thêm cặp giá trị 1, 1 (chỉ số j = 1 trong s->files[], sau 0, 0, 0 của console).',
  },
  {
    tier: 'basic',
    q: 'Giải thích vì sao file 0 lúc khởi động có ref = 9 và mọi tiến trình đều in files=0 0 0.',
    a: 'Khi khởi động, init (PID 1) gọi open("console", O_RDWR) mở fd 0 rồi gọi dup(0) hai lần tạo fd 1 và fd 2, cùng trỏ về s->files[0]. Sau đó init fork ra sh (PID 2), và sh fork ra sysinfotest (PID 5), mỗi tiến trình thừa kế đủ 3 fd nên ref = 3 tiến trình x 3 fd = 9. Cột files=0 0 0 là mảng pi->ofiles[] lưu chỉ số j = 0 trong s->files[], không phải số hiệu fd.',
  },
  {
    tier: 'basic',
    q: 'Tính kích thước struct sysinfo bản Lab 1 và so sánh với kernel stack 4 KB.',
    a: 'Bản Lab 1 gồm 2 trường int o_files và n_procs (8 B, vừa căn lề 8 B), mảng files[100] (100 x 288 B = 28.800 B) và mảng processes[64] (64 x 96 B = 6.144 B). Tổng cộng là 8 + 28.800 + 6.144 = 34.952 byte, gấp 8,5 lần một trang kernel stack 4.096 byte có guard page bên dưới nên không thể đặt biến cục bộ trên stack.',
  },
  {
    tier: 'oral',
    q: 'Vì sao cấm gọi copyout() khi đang giữ spinlock?',
    a: 'Có 2 lý do trong lab1/kernel/vm.c: (1) nếu địa chỉ user thuộc trang cấp phát lười chưa ánh xạ, copyout() gọi vmfault() và gọi tiếp kalloc(), phát sinh khóa cấp phát trang và nguy cơ lồng khóa gây deadlock; (2) spinlock gọi push_off() tắt ngắt trên lõi CPU, nên chép 34.952 byte (~9 trang) dưới spinlock sẽ bịt ngắt đồng hồ quá lâu và bắt các lõi khác xoay chờ.',
  },
  {
    tier: 'oral',
    q: 'Vì sao scheduler() giữ p->lock nhảy vào swtch() mà không bị kẹt khóa?',
    a: 'xv6 bàn giao khóa qua ranh giới swtch(): khi tiến trình A nhường CPU, yield() hoặc sleep() giữ p_A->lock vào sched() -> swtch(), rồi scheduler() nhận lại CPU và gọi release(&p_A->lock). Ngược lại, scheduler() giữ p_B->lock nhảy sang B, rồi chính B tự gọi release(&p_B->lock) ngay sau sched() (hoặc ngay đầu forkret() ở lần chạy đầu tiên).',
  },
  {
    tier: 'oral',
    q: 'Cặp sleep_prepare() và sleep() chống lỗi mất tín hiệu đánh thức (lost wakeup) như thế nào?',
    a: 'sleep_prepare(chan) ghi p->chan = chan (dưới p->lock) TRƯỚC khi nhả khóa điều kiện (như tickslock hay wait_lock). Nếu wakeup(chan) chạy chen vào trước khi tiến trình kịp vào sleep(), wakeup() tìm thấy p->chan == chan và xóa p->chan = 0. Khi vào sleep(), nhân kiểm tra if (p->chan != 0) mới đặt SLEEPING và gọi sched(); thấy p->chan == 0 thì bỏ ngủ ngay.',
  },
  {
    tier: 'oral',
    q: 'Việc tách pha collect_files() và collect_procs() tạo ra đánh đổi gì về non-atomic snapshot?',
    a: 'Giữa Pha 1 (đã nhả ftable.lock) và Pha 2 (bắt đầu lấy wait_lock -> p->lock) có một khe hở không giữ spinlock nào. Nếu một lõi CPU khác gọi open() hoặc close() đúng khe hở này, f->ref và mảng ofiles[] có thể lệch tạm thời. Nhóm chấp nhận ảnh chụp không nguyên tử để tuyệt đối không bao giờ lồng ftable.lock với wait_lock/p->lock gây deadlock.',
  },
  {
    tier: 'oral',
    q: 'Vì sao collect_procs() bắt buộc lấy wait_lock trước p->lock?',
    a: 'Trường p->parent được bảo vệ bởi wait_lock, còn p->state và p->nsched được bảo vệ bởi p->lock. Cả kwait() lẫn kexit() trong lab1/kernel/proc.c đều lấy wait_lock trước rồi mới lấy p->lock. Nếu collect_procs() đảo ngược thứ tự (lấy p->lock trước), hai lõi CPU chạy song song sysinfo() và kwait()/kexit() sẽ chờ vòng tròn và deadlock treo máy.',
  },
]

/* ================================================================== */
/* EXPORT 17 SLIDES OF LAB 1                                          */
/* ================================================================== */
export const LAB1_SLIDES: SlideDef[] = [
  {
    id: 'lab1-file-problem',
    section: 'lab1',
    phase: 'problem',
    title: 'Bài toán: bảng riêng ofile[16], bảng chung ftable[100] và ống dẫn FD_PIPE',
    steps: 4,
    stepLabels: L1_FILE_PROB_STEPS,
    notes: [
      'Mỗi tiến trình có bảng riêng p->ofile[16] đánh số fd từ 0, còn nhân giữ bảng chung ftable.file[100] cho toàn hệ thống.',
      'Khi gọi open() hai lần trên cùng tệp README, nhân cấp hai struct file tách biệt với hai vị trí đọc offset độc lập nhau.',
      'Khi gọi dup(fd) trong cùng tiến trình hoặc fork() sang con, các fd trỏ chung về một struct file nên chia sẻ chung vị trí đọc offset.',
      'Riêng ống dẫn FD_PIPE: lời gọi pipe(p) cấp phát 2 phần tử struct file riêng biệt (1 đầu đọc readable=1 và 1 đầu ghi writable=1) nối chung vào một bộ đệm vòng struct pipe 512 byte.',
    ],
    Component: Lab1FileProblemSlide,
  },
  {
    id: 'lab1-xv6-file-layers',
    section: 'lab1',
    phase: 'xv6',
    title: 'Ba tầng dữ liệu tập tin và nguồn gốc file 0: ref=9 lúc khởi động',
    steps: 4,
    stepLabels: L1_LAYERS_STEPS,
    notes: [
      'Tầng 1 là mảng p->ofile[0..15] nằm trong struct proc, ánh xạ số fd cục bộ sang con trỏ struct file.',
      'Tầng 2 là bảng toàn cục ftable.file[100] lưu loại tệp (FD_PIPE, FD_INODE, FD_DEVICE), quyền đọc/ghi, vị trí off và bộ đếm tham chiếu ref.',
      'Tầng 3 trỏ tới đối tượng thực: struct inode trên đĩa/cache, bộ đệm vòng struct pipe hoặc trình điều khiển thiết bị devsw[CONSOLE].',
      'Lúc khởi động, init (PID 1) mở console làm fd 0 rồi dup(0) hai lần tạo fd 1 và fd 2; sau khi fork sang sh (PID 2) và sysinfotest (PID 5), 3 tiến trình x 3 fd tạo ra file 0: type=3 mode=rw ref=9 pids=1 2 5.',
    ],
    qa: [LAB1_QA[1]],
    Component: Lab1Xv6FileLayersSlide,
  },
  {
    id: 'lab1-xv6-open',
    section: 'lab1',
    phase: 'xv6',
    title: 'Đường đi của sys_open(): log giao dịch, khóa inode và cấp phát fd',
    steps: 4,
    stepLabels: L1_OPEN_STEPS,
    notes: [
      'sys_open() mở cặp begin_op() / end_op() làm lớp nhật ký giao dịch chống hỏng hệ thống tệp khi mất điện, rồi dùng namei() hoặc create() để tìm struct inode (siêu dữ liệu tệp trên đĩa).',
      'Tiếp theo gọi ilock(ip) để lấy khóa ngủ sleeplock bảo vệ nội dung inode khi đọc đĩa; khóa ngủ này tách biệt với ip->ref dùng để đếm tham chiếu trong RAM.',
      'Sau khi kiểm tra hợp lệ, nhân gọi filealloc() chiếm một slot trống trong ftable (ref = 1) và fdalloc() gắn con trỏ đó vào ô trống nhỏ nhất của p->ofile[].',
      'Cuối cùng điền type, off = 0, ip, quyền đọc/ghi, nhả khóa ngủ bằng iunlock(ip) (vẫn giữ ip->ref), đóng log end_op() và trả về số fd.',
    ],
    Component: Lab1Xv6OpenSlide,
  },
  {
    id: 'lab1-xv6-dup-fork',
    section: 'lab1',
    phase: 'xv6',
    title: 'Đối chiếu 2x open(), dup() và kfork(): vì sao f->ref >= n_procs',
    steps: 4,
    stepLabels: L1_DUP_FORK_STEPS,
    notes: [
      'Gọi open() hai lần sẽ gọi filealloc() hai lần, tạo 2 struct file tách biệt trong ftable; mỗi file có ref = 1, n_procs = 1 và offset riêng.',
      'Gọi sys_dup(fd) chỉ cấp thêm một ô fd mới trong cùng tiến trình trỏ về cùng con trỏ f rồi gọi filedup(f): lúc này ref = 2 nhưng n_procs vẫn bằng 1.',
      'Gọi kfork() duyệt toàn bộ p->ofile[] và gọi filedup() chép con trỏ sang np->ofile[]: cha và con cùng giữ một struct file nên ref = 2 và n_procs = 2.',
      'Vì f->ref đếm tổng số fd trỏ tới còn n_procs chỉ đếm số tiến trình phân biệt, bất biến f->ref >= n_procs luôn đúng và f->ref lớn hơn n_procs mỗi khi có tiến trình giữ nhiều fd trỏ cùng file.',
    ],
    qa: [LAB1_QA[0]],
    Component: Lab1Xv6DupForkSlide,
  },
  {
    id: 'lab1-proc-problem',
    section: 'lab1',
    phase: 'problem',
    title: 'Bài toán: theo dõi tiến trình và lập lịch trên hệ đa lõi (CPUS = 3 hart)',
    steps: 4,
    stepLabels: L1_PROC_PROB_STEPS,
    notes: [
      'Trong lab1/kernel/main.c, lõi khởi động hart 0 chạy toàn bộ bước khởi tạo nhân gồm procinit(), sysinfoinit(), userinit(), rồi ghi cờ atomic started = 1.',
      'Hai lõi phụ hart 1 và hart 2 đợi trên vòng lặp atomic load started == 0, sau đó bật phân trang kvminithart() và cài vector ngắt trapinithart().',
      'Cuối hàm main(), cả 3 lõi CPU (hart 0, 1, 2) cùng nhảy vào vòng lặp vô tận scheduler() và đồng thời quét chung mảng proc[64] có p->lock bảo vệ từng ô.',
      'Lab 1 yêu cầu đếm chính xác sched_events cho từng tiến trình ngay cả khi tiến trình nhảy qua lại giữa 3 hart khác nhau.',
    ],
    Component: Lab1ProcProblemSlide,
  },
  {
    id: 'lab1-xv6-states',
    section: 'lab1',
    phase: 'xv6',
    title: 'Vòng đời 6 trạng thái tiến trình và cặp sleep_prepare() / sleep()',
    steps: 5,
    stepLabels: L1_STATES_STEPS,
    notes: [
      'Mỗi tiến trình là một ô trong proc[64]. allocproc() chuyển slot UNUSED sang USED để cấp PID và kstack, sau đó kfork() chuẩn bị xong thì đặt RUNNABLE.',
      'Bộ lập lịch scheduler() chọn tiến trình RUNNABLE đưa sang RUNNING; khi hết lát thời gian, yield() trả tiến trình về RUNNABLE.',
      'Khi chờ sự kiện, tiến trình dùng một địa chỉ quy ước làm nhãn đợi p->chan và gọi sleep_prepare(chan) để ghi p->chan trước khi nhả khóa điều kiện (như tickslock hay wait_lock).',
      'Nếu wakeup(chan) chạy chen ngang trước lúc ngủ, nó xóa p->chan = 0; vì sleep() kiểm tra if (p->chan != 0) rồi mới chuyển sang SLEEPING, cơ chế này triệt tiêu hoàn toàn lỗi mất tín hiệu đánh thức (lost wakeup).',
      'Khi kết thúc, kexit() đóng toàn bộ tập tin mở và chuyển sang ZOMBIE; cha gọi kwait() đọc mã thoát xstate và gọi freeproc() đưa slot về UNUSED.',
    ],
    qa: [LAB1_QA[5]],
    Component: Lab1Xv6StatesSlide,
  },
  {
    id: 'lab1-xv6-fork',
    section: 'lab1',
    phase: 'xv6',
    title: 'Luồng chạy của kfork(): allocproc(), uvmcopy() và điểm nhảy forkret',
    steps: 4,
    stepLabels: L1_FORK_STEPS,
    notes: [
      'kfork() trước hết gọi allocproc() tìm ô UNUSED, cấp trapframe, tạo bảng trang rỗng và gán sẵn np->context.ra = (uint64)forkret để lần swtch() đầu tiên nhảy thẳng vào forkret() dù con chưa từng gọi swtch().',
      'Tiếp theo gọi uvmcopy(p->pagetable, np->pagetable, p->sz) để cấp trang vật lý mới và sao chép toàn bộ không gian nhớ user của cha sang con.',
      'Nhân chép nguyên *(np->trapframe) = *(p->trapframe) rồi sửa riêng np->trapframe->a0 = 0 giúp con nhận giá trị trả về 0 trong khi cha trả về np->pid, đồng thời gọi filedup() lên từng p->ofile[i].',
      'Cuối cùng phải nhả np->lock trước, lấy wait_lock gán np->parent = p, rồi mới lấy lại np->lock đặt np->state = RUNNABLE để tuân thủ đúng thứ tự khóa.',
    ],
    Component: Lab1Xv6ForkSlide,
  },
  {
    id: 'lab1-xv6-sched-loop',
    section: 'lab1',
    phase: 'xv6',
    title: 'Bộ ba yield() -> sched() -> scheduler() và bàn giao p->lock qua swtch()',
    steps: 4,
    stepLabels: L1_SCHED_LOOP_STEPS,
    notes: [
      'Nửa đầu (User -> Kernel): ngắt đồng hồ cất 31 thanh ghi của User A vào trapframe A; vào yield(), nhân lấy p_A->lock và đổi p_A->state = RUNNABLE.',
      'Vào sched(), nhân kiểm tra đủ 4 bất biến (đang giữ p->lock, noff == 1, state != RUNNING, ngắt đang tắt), giữ nguyên p_A->lock rồi gọi swtch(&p_A->context, &c->context) cất 14 thanh ghi kernel.',
      'scheduler() nhận lại CPU trên c->context, gọi release(&p_A->lock), quét tìm p_B đang RUNNABLE, lấy p_B->lock và gọi swtch(&c->context, &p_B->context) mà chưa nhả p_B->lock.',
      'Bàn giao khóa bên kia swtch(): tiến trình B tỉnh dậy ngay sau sched() trong yield() (hoặc ngay đầu forkret() nếu mới tạo) và tự gọi release(&p_B->lock), rồi userret khôi phục 31 thanh ghi từ trapframe B về User B.',
    ],
    qa: [LAB1_QA[4]],
    Component: Lab1Xv6SchedLoopSlide,
  },
  {
    id: 'lab1-xv6-swtch',
    section: 'lab1',
    phase: 'xv6',
    title: 'Chuyển ngữ cảnh kernel bằng 14 cặp lệnh trong swtch.S',
    steps: 4,
    stepLabels: L1_SWTCH_STEPS,
    notes: [
      'Hàm hợp ngữ swtch(old, new) trong lab1/kernel/swtch.S nhận hai con trỏ struct context qua thanh ghi a0 (ngữ cảnh đang chạy) và a1 (ngữ cảnh đích).',
      '14 lệnh sd lần lượt cất thanh ghi ra, sp và 12 thanh ghi callee-saved s0..s11 (tổng 112 byte) từ CPU vào bộ nhớ old.',
      '14 lệnh ld kế tiếp nạp ra, sp và s0..s11 từ new vào CPU; ngay lúc nạp sp, CPU đã chuyển sang sử dụng kernel stack của tiến trình mới.',
      'Cuối cùng lệnh ret nhảy tới địa chỉ trong ra mới (forkret với tiến trình mới, hoặc điểm ngay sau swtch trong sched), hoàn tất chuyển ngữ cảnh.',
    ],
    Component: Lab1Xv6SwtchSlide,
  },
  {
    id: 'lab1-sol-nsched',
    section: 'lab1',
    phase: 'solution',
    title: 'Bộ lập lịch Round-Robin và cách nhóm đếm p->nsched++',
    steps: 3,
    stepLabels: L1_NSCHED_STEPS,
    notes: [
      'Trong lab1/kernel/proc.c, hàm scheduler() quét vòng từ proc[0] đến proc[NPROC - 1] và lấy p->lock trước khi kiểm tra p->state == RUNNABLE để tránh hai hart chọn trùng.',
      'Ngay khi chọn được tiến trình, nhóm đặt p->state = RUNNING và tăng p->nsched++ ngay trong vùng được p->lock bảo vệ.',
      'Sau đó gán c->proc = p và gọi swtch() vào tiến trình; khi tiến trình kết thúc, freeproc() trả slot về UNUSED và allocproc() đặt lại p->nsched = 0 trước khi tái sử dụng.',
    ],
    Component: Lab1SolNschedSlide,
  },
  {
    id: 'lab1-sysinfo-problem',
    section: 'lab1',
    phase: 'problem',
    title: 'Bài toán thiết kế sysinfo() bản Lab 1: tràn stack 4 KB và kẹt đa khóa',
    steps: 3,
    stepLabels: L1_SYSINFO_PROB_STEPS,
    notes: [
      'Syscall sysinfo(addr) bản Lab 1 cần gom đồng thời hai bảng toàn cục: danh sách tối đa 100 tập tin đang mở (o_files) và tối đa 64 tiến trình (n_procs).',
      'Rào cản thứ nhất là kích thước: struct sysinfo chiếm 8 + 100 x 288 + 64 x 96 = 34.952 byte, gấp 8,5 lần kernel stack 4.096 byte nên biến cục bộ sẽ đè guard page và panic ngay.',
      'Rào cản thứ hai là đồng bộ đa khóa trên hệ 3 hart: phải tránh race condition khi đọc ftable và proc[], tránh deadlock đảo chiều khóa và tránh giữ spinlock khi copyout().',
    ],
    Component: Lab1SysinfoProblemSlide,
  },
  {
    id: 'lab1-xv6-locks',
    section: 'lab1',
    phase: 'xv6',
    title: 'Spinlock vs sleeplock và 2 lý do cấm gọi copyout() dưới spinlock',
    steps: 4,
    stepLabels: L1_LOCKS_STEPS,
    notes: [
      'Spinlock gọi push_off() tắt ngắt và xoay chờ CPU cho đoạn mã rất ngắn; sleeplock cho tiến trình ngủ nhường CPU và giữ nguyên trạng thái bật ngắt.',
      'Lý do 1 cấm gọi copyout() dưới spinlock: trong lab1/kernel/vm.c, khi gặp trang cấp phát lười chưa ánh xạ (pa0 == 0), copyout() gọi vmfault() và gọi tiếp kalloc(), dễ đụng khóa khác gây deadlock.',
      'Lý do 2: giữ spinlock trong lúc chép gần 35 KB (~9 trang) qua memmove() sẽ bịt ngắt đồng hồ quá lâu trên lõi CPU và làm các lõi khác xoay chờ lãng phí.',
      'Khi cần dùng nhiều spinlock đồng thời như trong collect_procs(), mọi hàm phải tuân thủ cùng một chiều wait_lock -> p->lock để triệt tiêu vòng chờ deadlock.',
    ],
    qa: [LAB1_QA[3], LAB1_QA[7]],
    Component: Lab1Xv6LocksSlide,
  },
  {
    id: 'lab1-sol-buffer',
    section: 'lab1',
    phase: 'solution',
    title: 'Cách nhóm giải (1): vùng đệm tĩnh static sysinfo_buf (34.952 B) & sysinfoinit()',
    steps: 4,
    stepLabels: L1_BUF_STEPS,
    notes: [
      'Trong lab1/kernel/sysinfo.h, struct sysinfo gồm phần đầu 8 byte (int o_files, int n_procs) vừa căn lề 8 byte ngay trước struct fileinfo.',
      'Mảng files[100] tốn 100 x 288 = 28.800 byte và processes[64] tốn 64 x 96 = 6.144 byte, tổng cộng 34.952 byte, gấp 8,5 lần kernel stack 4.096 byte.',
      'Nhóm đặt static struct sysinfo sysinfo_buf trong vùng .bss nhân để không chạm stack, và bảo vệ bằng static struct sleeplock sysinfo_lock.',
      'Hàm sysinfoinit() gọi initsleeplock(&sysinfo_lock, "sysinfo") được chèn ngay trong lab1/kernel/main.c trên hart 0 lúc khởi động nhân.',
    ],
    qa: [LAB1_QA[2]],
    Component: Lab1SolBufferSlide,
  },
  {
    id: 'lab1-sol-lock-order',
    section: 'lab1',
    phase: 'solution',
    title: 'Cách nhóm giải (2): 3 pha khóa tách rời và đánh đổi non-atomic snapshot',
    steps: 4,
    stepLabels: L1_LOCK_ORDER_STEPS,
    notes: [
      'Vào sys_sysinfo() trong lab1/kernel/sysproc.c, nhân gọi acquiresleep(&sysinfo_lock) để tuần tự hóa vùng đệm và đặt lại o_files = 0, n_procs = 0.',
      'Pha 1 gọi collect_files(): lấy ftable.lock, thu các file đang mở rồi nhả hoàn toàn ftable.lock trước khi chuyển pha.',
      'Pha 2 gọi collect_procs(): lấy wait_lock rồi lần lượt lấy và nhả p->lock từng tiến trình, khớp đúng chiều khóa của kwait() và kexit().',
      'Pha 3 gọi copyout() khi mọi spinlock đã nhả rồi releasesleep(&sysinfo_lock). Điểm cần lưu ý là khe hở giữa Pha 1 và Pha 2 tạo ra ảnh chụp không nguyên tử (non-atomic snapshot): nếu lõi khác gọi open/close đúng lúc đó, f->ref và ofiles[] có thể lệch tạm, nhưng đổi lại tuyệt đối không có deadlock.',
    ],
    qa: [LAB1_QA[6]],
    Component: Lab1SolLockOrderSlide,
  },
  {
    id: 'lab1-sol-match',
    section: 'lab1',
    phase: 'solution',
    title: 'Cách nhóm giải (3): khớp địa chỉ (uint64)f, chỉ số j trong files[] và khử trùng PID',
    steps: 4,
    stepLabels: L1_MATCH_STEPS,
    notes: [
      'Ở Pha 1 trong collect_files(), mỗi phần tử fileinfo được gắn khóa định danh fi->id = (uint64)f chính là địa chỉ bộ nhớ duy nhất của struct file trong ftable.',
      'Ở Pha 2 trong collect_procs(), với từng tiến trình khác UNUSED, nhân duyệt p->ofile[0..15] tìm vị trí j trong s->files[] thỏa mãn fi->id == (uint64)p->ofile[i].',
      'Điểm dễ nhầm cần nhấn mạnh: pi->ofiles[k] lưu chỉ số j trong mảng s->files[], KHÔNG phải số hiệu fd. Do đó đầu ra files=0 0 0 nghĩa là fd 0, 1, 2 cùng trỏ về s->files[0] (console), chứ không phải mở 3 lần fd 0.',
      'Khi tiến trình gọi dup(), nhiều fd cùng khớp một fi; vì vòng ngoài duyệt từng tiến trình tuần tự một lần, chỉ cần kiểm tra fi->pids[fi->n_procs - 1] != p->pid để khử trùng PID trong O(1).',
    ],
    Component: Lab1SolMatchSlide,
  },
  {
    id: 'lab1-verify',
    section: 'lab1',
    phase: 'verify',
    title: 'Kiểm chứng sysinfotest bản Lab 1: 9 nhóm kiểm thử (37/37 PASS)',
    steps: 4,
    stepLabels: L1_VERIFY_STEPS,
    notes: [
      'Kết quả thật từ sysinfotest_lab1.txt mở đầu bằng file 0 (console): type=3, mode=rw, ref=9, pids=1 2 5 và mỗi tiến trình đều có files=0 0 0.',
      'Test 1 đến Test 3 kiểm chứng open 2 lần tạo 2 struct file, dup tăng ref = 2 nhưng giữ n_procs = 1, và Test 3 chứng minh pipe(p) tạo 2 struct file FD_PIPE (một đầu đọc, một đầu ghi).',
      'Test 4 đến Test 7 kiểm chứng fork() chia sẻ file, ZOMBIE đóng sạch file (n_files = 0), sched_events tăng từ 17 lên 22 sau 5 lần pause(1), và mở/đóng 10 file không rò rỉ.',
      'Test 8 kiểm chứng 3 địa chỉ sai (sát MAXVA, địa chỉ 0 thiếu PTE_W, vượt sz) đều trả -1, và Test 9 xác nhận nhất quán ref trên toàn bảng, đạt trọn 37/37 PASS cho cả 9 nhóm.',
    ],
    Component: Lab1VerifySlide,
  },
  {
    id: 'lab1-qa',
    section: 'lab1',
    phase: 'qa',
    title: 'Câu hỏi củng cố & vấn đáp trọng tâm Lab 1',
    steps: LAB1_QA.length,
    stepLabels: LAB1_QA_LABELS,
    notes: LAB1_QA.map((q) => `${q.q} ${q.a}`),
    qa: LAB1_QA,
    Component: ({ step }) => (
      <QASlide
        section="lab1"
        title="Câu hỏi củng cố & vấn đáp trọng tâm Lab 1"
        subtitle="3 câu củng cố khái niệm gốc · 5 câu hỏi xoáy vấn đáp"
        items={LAB1_QA}
        step={step}
        stepLabels={LAB1_QA_LABELS}
      />
    ),
  },
]
