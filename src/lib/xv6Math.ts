// Pure bit-level helpers for RISC-V Sv39, PTE decoding, and Lab 0 / Lab 2 bitmasks.

export interface Sv39Parts {
  l2: number
  l1: number
  l0: number
  offset: number
}

export function splitSv39(va: bigint): Sv39Parts {
  const mask9 = 0x1ffn
  const mask12 = 0xfffn
  return {
    l2: Number((va >> 30n) & mask9),
    l1: Number((va >> 21n) & mask9),
    l0: Number((va >> 12n) & mask9),
    offset: Number(va & mask12),
  }
}

export interface PteDecoded {
  ppn: bigint
  pa: bigint
  flags: {
    V: boolean
    R: boolean
    W: boolean
    X: boolean
    U: boolean
    G: boolean
    A: boolean
    D: boolean
  }
  isLeaf: boolean
}

export function decodePte(pte: bigint): PteDecoded {
  const flags = {
    V: (pte & (1n << 0n)) !== 0n,
    R: (pte & (1n << 1n)) !== 0n,
    W: (pte & (1n << 2n)) !== 0n,
    X: (pte & (1n << 3n)) !== 0n,
    U: (pte & (1n << 4n)) !== 0n,
    G: (pte & (1n << 5n)) !== 0n,
    A: (pte & (1n << 6n)) !== 0n,
    D: (pte & (1n << 7n)) !== 0n,
  }
  const ppn = (pte >> 10n) & ((1n << 44n) - 1n)
  const pa = ppn << 12n
  const isLeaf = flags.R || flags.W || flags.X
  return { ppn, pa, flags, isLeaf }
}

export function buildAccessMask(accessedIndices: number[]): bigint {
  let mask = 0n
  for (const idx of accessedIndices) {
    if (idx >= 0 && idx < 64) {
      mask |= 1n << BigInt(idx)
    }
  }
  return mask
}

export function formatHex(val: bigint, digits = 16): string {
  return `0x${val.toString(16).padStart(digits, '0')}`
}
