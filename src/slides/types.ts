import type { FC } from 'react'

export type SlideSection = 'intro' | 'lab0' | 'lab1' | 'lab2' | 'outro' | 'appendix'

export type SlidePhase = 'problem' | 'xv6' | 'solution' | 'verify' | 'qa'

export interface SlideQA {
  q: string
  a: string
  tier?: 'basic' | 'oral'
}

export interface SlideDef {
  id: string
  section: SlideSection
  phase?: SlidePhase
  title: string
  steps: number
  stepLabels?: string[]
  notes: string[]
  qa?: SlideQA[]
  Component: FC<{ step: number }>
}

export const SECTION_LABELS: Record<SlideSection, string> = {
  intro: 'Mở đầu',
  lab0: 'Lab 0: trace',
  lab1: 'Lab 1: sysinfo',
  lab2: 'Lab 2: bộ nhớ',
  outro: 'Tổng kết',
  appendix: 'Phụ lục diff',
}

export const SECTION_ORDER: SlideSection[] = [
  'intro',
  'lab0',
  'lab1',
  'lab2',
  'outro',
  'appendix',
]

export const PHASE_META: Record<
  SlidePhase,
  { label: string; color: string; bg: string; border: string }
> = {
  problem: {
    label: 'BÀI TOÁN',
    color: '#e9c46a',
    bg: 'rgba(233, 196, 106, 0.12)',
    border: 'rgba(233, 196, 106, 0.45)',
  },
  xv6: {
    label: 'CÁCH XV6 GIẢI',
    color: '#739fdf',
    bg: 'rgba(115, 159, 223, 0.12)',
    border: 'rgba(115, 159, 223, 0.45)',
  },
  solution: {
    label: 'CÁCH MÌNH GIẢI',
    color: '#f08a59',
    bg: 'rgba(240, 138, 89, 0.14)',
    border: 'rgba(240, 138, 89, 0.5)',
  },
  verify: {
    label: 'KIỂM CHỨNG',
    color: '#9caf8f',
    bg: 'rgba(156, 175, 143, 0.12)',
    border: 'rgba(156, 175, 143, 0.45)',
  },
  qa: {
    label: 'VẤN ĐÁP',
    color: '#bfc0c0',
    bg: 'rgba(191, 192, 192, 0.10)',
    border: 'rgba(191, 192, 192, 0.35)',
  },
}
