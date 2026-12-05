import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { extractFunctionFromSource } from '@/code/extract'
import { parseHash } from '@/deck/deckStore'
import { useDrawStore } from '@/draw/drawStore'
import { erasePartialStroke, snapPointWithShift, translateStroke } from '@/draw/geometry'
import { buildAccessMask, decodePte, splitSv39 } from '@/lib/xv6Math'

const RAW_DIR = path.resolve(__dirname, '../../src/content/raw')

function readRaw(rel: string): string {
  return fs.readFileSync(path.join(RAW_DIR, rel), 'utf8')
}

describe('extractFunctionFromSource', () => {
  it('extracts syscall() from kernel/syscall.c', () => {
    const res = extractFunctionFromSource(readRaw('kernel/syscall.c'), 'syscall')
    expect(res.code).toContain('syscall(void)')
    expect(res.code).toContain('num = p->trapframe->a7;')
    expect(res.code).toContain('(1U << num) & p->tracemask')
    expect(res.code.trimEnd().endsWith('}')).toBe(true)
  })

  it('extracts sys_pgaccess() from kernel/sysproc.c', () => {
    const res = extractFunctionFromSource(readRaw('kernel/sysproc.c'), 'sys_pgaccess')
    expect(res.code).toContain('sys_pgaccess(void)')
    expect(res.code).toContain('sfence_vma();')
    expect(res.code).toContain('(pages + 7) / 8')
    expect(res.code.trimEnd().endsWith('}')).toBe(true)
  })

  it('extracts vmprint_dfs() from kernel/vm.c', () => {
    const res = extractFunctionFromSource(readRaw('kernel/vm.c'), 'vmprint_dfs')
    expect(res.code).toContain('vmprint_dfs(pagetable_t pagetable, int depth)')
    expect(res.code).toContain('(pte & (PTE_R | PTE_W | PTE_X)) == 0')
    expect(res.code.trimEnd().endsWith('}')).toBe(true)
  })
})

describe('xv6Math Sv39 & pgaccess', () => {
  it('splits Sv39 TRAPFRAME virtual address into L2=255, L1=511, L0=510, off=0', () => {
    const maxva = 1n << 38n
    const trampoline = maxva - 4096n
    const trapframe = trampoline - 4096n
    expect(splitSv39(trapframe)).toEqual({ l2: 255, l1: 511, l0: 510, offset: 0 })
    expect(splitSv39(trampoline)).toEqual({ l2: 255, l1: 511, l0: 511, offset: 0 })
    expect(splitSv39(0x00001234n)).toEqual({ l2: 0, l1: 0, l0: 1, offset: 0x234 })
  })

  it('decodes real text leaf PTE 0x21fc841b from QEMU printpgtbl', () => {
    const decoded = decodePte(0x0000000021fc841bn)
    expect(decoded.pa).toBe(0x0000000087f21000n)
    expect(decoded.isLeaf).toBe(true)
    expect(decoded.flags).toMatchObject({ V: true, R: true, W: false, X: true, U: true })
  })

  it('builds pgaccess bitmask for pages 0, 2, 31 and full 64 pages', () => {
    expect(buildAccessMask([0, 2, 31])).toBe(0x80000005n)
    expect(buildAccessMask(Array.from({ length: 64 }, (_, i) => i))).toBe(0xffffffffffffffffn)
  })
})

describe('drawStore v2 studio actions', () => {
  it('supports undo/redo, live update, duplicate, whiteboard layer, and JSON export/import', () => {
    const store = useDrawStore.getState()
    const id = 'test-slide-unit'
    store.clearAllSlides()
    store.addStroke(id, {
      id: 's1',
      tool: 'rect',
      color: '#f08a59',
      width: 5,
      dash: 'dashed',
      fillOpacity: 0.16,
      points: [{ x: 10, y: 20 }, { x: 110, y: 120 }],
    })
    store.addStroke(id, {
      id: 's2',
      tool: 'callout',
      color: '#739fdf',
      width: 5,
      badgeNumber: 1,
      points: [{ x: 200, y: 200 }],
    })
    expect(useDrawStore.getState().strokesBySlide[id]?.length).toBe(2)
    expect(useDrawStore.getState().nextCallout).toBe(2)

    // Undo / redo
    useDrawStore.getState().undo(id)
    expect(useDrawStore.getState().strokesBySlide[id]?.map((s) => s.id)).toEqual(['s1'])
    useDrawStore.getState().redo(id)
    expect(useDrawStore.getState().strokesBySlide[id]?.map((s) => s.id)).toEqual(['s1', 's2'])

    // Live style update on selected object
    useDrawStore.getState().setSelectedId('s1')
    useDrawStore.getState().setColor('#9caf8f', id)
    expect(useDrawStore.getState().strokesBySlide[id]?.[0].color).toBe('#9caf8f')

    // Duplicate
    const dupId = useDrawStore.getState().duplicateStroke(id, 's1')
    expect(dupId).toBeTruthy()
    expect(useDrawStore.getState().strokesBySlide[id]?.length).toBe(3)

    // Independent whiteboard layer
    useDrawStore.getState().setBoardMode(id, 'grid')
    useDrawStore.getState().addStroke(id, {
      id: 'b1',
      tool: 'pen',
      color: '#f5f5f5',
      width: 4,
      points: [{ x: 10, y: 10 }, { x: 50, y: 50 }],
    })
    expect(useDrawStore.getState().boardStrokesBySlide[id]?.length).toBe(1)
    expect(useDrawStore.getState().strokesBySlide[id]?.length).toBe(3)

    // JSON export -> clear -> import
    const exported = useDrawStore.getState().exportAnnotationsJson()
    useDrawStore.getState().clearAllSlides()
    expect(useDrawStore.getState().strokesBySlide[id]).toBeUndefined()
    expect(useDrawStore.getState().importAnnotationsJson(exported)).toBe(true)
    expect(useDrawStore.getState().strokesBySlide[id]?.length).toBe(3)
    expect(useDrawStore.getState().boardStrokesBySlide[id]?.length).toBe(1)
  })

  it('geometry helpers: shift snap, translate, and partial eraser split stroke', () => {
    const snapped = snapPointWithShift({ x: 100, y: 100 }, { x: 180, y: 140 }, 'rect')
    expect(Math.abs(snapped.x - 100)).toBe(Math.abs(snapped.y - 100))

    const lineStroke = {
      id: 'p1',
      tool: 'pen' as const,
      color: '#f08a59',
      width: 4,
      points: [
        { x: 0, y: 0 },
        { x: 10, y: 0 },
        { x: 50, y: 0 },
        { x: 90, y: 0 },
        { x: 100, y: 0 },
      ],
    }
    const moved = translateStroke(lineStroke, 15, -5)
    expect(moved.points[0]).toEqual({ x: 15, y: -5 })

    const split = erasePartialStroke(lineStroke, 50, 0, 15)
    expect(split?.length).toBe(2)
  })
})

describe('parseHash', () => {
  const steps = () => 5
  it('parses main slide/step hashes and clamps out of bounds', () => {
    expect(parseHash('#/4/2', 47, steps)).toEqual({ slide: 3, step: 2, presenter: false })
    expect(parseHash('#/99/99', 47, steps)).toEqual({ slide: 46, step: 4, presenter: false })
    expect(parseHash('', 47, steps)).toEqual({ slide: 0, step: 0, presenter: false })
  })

  it('parses presenter route hashes', () => {
    expect(parseHash('#/presenter/12/3', 47, steps)).toEqual({
      slide: 11,
      step: 3,
      presenter: true,
    })
  })
})
