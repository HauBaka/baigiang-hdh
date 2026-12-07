// Lab 2: bộ nhớ ảo Sv39. Ba nhiệm vụ: đếm RAM trống, in bảng trang, pgaccess.
import { motion } from 'motion/react'
import { T } from '@/diagram/tokens'
import { LAB2_SLIDES } from '../lab2/Lab2Slides'
import { L2_OVERVIEW, L2_PPN, L2_REGIONS, L2_WALKCODE } from './lab2b'
import {
  alpha,
  Arrow,
  C,
  Cells,
  Chip,
  CodeBox,
  Col,
  KIND,
  Row,
  Seq,
  slide,
  Struct,
  Term,
  Terms,
  type SeqActor,
  type SeqMsg,
} from '@/viz/kit'

const KR = '#e88fb0'
const PT = KIND.pt.c

const pill = (label: string, tone: string, on?: boolean) => (
  <span
    key={label}
    className="mono rounded-full border px-3 py-1 text-[16px] font-semibold"
    style={{ color: tone, borderColor: alpha(tone, on ? 1 : 0.5), background: alpha(tone, on ? 0.25 : 0.08) }}
  >
    {label}
  </span>
)

/* ------------------------------------------------------------------ */
const TERMS = slide({
  id: 'lab2-terms',
  section: 'lab2',
  title: 'Lab 2: những thuật ngữ cần nhớ',
  zoom: 1.15,
  labels: ['1. Địa chỉ và bảng trang', '2. Cờ và phần cứng', '3. Bộ nhớ trống'],
  notes: ['Lab 2 có ba nhiệm vụ: Enhance Sysinfo (free_ram), Print a page table (vmprint), Detect accessed pages (pgaccess).'],
  body: (s) => (
    <div className="w-[1080px]">
      <Terms
        items={
          s === 0
            ? [
                { abbr: 'VA / PA', full: 'Virtual / Physical Address', vi: 'địa chỉ chương trình thấy / ô RAM thật', src: 'kernel/memlayout.h' },
                { abbr: 'Sv39', full: 'Supervisor Virtual 39-bit', vi: '3 tầng x 9 bit chỉ số + 12 bit offset', src: 'kernel/riscv.h' },
                { abbr: 'pagetable_t', full: 'Page table', vi: 'một trang 4 KB chứa 512 PTE', src: 'kernel/riscv.h' },
                { abbr: 'VPN / PPN', full: 'Virtual / Physical Page Number', vi: 'số thứ tự trang ảo / khung RAM (PA = PPN x 4096)', src: 'kernel/riscv.h' },
                { abbr: 'PTE', full: 'Page Table Entry', vi: '64 bit: cờ ở bit 0-7, PPN ở bit 10-53', src: 'kernel/riscv.h' },
                { abbr: 'walk()', full: 'Walk page table', vi: 'đi từ gốc xuống PTE lá của một VA', src: 'kernel/vm.c' },
                { abbr: 'PX(level, va)', full: 'Page index', vi: 'lấy 9 bit chỉ số của tầng level', src: 'kernel/riscv.h' },
              ]
            : s === 1
              ? [
                  { abbr: 'PTE_V/R/W/X/U', full: 'Valid, Read, Write, Execute, User', vi: 'cờ hợp lệ và quyền', src: 'kernel/riscv.h' },
                  { abbr: 'PTE_A', full: 'Accessed (bit 6)', vi: 'phần cứng bật khi trang được đọc/ghi', src: 'kernel/riscv.h' },
                  { abbr: 'TLB', full: 'Translation Lookaside Buffer', vi: 'bộ đệm bản dịch VA sang PA trong CPU', src: 'kernel/riscv.h' },
                  { abbr: 'sfence_vma()', full: 'Supervisor fence VMA', vi: 'xóa bộ đệm TLB', src: 'kernel/riscv.h' },
                  { abbr: 'MAXVA', full: 'Max Virtual Address', vi: '1 << 38, cận trên của VA user', src: 'kernel/riscv.h' },
                ]
              : [
                  { abbr: 'kalloc / kfree', full: 'Kernel allocator', vi: 'cấp / trả một trang 4 KB', src: 'kernel/kalloc.c' },
                  { abbr: 'kmem.freelist', full: 'Free list', vi: 'danh sách liên kết các trang trống', src: 'kernel/kalloc.c' },
                  { abbr: 'free_ram', full: 'Free RAM', vi: 'trường mới của struct sysinfo: số byte RAM trống', src: 'kernel/sysinfo.h' },
                  { abbr: 'copyout()', full: 'Copy to user', vi: 'chép từ nhân ra địa chỉ ảo của user', src: 'kernel/vm.c' },
                ]
        }
      />
    </div>
  ),
})

/* ------------------------------------------------------------------ */
const PROBLEM = slide({
  id: 'lab2-vm-problem',
  section: 'lab2',
  phase: 'problem',
  title: 'Bài toán: mỗi tiến trình một bản đồ riêng',
  zoom: 1.2,
  labels: ['1. Cùng VA, khác dữ liệu', '2. Ba nhiệm vụ'],
  say: [
    'echo và grep cùng đọc địa chỉ ảo 0x1000 nhưng thấy dữ liệu khác nhau. Mỗi tiến trình có bảng trang riêng, satp trỏ tới nó.',
    'Lab 2 làm ba việc trên nền đó: đếm RAM trống, in cây bảng trang, và biết trang nào vừa được dùng.',
  ],
  notes: [
    'Đề có ba phần: Enhance Sysinfo (2 điểm), Print a page table (4 điểm), Detect which pages have been accessed (4 điểm).',
    'Ví dụ: VA 0x1000 của echo ánh xạ sang khung 0x87f23000, của grep sang 0x87f45000.',
  ],
  body: (s) =>
    s === 0 ? (
      <Row gap={30}>
        <Struct kind="proc" name="echo" w={230}>
          <p className="mono text-[17px]">VA 0x1000</p>
        </Struct>
        <Arrow why="bảng trang của echo" tone={T.accent} active len={140} />
        <Struct kind="mem" name="RAM" w={250}>
          <p className="mono text-[16px]">PA 0x87f23000 (của echo)</p>
          <p className="mono mt-2 text-[16px]">PA 0x87f45000 (của grep)</p>
        </Struct>
        <Arrow dir="left" why="bảng trang của grep" tone={T.link} active len={140} />
        <Struct kind="proc" name="grep" w={230}>
          <p className="mono text-[17px]">VA 0x1000</p>
        </Struct>
      </Row>
    ) : (
      <Row gap={24} className="items-stretch">
        <Struct kind="mem" name="Task 1" w={300}><p className="text-[18px]">đếm RAM trống: free_ram</p></Struct>
        <Struct kind="pt" name="Task 2" w={300}><p className="text-[18px]">in cây bảng trang: vmprint</p></Struct>
        <Struct kind="array" name="Task 3" w={300}><p className="text-[18px]">trang nào vừa dùng: pgaccess</p></Struct>
      </Row>
    ),
})

/* ------------------------------------------------------------------ */
function PtTable({ title, hotIdx, entries, w = 250 }: { title: string; hotIdx: number; entries: [number, string][]; w?: number }) {
  return (
    <Struct kind="pt" name={title} w={w}>
      <div className="mono flex flex-col gap-[3px] text-[15px]">
        {entries.map(([i, v]) => (
          <motion.div
            key={i}
            className="flex justify-between rounded-[4px] px-2 py-[3px]"
            animate={{ backgroundColor: i === hotIdx ? alpha(T.accent, 0.3) : 'rgba(0,0,0,0)' }}
          >
            <span style={{ color: T.soft }}>[{i}]</span>
            <span style={{ color: i === hotIdx ? T.accent : T.muted, fontWeight: i === hotIdx ? 700 : 400 }}>{v}</span>
          </motion.div>
        ))}
      </div>
    </Struct>
  )
}
const SV39 = slide({
  id: 'lab2-xv6-sv39',
  section: 'lab2',
  phase: 'xv6',
  title: 'xv6 có sẵn: walk() đi 3 tầng bảng trang',
  zoom: 1.15,
  labels: ['1. Tách VA', '2. Tầng 2', '3. Tầng 1', '4. Tầng 0', '5. Ghép PA'],
  say: [
    'VA = 0x3fffffe000 (TRAPFRAME) tách thành ba chỉ số 9 bit: 255, 511, 510, và offset 12 bit = 0.',
    'Tầng 2: lấy mục 255 của bảng gốc. PTE chỉ có V nên đây là nhánh, trỏ tới bảng tầng 1 ở 0x87f1d000.',
    'Tầng 1: mục 511, lại là nhánh, trỏ tới bảng tầng 0 ở 0x87f1f000.',
    'Tầng 0: mục 510 là PTE lá 0x21fc7007. PPN trong PTE chỉ ra khung RAM.',
    'PA = PTE2PA(pte) ghép offset 12 bit = 0x87f1c000. Đó chính là trang trapframe.',
  ],
  notes: [
    'walk() lặp level = 2, 1: pte = &pagetable[PX(level, va)]; nếu PTE_V thì pagetable = PTE2PA(*pte). Kết thúc trả &pagetable[PX(0, va)].',
    'Các số lấy từ đầu ra thật của printpgtbl echo hi.',
    'MAXVA = 1 << 38 nên bit 38 luôn 0, VA hợp lệ dùng 38 bit.',
  ],
  body: (s) => (
    <Col gap={20}>
      <Struct kind="array" name="VA = 0x3fffffe000">
        <Row gap={0}>
          {[
            ['L2', '255', 0],
            ['L1', '511', 1],
            ['L0', '510', 2],
            ['offset', '0', 3],
          ].map(([n, v, i]) => (
            <div
              key={n as string}
              className="mono w-[150px] border px-3 py-2 text-center"
              style={{
                borderColor: alpha(KIND.array.c, 0.6),
                background: alpha(KIND.array.c, s === (i as number) + 1 || (s === 4 && i === 3) ? 0.4 : 0.08),
              }}
            >
              <div className="text-[13px]" style={{ color: T.muted }}>{n} · {i === 3 ? '12 bit' : '9 bit'}</div>
              <div className="text-[22px] font-bold">{v}</div>
            </div>
          ))}
        </Row>
      </Struct>
      {s >= 1 && (
        <Row gap={12} className="items-start">
          <PtTable title="gốc · satp" hotIdx={255} entries={[[0, 'V → L1'], [255, '0x21fc7401 (V)']]} />
          {s >= 2 && (
            <>
              <Arrow why="PTE2PA → 0x87f1d000" tone={T.accent} active={s === 2} len={90} />
              <PtTable title="tầng 1" hotIdx={511} entries={[[0, '·'], [511, '0x21fc7c01 (V)']]} />
            </>
          )}
          {s >= 3 && (
            <>
              <Arrow why="PTE2PA → 0x87f1f000" tone={T.accent} active={s === 3} len={90} />
              <PtTable title="tầng 0" hotIdx={510} entries={[[509, '(không có)'], [510, '0x21fc7007 (V R W)'], [511, '0x20001c0b']]} w={270} />
            </>
          )}
        </Row>
      )}
      {s === 4 && <Chip tone={T.sage}>PTE2PA(0x21fc7007) = 0x87f1c000, + offset 0 = trang trapframe</Chip>}
    </Col>
  ),
})

/* ------------------------------------------------------------------ */
function PteBar({ hot }: { hot: 'flags' | 'ppn' | 'none' }) {
  const flags = ['D', 'A', 'G', 'U', 'X', 'W', 'R', 'V']
  return (
    <div className="flex items-stretch">
      <div className="mono grid w-[120px] place-items-center border text-[14px]" style={{ borderColor: alpha(PT, 0.5), color: T.soft }}>63..54<br />bỏ qua</div>
      <motion.div
        className="mono grid w-[330px] place-items-center border text-[18px]"
        style={{ borderColor: alpha(PT, 0.6) }}
        animate={{ backgroundColor: alpha(PT, hot === 'ppn' ? 0.4 : 0.1) }}
      >
        <div>PPN · 44 bit</div>
        <div className="text-[13px]" style={{ color: T.muted }}>bit 53..10</div>
      </motion.div>
      <div className="mono grid w-[60px] place-items-center border text-[13px]" style={{ borderColor: alpha(PT, 0.5), color: T.soft }}>RSW</div>
      {flags.map((f) => (
        <motion.div
          key={f}
          className="mono grid w-[52px] place-items-center border text-[18px] font-bold"
          style={{ borderColor: alpha(PT, 0.6) }}
          animate={{ backgroundColor: alpha(PT, hot === 'flags' ? 0.4 : 0.1) }}
        >
          {f}
        </motion.div>
      ))}
    </div>
  )
}
const PTE = slide({
  id: 'lab2-xv6-layout',
  section: 'lab2',
  phase: 'xv6',
  title: 'xv6 có sẵn: một PTE gồm những gì',
  zoom: 1.0,
  labels: ['1. Cờ ở 8 bit thấp', '2. PPN ở giữa', '3. Đổi qua lại PTE và PA'],
  say: [
    '8 bit thấp là cờ: V hợp lệ, R đọc, W ghi, X chạy, U cho user, A đã truy cập. G và D xv6 không dùng.',
    'Bit 10 đến 53 là PPN, số thứ tự của khung vật lý 4 KB.',
    'PTE2PA bỏ 10 bit cờ rồi dịch trái 12 bit để ra địa chỉ. PA2PTE làm ngược lại.',
  ],
  notes: [
    'PA2PTE(pa) = ((uint64)pa >> 12) << 10; PTE2PA(pte) = (pte >> 10) << 12; PTE_FLAGS(pte) = pte & 0x3FF.',
    'Ví dụ: 0x21fc2801 >> 10 = 0x87f0a, << 12 = 0x87f0a000.',
    'Trong VA user: text (R X U), data (R W U), trang canh stack (không U), stack, heap; TRAPFRAME và TRAMPOLINE ở sát MAXVA không có U.',
  ],
  body: (s) => (
    <Col gap={20}>
      <Struct kind="pt" name="PTE · 64 bit">
        <PteBar hot={s === 0 ? 'flags' : s === 1 ? 'ppn' : 'none'} />
      </Struct>
      {s === 2 && (
        <Row gap={16}>
          <CodeBox title="pte → pa" zone="kernel" w={380} lines={[{ t: 'pte = 0x21fc2801' }, { t: 'pte >> 10 = 0x87f0a' }, { t: '<< 12 = 0x87f0a000', note: 'PA' }]} hot={[2]} />
          <Chip tone={T.accent}>chỉ có PTE_V: đây là nhánh, trỏ xuống bảng con</Chip>
        </Row>
      )}
    </Col>
  ),
})

/* ------------------------------------------------------------------ */
function Page({ label, tone, hot }: { label: string; tone: string; hot?: boolean }) {
  return (
    <motion.div
      className="mono grid h-[62px] w-[92px] place-items-center rounded-[6px] border text-[14px]"
      style={{ borderColor: tone }}
      animate={{ backgroundColor: alpha(tone, hot ? 0.45 : 0.1) }}
    >
      {label}
    </motion.div>
  )
}
const FREERAM_XV6 = slide({
  id: 'lab2-freeram-xv6',
  section: 'lab2',
  phase: 'xv6',
  title: 'xv6 có sẵn: kmem.freelist, danh sách trang trống',
  zoom: 1.2,
  labels: ['1. Danh sách liên kết', '2. kalloc lấy đầu', '3. kfree trả về đầu'],
  say: [
    'Mỗi trang trống chứa con trỏ next ngay 8 byte đầu. kmem.freelist trỏ tới trang đầu tiên.',
    'kalloc: giữ kmem.lock, lấy trang đầu, dời freelist sang next. O(1).',
    'kfree: chèn trang trả về lên đầu. Không có biến đếm tổng, muốn biết còn bao nhiêu thì phải duyệt.',
  ],
  notes: [
    'kmem gồm lock và freelist; struct run { struct run *next }.',
    'kalloc điền byte 5, kfree điền byte 1 để bắt lỗi dùng sau khi trả.',
  ],
  body: (s) => (
    <Col gap={20}>
      <Row gap={8}>
        <Struct kind="lock" name="kmem.freelist" w={170}><p className="mono text-[14px]">→ trang đầu</p></Struct>
        {['trang A', 'trang B', 'trang C', '…'].map((l, i) => (
          <Row key={l} gap={8}>
            <Arrow why="next" len={36} tone={PT} />
            <Page label={l} tone={PT} hot={(s === 1 && i === 0) || (s === 2 && i === 0)} />
          </Row>
        ))}
      </Row>
      {s === 1 && <Chip tone={T.accent}>kalloc() trả trang A, freelist = B</Chip>}
      {s === 2 && <Chip tone={T.accent}>kfree(A): A.next = freelist, freelist = A</Chip>}
    </Col>
  ),
})

const FREERAM_SOL = slide({
  id: 'lab2-freeram-sol',
  section: 'lab2',
  phase: 'solution',
  title: 'Nhóm làm (Task 1): đếm trang trống thành free_ram',
  zoom: 1.2,
  labels: ['1. Khóa danh sách', '2. Đếm từng nút', '3. Đổi ra byte', '4. Test'],
  say: [
    'collect_freeram() lấy kmem.lock trước, để hart khác không kalloc hay kfree xen vào.',
    'Duyệt từng struct run tới NULL, mỗi nút là một trang 4 KB, n tăng 1.',
    'Nhả khóa rồi trả n * PGSIZE byte, sys_sysinfo điền vào free_ram.',
    'Test 10: lúc đầu 133.132.288 byte. sbrk(10 * 4096) giảm đúng 40.960 byte còn 133.091.328; sbrk(-40960) trả lại đủ.',
  ],
  notes: ['Kết quả đo trên QEMU với sysinfotest Test 10.'],
  body: (s) =>
    s === 3 ? (
      <Row gap={20}>
        {pill('133.132.288 B', T.muted)}
        <Arrow why="sbrk(10 * 4096)" tone={T.accent} active len={140} />
        {pill('133.091.328 B', T.accent, true)}
        <Arrow dir="left" why="sbrk(-40960)" tone={T.sage} active len={140} />
      </Row>
    ) : (
      <CodeBox
        title="kernel/kalloc.c · collect_freeram()"
        zone="kernel"
        w={560}
        lines={[
          { t: 'acquire(&kmem.lock);', note: 'khóa' },
          { t: 'for (r = kmem.freelist; r; r = r->next)', note: 'đếm' },
          { t: '  n++;' },
          { t: 'release(&kmem.lock);' },
          { t: 'return n * PGSIZE;', note: 'byte' },
        ]}
        hot={s === 0 ? [0] : s === 1 ? [1, 2] : [3, 4]}
      />
    ),
})

/* ------------------------------------------------------------------ */
const VMP_PROB = slide({
  id: 'lab2-vmprint-problem',
  section: 'lab2',
  phase: 'problem',
  title: 'Bài toán (Task 2): in bảng trang, nhưng không làm phiền lệnh khác',
  zoom: 1.2,
  labels: ['1. Cần in gì', '2. Không được in luôn', '3. Dùng một cờ'],
  say: [
    'vmprint(pagetable) in cả cây: mỗi PTE hợp lệ một dòng, thụt vào theo tầng.',
    'Đặt vmprint trong exec cho mọi lệnh thì ls, cat cũng in hàng chục dòng, hỏng các bài test khác.',
    'Làm lệnh bọc printpgtbl cmd: bật cờ của tiến trình, rồi exec. exec chỉ in khi cờ bật, in xong tắt cờ.',
  ],
  notes: [
    'Đề: vmprint() trong kernel/vm.c, gọi từ exec.c ngay trước return argc; cho mỗi lá, giải thích nội dung logic và quyền.',
    'Nhóm thêm syscall printvm() và trường p->printPgtb.',
  ],
  body: (s) =>
    s === 0 ? (
      <Term
        w={620}
        lines={[
          { t: 'printpgtbl echo hi', k: 'cmd' },
          { t: 'page table 0x0000000087f20000', k: 'out' },
          { t: ' ..0: pte 0x21fc2801 pa 0x87f0a000', k: 'out' },
          { t: ' .. ..0: pte 0x21fc2c01 pa 0x87f0b000', k: 'out' },
          { t: ' .. .. ..0: pte 0x21fc841b ...', k: 'hot' },
        ]}
      />
    ) : s === 1 ? (
      <Term w={560} lines={[{ t: 'ls', k: 'cmd' }, { t: 'page table 0x...', k: 'dim' }, { t: ' ..0: pte ... (hàng chục dòng)', k: 'dim' }, { t: 'README  cat  echo ...', k: 'out' }]} />
    ) : (
      <Row gap={14}>
        {pill('printpgtbl', T.link)}
        <Arrow why="bật p->printPgtb" tone={T.accent} active len={140} />
        {pill('exec(cmd)', KR, true)}
        <Arrow why="cờ bật: in 1 lần, tắt cờ" tone={T.accent} active len={170} />
        {pill('vmprint', T.sage)}
      </Row>
    ),
})

const VMP_XV6 = slide({
  id: 'lab2-vmprint-xv6',
  section: 'lab2',
  phase: 'xv6',
  title: 'xv6 có sẵn: freewalk() mẫu duyệt cây bảng trang',
  zoom: 1.2,
  labels: ['1. Bảng có 512 mục', '2. PTE nhánh', '3. PTE lá'],
  say: [
    'Một trang bảng có 512 PTE. Mục nào PTE_V = 0 thì bỏ qua.',
    'Hợp lệ mà R, W, X đều bằng 0: đây là nhánh, trỏ tới bảng con. Cần đệ quy xuống.',
    'Có ít nhất một bit R, W hoặc X: đây là lá, trỏ tới khung RAM thật. vmprint in rồi dừng.',
  ],
  notes: ['freewalk() gặp lá thì panic("freewalk: leaf"); vmprint thì chỉ in. Mẫu này nằm ở kernel/vm.c.'],
  body: (s) => (
    <Row gap={28} className="items-start">
      <CodeBox
        title="kernel/vm.c · freewalk()"
        zone="kernel"
        w={560}
        lines={[
          { t: 'for (int i = 0; i < 512; i++) {' },
          { t: '  pte_t pte = pagetable[i];' },
          { t: '  if ((pte & PTE_V) &&' },
          { t: '      (pte & (PTE_R | PTE_W | PTE_X)) == 0) {', note: 'nhánh' },
          { t: '    freewalk((pagetable_t)PTE2PA(pte));', note: 'đệ quy' },
          { t: '  } else if (pte & PTE_V) {' },
          { t: '    panic("freewalk: leaf");', note: 'lá' },
          { t: '  }' },
          { t: '}' },
        ]}
        hot={[[0, 1], [2, 3, 4], [5, 6]][s]}
      />
      <Col gap={12}>
        <Struct kind="pt" name="V = 0" w={300} hot={s === 0}>
          <p className="mono text-[16px]">bỏ qua</p>
        </Struct>
        <Struct kind="pt" name="V = 1, R=W=X=0" w={300} hot={s === 1}>
          <p className="mono text-[16px]">nhánh: đệ quy xuống PTE2PA(pte)</p>
        </Struct>
        <Struct kind="pt" name="V = 1, có R/W/X" w={300} hot={s === 2}>
          <p className="mono text-[16px]">lá: vmprint in rồi dừng</p>
        </Struct>
      </Col>
    </Row>
  ),
})

const OUT = [
  'page table 0x0000000087f20000',
  ' ..0: pte 0x21fc2801 pa 0x87f0a000',
  ' .. ..0: pte 0x21fc2c01 pa 0x87f0b000',
  ' .. .. ..0: pte 0x21fc841b pa 0x87f21000',
  ' .. .. ..1: pte 0x21fc8c17 pa 0x87f23000',
  ' .. .. ..2: pte 0x21fc9007 pa 0x87f24000',
  ' .. .. ..3: pte 0x21fd0817 pa 0x87f42000',
  ' ..255: pte 0x21fc7401 pa 0x87f1d000',
  ' .. ..511: pte 0x21fc7c01 pa 0x87f1f000',
  ' .. .. ..510: pte 0x21fc7007 pa 0x87f1c000',
  ' .. .. ..511: pte 0x20001c0b pa 0x80007000',
]
const VMP_DFS = slide({
  id: 'lab2-vmprint-sol-dfs',
  section: 'lab2',
  phase: 'solution',
  title: 'Nhóm làm (Task 2): vmprint_dfs đi sâu từng nhánh',
  zoom: 1.0,
  labels: ['1. Gốc', '2. Nhánh 0 xuống tầng 0', '3. Lá của nhánh 0', '4. Nhánh 255 và hai lá đỉnh'],
  say: [
    'In dòng tiêu đề và gọi vmprint_dfs(gốc, depth = 1). Mỗi tầng thêm một cụm " ..".',
    'Mục 0 chỉ có V nên là nhánh: đệ quy xuống tầng 1 rồi tầng 0.',
    'Ở tầng 0 có 4 lá: text, data, guard, stack. Lá thì in rồi dừng.',
    'Quay lại gốc, mục 255, rồi 511, tới hai lá ở đỉnh: 510 là TRAPFRAME, 511 là TRAMPOLINE.',
  ],
  notes: ['Độ sâu = số cụm " .." trước chỉ số. Lá = PTE có R, W hoặc X.'],
  body: (s) => {
    const n = [1, 3, 7, 11][s]
    return (
      <Row gap={36} className="items-start">
        <Struct kind="pt" name="cây bảng trang" w={360}>
          <div className="mono flex flex-col gap-1 text-[16px] leading-snug">
            <span style={{ color: s >= 0 ? T.ink : T.soft }}>gốc (512 mục)</span>
            <span style={{ color: s === 1 || s === 2 ? T.accent : s >= 3 ? T.muted : T.soft }}>├ [0] → tầng 1 → tầng 0 (4 lá)</span>
            <span style={{ color: s === 3 ? T.accent : T.soft }}>└ [255] → [511] → 2 lá (510, 511)</span>
          </div>
        </Struct>
        <Term w={560} title="đầu ra" lines={OUT.map((t, i) => ({ t, k: (i === 3 || i === 4 || i === 5 || i === 6 || i >= 9 ? 'hot' : 'out') as 'hot' | 'out' }))} shown={n} />
      </Row>
    )
  },
})

const FLAG_ACTORS: SeqActor[] = [
  { id: 'u', kind: 'ufn', name: 'user/printpgtbl.c' },
  { id: 's', kind: 'kfn', name: 'sys_printvm()' },
  { id: 'p', kind: 'proc', name: 'struct proc', sub: 'printPgtb' },
  { id: 'e', kind: 'kfn', name: 'kexec()' },
]
const FLAG_MSGS: SeqMsg[] = [
  { from: 'u', to: 's', text: 'printvm()', why: 'syscall mới', tone: T.accent },
  { from: 's', to: 'p', text: 'printPgtb = 1', why: 'chỉ tiến trình này', tone: KR },
  { from: 'u', to: 'e', text: 'exec(argv[1], &argv[1])', why: 'cùng tiến trình, cờ vẫn còn', tone: T.accent },
  { from: 'e', to: 'e', text: 'nạp ELF, đổi pagetable', why: 'struct proc giữ nguyên nên cờ còn', tone: KR },
  { from: 'e', to: 'p', text: 'cờ bật: vmprint(), rồi printPgtb = 0', why: 'in đúng một lần', tone: T.sage },
]
const VMP_FLAG = slide({
  id: 'lab2-vmprint-sol-flag',
  section: 'lab2',
  phase: 'solution',
  title: 'Nhóm làm (Task 2): cờ printPgtb nối printpgtbl với exec',
  zoom: 1.2,
  labels: ['1. Gọi printvm', '2. Bật cờ', '3. exec', '4. Nạp ảnh mới', '5. In và tắt cờ'],
  say: [
    'printpgtbl gọi syscall printvm() trước.',
    'sys_printvm chỉ bật p->printPgtb = 1 của tiến trình hiện tại.',
    'Rồi user gọi exec chương trình thật, trên cùng tiến trình.',
    'kexec nạp ELF mới và thay bảng trang. struct proc không đổi nên cờ còn nguyên.',
    'Trước khi trả argc, cờ bật thì vmprint đúng một lần, rồi đặt cờ về 0. freeproc cũng xóa cờ.',
  ],
  notes: ['Cách này không đổi hành vi exec thông thường: ls, cat vẫn exec mà không in.'],
  body: (s) => <Seq actors={FLAG_ACTORS} msgs={FLAG_MSGS} upto={s + 1} rowH={60} width={1000} />,
})

const LEAVES = [
  { i: 'L0[0]', pte: '0x21fc841b', pa: '0x87f21000', fl: ['V', 'R', 'X', 'U'], what: 'mã lệnh (text) của echo, cấm ghi' },
  { i: 'L0[1]', pte: '0x21fc8c17', pa: '0x87f23000', fl: ['V', 'R', 'W', 'U'], what: 'dữ liệu (data/bss), đọc ghi' },
  { i: 'L0[2]', pte: '0x21fc9007', pa: '0x87f24000', fl: ['V', 'R', 'W'], what: 'trang canh stack: thiếu U để bắt tràn' },
  { i: 'L0[3]', pte: '0x21fd0817', pa: '0x87f42000', fl: ['V', 'R', 'W', 'U'], what: 'stack 4 KB của echo' },
  { i: 'L0[510]', pte: '0x21fc7007', pa: '0x87f1c000', fl: ['V', 'R', 'W'], what: 'TRAPFRAME, chỉ nhân dùng' },
  { i: 'L0[511]', pte: '0x20001c0b', pa: '0x80007000', fl: ['V', 'R', 'X'], what: 'TRAMPOLINE, mã chung user và nhân' },
]
const VMP_VERIFY = slide({
  id: 'lab2-vmprint-verify',
  section: 'lab2',
  phase: 'verify',
  title: 'Kiểm chứng Task 2: đọc từng lá của printpgtbl echo hi',
  zoom: 1.2,
  labels: LEAVES.map((l) => l.i).concat(['Vì sao không có 509']),
  say: [...LEAVES.map((l) => l.what), 'Đề mẫu có lá 509 (trang USYSCALL của bản xv6 khác). Kernel của nhóm không có USYSCALL nên chỉ còn 510 và 511: thiếu 509 là đúng.'],
  notes: [
    'Mỗi lá: cờ quyết định ý nghĩa. Text có X không có W; data có W không có X; guard không có U; TRAPFRAME và TRAMPOLINE không có U.',
    'Đề mẫu có thêm lá 509 vì dùng xv6 có USYSCALL; kernel xv6-riscv của nhóm không có nên cây chỉ có 510 và 511.',
  ],
  body: (s) => {
    if (s === 6)
      return (
        <Row gap={20}>
          <Struct kind="pt" name="đề mẫu" w={260}><p className="mono text-[16px]">509, 510, 511</p></Struct>
          <Arrow why="không có USYSCALL" tone={T.accent} active len={150} />
          <Struct kind="pt" name="xv6 của nhóm" w={260} hot><p className="mono text-[16px]">510, 511</p></Struct>
        </Row>
      )
    const l = LEAVES[s]
    return (
      <Col gap={14}>
        <Struct kind="pt" name={l.i}>
          <div className="mono text-[20px] leading-relaxed">
            pte {l.pte}
            <br />
            pa&nbsp; {l.pa}
          </div>
        </Struct>
        <Row gap={10}>
          {['V', 'R', 'W', 'X', 'U'].map((f) => pill(f, l.fl.includes(f) ? T.accent : T.soft, l.fl.includes(f)))}
        </Row>
      </Col>
    )
  },
})

/* ------------------------------------------------------------------ */
const PGA_PROB = slide({
  id: 'lab2-pgaccess-problem',
  section: 'lab2',
  phase: 'problem',
  title: 'Bài toán (Task 3): trang nào vừa được dùng',
  zoom: 1.2,
  labels: ['1. Chạm vài trang', '2. pgaccess trả bitmask'],
  say: [
    'Chương trình có hàng chục trang nhưng chỉ chạm một vài: P0, P2 và P31.',
    'pgaccess(base, n, mask) hỏi nhân trang nào vừa được chạm, trả về bitmask: bit i = trang i. Đây là nền cho GC.',
  ],
  notes: ['pgaccess nhận địa chỉ trang đầu, số trang, địa chỉ buffer user nhận bitmask; trang đầu ứng với bit thấp nhất.'],
  body: (s) => (
    <Col gap={16}>
      <Struct kind="array" name="32 trang của tiến trình">
        <Cells items={Array.from({ length: 32 }, (_, i) => (i === 0 || i === 2 || i === 31 ? 'A' : ''))} cw={32} ch={34} hot={[0, 2, 31]} size={12} />
      </Struct>
      {s === 1 && <Chip tone={T.accent}>mask = 0x80000005 = bit 0, 2, 31</Chip>}
    </Col>
  ),
})

const PGA_ACTORS: SeqActor[] = [
  { id: 'c', kind: 'cpu', name: 'CPU', sub: 'load/store' },
  { id: 't', kind: 'array', name: 'TLB' },
  { id: 'w', kind: 'cpu', name: 'Page walker', sub: 'phần cứng' },
  { id: 'p', kind: 'pt', name: 'PTE lá', sub: 'trong RAM' },
]
const PGA_MSGS: SeqMsg[] = [
  { from: 'c', to: 't', text: 'tra VA trong TLB', why: 'cần PA trước khi chạm RAM', tone: T.accent },
  { from: 't', to: 'c', text: 'miss', why: 'chưa có bản dịch', tone: T.red, ret: true },
  { from: 'c', to: 'w', text: 'đi bảng trang 3 tầng', why: 'L2, L1, L0', tone: T.accent },
  { from: 'w', to: 'p', text: 'PTE_A = 1 (bit 6)', why: 'phần cứng tự ghi dấu đã dùng', tone: T.sage },
  { from: 'w', to: 't', text: 'nạp bản dịch vào TLB', why: 'lần sau trúng TLB, không đụng PTE', tone: T.sage },
]
const PGA_XV6 = slide({
  id: 'lab2-pgaccess-xv6',
  section: 'lab2',
  phase: 'xv6',
  title: 'xv6 có sẵn: phần cứng tự bật cờ PTE_A',
  zoom: 1.2,
  labels: ['1. Tra TLB', '2. Miss', '3. Đi bảng trang', '4. Bật PTE_A', '5. Nạp TLB'],
  say: [
    'Mỗi load hoặc store, CPU cần PA. Nó tra TLB trước.',
    'Chưa có trong TLB là TLB miss.',
    'Phần cứng tự đi bảng trang 3 tầng trong RAM.',
    'Tới PTE lá, phần cứng bật bit 6, PTE_A = 1 << 6. Không cần phần mềm làm gì.',
    'Rồi nạp bản dịch vào TLB. Lần sau trúng TLB thì không chạm PTE nữa. Xóa bản cũ phải dùng sfence_vma().',
  ],
  notes: ['Đây là lý do pgaccess đọc được cờ A: nó chỉ đọc bit mà phần cứng đã bật. PTE_A phải tự định nghĩa trong kernel/riscv.h (bit 6).'],
  body: (s) => <Seq actors={PGA_ACTORS} msgs={PGA_MSGS} upto={s + 1} rowH={60} width={1000} />,
})

const PGA_SCAN = slide({
  id: 'lab2-pgaccess-sol-scan',
  section: 'lab2',
  phase: 'solution',
  title: 'Nhóm làm (Task 3): quét PTE, gom mask, xóa PTE_A',
  zoom: 1.2,
  labels: ['1. Trạng thái trước', '2. walk từng trang', '3. Bật bit, xóa A', '4. Kết quả'],
  say: [
    'Trước khi gọi, P0, P2 và P7 đã được chạm nên phần cứng bật A ở ba PTE.',
    'sys_pgaccess duyệt từng trang i, walk(pagetable, va + i * PGSIZE, 0): alloc = 0 nên chỉ tra, không cấp thêm.',
    'PTE có đủ V, U, A thì mask |= 1UL << i, rồi xóa luôn A để đo chu kỳ sau. 1UL để không tràn ở bit 32 trở lên.',
    'Xong vòng lặp gọi sfence_vma(), rồi copyout mask. Chạy thật với P0, P2, P31 ra 0x80000005.',
  ],
  notes: ['Điều kiện: PTE_V và PTE_U và PTE_A. Xóa: *pte &= ~PTE_A.'],
  body: (s) =>
    s === 0 || s === 1 ? (
      <Col gap={14}>
        <Struct kind="array" name="PTE_A của 8 trang">
          <Cells items={[1, 0, 1, 0, 0, 0, 0, 1]} cw={80} ch={42} hot={s === 0 ? [0, 2, 7] : [0]} labels={['P0', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7']} />
        </Struct>
        {s === 1 && <Chip tone={T.accent}>walk(p-&gt;pagetable, va + i * PGSIZE, 0)</Chip>}
      </Col>
    ) : s === 2 ? (
      <CodeBox
        title="kernel/sysproc.c · sys_pgaccess()"
        zone="kernel"
        w={620}
        lines={[
          { t: 'pte = walk(p->pagetable, va + i * PGSIZE, 0);' },
          { t: 'if (pte && (*pte & PTE_V) && (*pte & PTE_U)' },
          { t: '    && (*pte & PTE_A)) {' },
          { t: '  mask |= 1UL << i;', note: 'ghi nhận' },
          { t: '  *pte &= ~PTE_A;', note: 'xóa cờ' },
          { t: '}' },
        ]}
        hot={[3, 4]}
      />
    ) : (
      <Chip tone={T.sage}>mask = 0x80000005 (bit 0, 2, 31)</Chip>
    ),
})

const PGA_TLB = slide({
  id: 'lab2-pgaccess-sol-tlb',
  section: 'lab2',
  phase: 'solution',
  title: 'Nhóm làm (Task 3): vì sao bắt buộc sfence_vma()',
  zoom: 1.2,
  labels: ['1. Chạm P3 lần đầu', '2. Nhân xóa A', '3. Thiếu sfence_vma', '4. Có sfence_vma'],
  say: [
    'Ghi buf[3*4096] = 1: TLB miss, phần cứng bật A và nạp P3 vào TLB.',
    'pgaccess thấy bit 3, xóa A trong RAM về 0. Nhưng TLB vẫn giữ bản dịch cũ.',
    'Nếu quên sfence_vma: user ghi lại P3, TLB hit, CPU không về RAM. A vẫn là 0, test_clear FAIL.',
    'Có sfence_vma sau vòng lặp: TLB sạch, lần ghi sau miss, phần cứng đi bảng và bật A lại. PASS.',
  ],
  notes: ['test_clear() trong user/pgaccesstest.c kiểm tra đúng kịch bản này.'],
  body: (s) => (
    <Row gap={30}>
      <Struct kind="array" name="TLB" w={230} hot={s === 2}>
        <p className="mono text-[16px]">{s === 0 ? 'P3: có' : s === 1 || s === 2 ? 'P3: còn (cũ)' : 'trống'}</p>
      </Struct>
      <Struct kind="pt" name="PTE_A của P3 (RAM)" w={260} hot={s === 1 || s === 3}>
        <p className="mono text-[20px]">A = {s === 0 ? 1 : s === 1 || s === 2 ? 0 : 1}</p>
      </Struct>
      <Chip tone={s === 2 ? T.red : T.sage}>
        {s === 0 ? 'miss → A = 1' : s === 1 ? 'nhân: A = 0' : s === 2 ? 'TLB hit, A vẫn 0: FAIL' : 'miss → A = 1: PASS'}
      </Chip>
    </Row>
  ),
})

const PGA_TEST = slide({
  id: 'lab2-pgaccess-verify',
  section: 'lab2',
  phase: 'verify',
  title: 'Kiểm thử Task 3: pgaccesstest và kiểm tra biên',
  zoom: 1.15,
  labels: ['1. Khuôn của test', '2. Kết quả', '3. Chặn biên an toàn'],
  say: [
    'pgaccesstest cũng theo khuôn: tạo tình huống, gọi pgaccess, check() so với mask mong đợi. 7 nhóm, 20 kiểm tra.',
    '20/20 PASS trên QEMU, gồm cả trường hợp 64 trang và trang lazy chưa cấp.',
    'Nhân chặn: pages <= 0 hoặc > 64; làm tròn va xuống đầu trang; pages quá lớn so với MAXVA. Chỉ chép (pages + 7) / 8 byte.',
  ],
  notes: [
    'walk(..., 0) cộng kiểm tra PTE_V và PTE_U giúp trang sbrklazy() chưa cấp khung hoặc vượt p->sz trả bit 0 thay vì panic.',
    'Với 8 trang chỉ ghi 1 byte out[0], không ghi đè out[1].',
  ],
  body: (s) =>
    s === 0 ? (
      <Row gap={10}>
        {['chạm trang', 'pgaccess(...)', 'check(mask == mong đợi)'].map((a, i) => (
          <Row key={a} gap={10}>
            {i > 0 && <Arrow why={i === 1 ? 'rồi' : 'so'} len={40} tone={T.accent} />}
            <Struct kind="ufn" name={a} w={260} pad={false} className="px-4 py-2" />
          </Row>
        ))}
      </Row>
    ) : s === 1 ? (
      <Term
        w={620}
        title="pgaccesstest"
        lines={[
          { t: 'Test 1: chi bao cac page da truy cap', k: 'cmd' },
          { t: '[PASS] mask = bit 0, 2, 31', k: 'out' },
          { t: 'Test 2: bit A duoc xoa sau moi lan goi', k: 'cmd' },
          { t: '[PASS] truy cap lai cung page: bit 3 bat lai', k: 'hot' },
          { t: 'Test 5: page chua duoc map', k: 'cmd' },
          { t: '[PASS] page lazy chua dung: 0', k: 'out' },
          { t: '20/20 PASS', k: 'hot' },
        ]}
      />
    ) : (
      <Row gap={16}>
        {pill('1 ≤ pages ≤ 64', T.accent, true)}
        {pill('PGROUNDDOWN(va)', T.accent, true)}
        {pill('pages ≤ (MAXVA - va) / PGSIZE', T.accent, true)}
      </Row>
    ),
})

const QA = LAB2_SLIDES.find((s) => s.id === 'lab2-qa')!

export const LAB2_V2 = [
  TERMS,
  L2_OVERVIEW,
  PROBLEM,
  L2_REGIONS,
  L2_PPN,
  L2_WALKCODE,
  SV39,
  PTE,
  FREERAM_XV6,
  FREERAM_SOL,
  VMP_PROB,
  VMP_XV6,
  VMP_DFS,
  VMP_FLAG,
  VMP_VERIFY,
  PGA_PROB,
  PGA_XV6,
  PGA_SCAN,
  PGA_TLB,
  PGA_TEST,
  QA,
]
void C
