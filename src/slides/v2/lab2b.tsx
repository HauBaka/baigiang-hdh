// Lab 2 bổ sung: tổng quan quy trình, vùng nhớ của tiến trình, PPN/VPN, code walk().
import { motion } from 'motion/react'
import { T } from '@/diagram/tokens'
import { alpha, Arrow, Cells, Chip, CodeBox, Col, KIND, Row, slide, Struct } from '@/viz/kit'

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
const FLOW = [
  ['1. Đọc nền', 'memlayout.h, vm.c, kalloc.c (chương 3)'],
  ['2. Task 1', 'free_ram: đếm trang trong kmem.freelist'],
  ['3. Task 2', 'vmprint: duyệt cây bảng trang, cờ printPgtb'],
  ['4. Task 3', 'pgaccess: đọc và xóa PTE_A, sfence_vma'],
  ['5. Kiểm thử', 'sysinfotest (40), pgaccesstest (20)'],
]
export const L2_OVERVIEW = slide({
  id: 'lab2-overview',
  section: 'lab2',
  phase: 'problem',
  title: 'Lab 2: đề yêu cầu gì và nhóm làm theo thứ tự nào',
  zoom: 1.2,
  labels: ['1. Đề có ba phần', '2. Năm bước của nhóm', '3. Một chuỗi kiến thức'],
  say: [
    'Đề có ba phần: thêm free_ram vào sysinfo (2 điểm), in bảng trang (4 điểm), phát hiện trang đã truy cập (4 điểm). Trước khi làm, đề bảo đọc ba file nền.',
    'Nhóm đọc nền trước, rồi làm lần lượt ba task, cuối cùng kiểm thử.',
    'Ba task dùng chung một chuỗi: PPN và PTE, rồi walk() đi bảng trang, rồi mới tới free_ram, vmprint, pgaccess.',
  ],
  notes: [
    'Hint của đề cho Task 2: xem exec ở kernel/sysfile.c và exec.c; walk() và freewalk() trong vm.c; vmprint đặt trong vm.c, gọi trong exec.c trước return argc; dùng macro cuối riscv.h; khai báo trong defs.h; in bằng %p.',
    'Hint cho Task 3: pgaccess_test() trong pgtbltest.c; sys_pgaccess() ở sysproc.c; argaddr, argint; đệm tạm trong kernel rồi copyout; có thể đặt giới hạn số trang; walk(); tự định nghĩa PTE_A; kiểm soát việc đặt và xóa PTE_A.',
  ],
  body: (s) =>
    s === 0 ? (
      <Row gap={22} className="items-stretch">
        <Struct kind="mem" name="Task 1 · 2 điểm" w={300}><p className="text-[17px]">sysinfo thêm free_ram: số byte RAM trống</p></Struct>
        <Struct kind="pt" name="Task 2 · 4 điểm" w={300}><p className="text-[17px]">vmprint: in cây bảng trang, giải thích từng lá</p></Struct>
        <Struct kind="array" name="Task 3 · 4 điểm" w={300}><p className="text-[17px]">pgaccess: trang nào vừa được dùng</p></Struct>
      </Row>
    ) : s === 1 ? (
      <Col gap={8}>
        {FLOW.map(([a, b], i) => (
          <motion.div
            key={a}
            className="mono flex w-[780px] items-center gap-4 rounded-[8px] border px-4 py-[8px] text-[17px]"
            style={{ borderColor: alpha(i === 0 ? T.accent : PT, 0.5), background: alpha(i === 0 ? T.accent : PT, i === 0 ? 0.18 : 0.07) }}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.07 }}
          >
            <b className="w-[160px]" style={{ color: i === 0 ? T.accent : T.ink }}>{a}</b>
            <span style={{ color: T.muted }}>{b}</span>
          </motion.div>
        ))}
      </Col>
    ) : (
      <Row gap={12}>
        {pill('PPN, PTE', PT, true)}
        <Arrow why="PTE giữ PPN" tone={T.accent} active len={80} />
        {pill('walk()', PT, true)}
        <Arrow why="đi tới PTE lá" tone={T.accent} active len={90} />
        {pill('free_ram · vmprint · pgaccess', T.accent, true)}
      </Row>
    ),
})

/* ------------------------------------------------------------------ */
const REGIONS: { name: string; flags: string; tone: string; line: number | null }[] = [
  { name: 'TRAMPOLINE · TRAPFRAME', flags: 'R X · R W   (không U)', tone: T.red, line: null },
  { name: 'heap  ↑ lớn dần (sbrk)', flags: 'R W U', tone: '#e6a35a', line: 4 },
  { name: 'stack  ↓ (1 trang)', flags: 'R W U', tone: T.link, line: 3 },
  { name: 'trang canh (guard)', flags: 'R W   (không U)', tone: T.muted, line: null },
  { name: '.bss  (global = 0)', flags: 'R W U', tone: '#a98fe0', line: 1 },
  { name: '.data  (global có giá trị đầu)', flags: 'R W U', tone: T.sage, line: 0 },
  { name: '.text  (mã lệnh)', flags: 'R X U', tone: T.accent, line: 2 },
]
// bước (0..6) → chỉ số hàng REGIONS
const STEP_ROW = [6, 5, 4, 3, 2, 1, 0]
const C_LINES = [
  'int counter = 5;',
  'int total;',
  'int main(void) {',
  '  int x = 1;',
  '  char *p = malloc(100);',
  '}',
]
// dòng code nổi bật theo bước
const STEP_LINE: (number[] | null)[] = [[2], [0], [1], null, [3], [4], null]
export const L2_REGIONS = slide({
  id: 'lab2-regions',
  section: 'lab2',
  phase: 'xv6',
  title: 'Các vùng nhớ của một tiến trình và vì sao tách riêng',
  zoom: 1.15,
  labels: ['1. .text', '2. .data', '3. .bss', '4. Trang canh', '5. Stack', '6. Heap', '7. Trapframe, trampoline'],
  say: [
    '.text là mã lệnh. Cờ R X U, không có W: chương trình không thể tự sửa mã của mình. Đây là lá L0[0] khi vmprint (cờ 0x1b).',
    '.data là biến toàn cục có giá trị đầu, như counter = 5. Giá trị đã nằm sẵn trong file ELF. R W U nhưng không X: dữ liệu không chạy được như mã.',
    '.bss là biến toàn cục không khởi tạo, như total. ELF chỉ ghi kích thước, kernel cấp trang toàn số 0. Vì thế file chương trình nhỏ hơn.',
    'Trang canh: có PTE nhưng thiếu cờ U. Stack tràn xuống đây thì CPU báo lỗi thay vì lặng lẽ ghi đè data. exec dùng uvmclear tạo ra nó.',
    'Stack giữ biến cục bộ, tham số, địa chỉ trả về. Vào hàm thì sp giảm, thoát thì tăng. xv6 chỉ cấp một trang 4 KB cho stack.',
    'Heap cho cấp phát động: malloc gọi sbrk để tăng p->sz. Nó nằm trên stack và lớn dần lên cao.',
    'Sát MAXVA có TRAPFRAME (lưu thanh ghi lúc vào nhân, Lab 0) và TRAMPOLINE (mã vào nhân). Không có cờ U nên chương trình user không chạm được.',
  ],
  notes: [
    'Mỗi vùng khác nhau ở quyền truy cập và cách lớn lên, nên được tách trang và gán cờ PTE riêng. W^X: không vùng nào vừa ghi được vừa chạy được.',
    'Trong printpgtbl echo hi: lá 0 là text (0x1b), lá 1 là data+bss (0x17), lá 2 là guard (0x07 không U), lá 3 là stack (0x17). Hai lá cao 510 và 511 là TRAPFRAME và TRAMPOLINE.',
    'xv6 gộp .bss chung trang với .data khi nạp ELF (cùng một segment với memsz lớn hơn filesz).',
  ],
  body: (s) => {
    const hotRow = STEP_ROW[s]
    const hotLines = STEP_LINE[s]
    return (
      <Row gap={34} className="items-center">
        <div className="flex flex-col gap-[5px]">
          <span className="mono text-[13px]" style={{ color: T.soft }}>MAXVA ↑ địa chỉ cao</span>
          {REGIONS.map((r, i) => (
            <motion.div
              key={r.name}
              className="mono flex w-[400px] items-center justify-between rounded-[7px] border px-3 py-[10px] text-[15px]"
              animate={{ backgroundColor: alpha(r.tone, i === hotRow ? 0.38 : 0.08), borderColor: alpha(r.tone, i === hotRow ? 1 : 0.35), scale: i === hotRow ? 1.04 : 1 }}
              transition={{ duration: 0.3 }}
            >
              <b>{r.name}</b>
              <span style={{ color: T.muted }}>{r.flags}</span>
            </motion.div>
          ))}
          <span className="mono text-[13px]" style={{ color: T.soft }}>0 ↓ địa chỉ thấp</span>
        </div>
        <CodeBox
          title="user/prog.c (ví dụ)"
          zone="user"
          w={400}
          lines={C_LINES.map((t, i) => ({
            t,
            note: [' → .data', ' → .bss', ' → .text', ' → stack', ' → heap', ''][i],
          }))}
          hot={hotLines ?? []}
        />
      </Row>
    )
  },
})

/* ------------------------------------------------------------------ */
export const L2_PPN = slide({
  id: 'lab2-ppn',
  section: 'lab2',
  phase: 'xv6',
  title: 'PPN là gì: số thứ tự của khung RAM',
  zoom: 1.2,
  labels: ['1. RAM chia thành khung', '2. PA = PPN x 4096', '3. VPN đổi thành PPN', '4. PTE giữ PPN'],
  say: [
    'RAM được chia thành các khung 4 KB liền nhau và đánh số. Số thứ tự của khung là PPN, Physical Page Number.',
    'Địa chỉ vật lý đầu khung bằng PPN nhân 4096, tức dịch trái 12 bit. Khung số 0x87f0a bắt đầu ở 0x87f0a000.',
    'VA cũng tách thành VPN (số trang ảo, 3 chỉ số 9 bit) và offset 12 bit. Bảng trang đổi VPN thành PPN. Offset giữ nguyên.',
    'PTE chứa PPN ở bit 10 đến 53, 10 bit thấp là cờ. pte 0x21fc2801: dịch phải 10 ra 0x87f0a, rồi dịch trái 12 ra 0x87f0a000.',
  ],
  notes: [
    'PPN 44 bit + offset 12 bit = địa chỉ vật lý 56 bit của RISC-V. PTE để 10 bit thấp cho cờ (8 cờ V R W X U G A D + 2 bit RSW), vì vậy PPN bắt đầu ở bit 10 thay vì 12.',
    'Macro: PA2PTE(pa) = ((pa >> 12) << 10); PTE2PA(pte) = ((pte >> 10) << 12) trong kernel/riscv.h.',
    'Kiểm tra: 0x87f0a << 10 = 0x21fc2800, cộng cờ V = 0x01 ra 0x21fc2801.',
  ],
  body: (s) => {
    if (s === 0)
      return (
        <Col gap={14}>
          <Struct kind="mem" name="RAM · các khung 4 KB">
            <Cells items={['', '', '', '', '']} cw={120} ch={44} labels={['PPN 0x87f09', 'PPN 0x87f0a', 'PPN 0x87f0b', 'PPN 0x87f0c', '…']} hot={[1]} size={13} />
          </Struct>
        </Col>
      )
    if (s === 1)
      return (
        <Row gap={18}>
          {pill('PPN 0x87f0a', PT, true)}
          <Arrow why="x 4096 (dịch trái 12 bit)" tone={T.accent} active len={170} />
          {pill('PA 0x87f0a000', T.accent, true)}
        </Row>
      )
    if (s === 2)
      return (
        <Col gap={16}>
          <Row gap={16}>
            <Struct kind="array" name="VA"><div className="mono text-[17px]">VPN (27 bit)  |  offset (12 bit)</div></Struct>
            <Arrow why="bảng trang" tone={T.accent} active len={110} />
            <Struct kind="array" name="PA"><div className="mono text-[17px]">PPN (44 bit)  |  offset (12 bit)</div></Struct>
          </Row>
          <Chip tone={PT}>chỉ phần số trang đổi, offset giữ nguyên</Chip>
        </Col>
      )
    return (
      <Col gap={14}>
        <Struct kind="pt" name="pte = 0x21fc2801">
          <div className="mono text-[18px] leading-relaxed">
            cờ (bit 0..9) = <b style={{ color: T.accent }}>0x001</b> (V)
            <br />
            PPN (bit 10..53) = <b style={{ color: T.accent }}>0x87f0a</b>
          </div>
        </Struct>
        <Row gap={14}>
          {pill('pte >> 10 = 0x87f0a', PT, true)}
          {pill('<< 12 = 0x87f0a000', T.accent, true)}
        </Row>
      </Col>
    )
  },
})

/* ------------------------------------------------------------------ */
const WALK_CODE = [
  { t: 'pte_t *walk(pagetable_t pagetable, uint64 va, int alloc) {' },
  { t: '  for (int level = 2; level > 0; level--) {' },
  { t: '    pte_t *pte = &pagetable[PX(level, va)];', note: '9 bit chỉ số' },
  { t: '    if (*pte & PTE_V) {' },
  { t: '      pagetable = (pagetable_t)PTE2PA(*pte);', note: 'xuống bảng con' },
  { t: '    } else {' },
  { t: '      if (!alloc || (pagetable = kalloc()) == 0) return 0;', note: 'chưa có bảng' },
  { t: '    }' },
  { t: '  }' },
  { t: '  return &pagetable[PX(0, va)];', note: 'PTE lá' },
  { t: '}' },
]
const WALK_STEP = [
  { hot: [0], lvl: 'bắt đầu', idx: '-', tab: 'bảng gốc (satp)' },
  { hot: [1, 2, 3, 4], lvl: 'level 2', idx: 'PX(2, va) = 255', tab: '→ bảng tầng 1 (0x87f1d000)' },
  { hot: [1, 2, 3, 4], lvl: 'level 1', idx: 'PX(1, va) = 511', tab: '→ bảng tầng 0 (0x87f1f000)' },
  { hot: [9], lvl: 'ra khỏi vòng lặp', idx: 'PX(0, va) = 510', tab: 'trả địa chỉ PTE lá' },
  { hot: [5, 6], lvl: 'PTE_V = 0', idx: '-', tab: 'alloc = 0: trả 0' },
]
export const L2_WALKCODE = slide({
  id: 'lab2-walk-code',
  section: 'lab2',
  phase: 'xv6',
  title: 'xv6 có sẵn: walk() từng dòng (kernel/vm.c)',
  zoom: 1.1,
  labels: ['1. Vào walk', '2. Level 2', '3. Level 1', '4. Trả PTE lá', '5. Khi thiếu bảng con'],
  say: [
    'walk nhận bảng gốc, địa chỉ ảo va và cờ alloc. Ví dụ dùng va = 0x3fffffe000 của TRAPFRAME.',
    'Level 2: PX(2, va) lấy 9 bit cao nhất, bằng 255. PTE hợp lệ thì PTE2PA cho địa chỉ bảng tầng 1.',
    'Level 1: PX(1, va) = 511, tương tự, xuống bảng tầng 0.',
    'Ra khỏi vòng lặp, trả về địa chỉ của PTE lá số 510. Chú ý: walk trả con trỏ tới PTE, không phải địa chỉ vật lý.',
    'Nếu gặp PTE_V = 0: alloc = 0 trả 0, alloc = 1 thì kalloc một bảng mới. pgaccess gọi với alloc = 0 để chỉ tra cứu.',
  ],
  notes: ['Vòng lặp chỉ chạy level 2 và 1; tầng 0 xử lý ở câu return vì đó là PTE lá chứ không dẫn tới bảng khác.'],
  body: (s) => (
    <Row gap={28} className="items-start">
      <CodeBox title="kernel/vm.c" zone="kernel" w={700} lines={WALK_CODE} hot={WALK_STEP[s].hot} />
      <Struct kind="pt" name="trạng thái" w={330}>
        <div className="mono flex flex-col gap-2 text-[16px]">
          <span>{WALK_STEP[s].lvl}</span>
          <span style={{ color: T.accent }}>{WALK_STEP[s].idx}</span>
          <span style={{ color: T.muted }}>{WALK_STEP[s].tab}</span>
        </div>
      </Struct>
    </Row>
  ),
})

export const LAB2_EXTRA_V2 = { L2_OVERVIEW, L2_REGIONS, L2_PPN, L2_WALKCODE }
