import { LAB1_CONTEXT_BRIDGE, OUTRO_LIFELINE, PRIMER_SLIDES } from './foundation/FoundationSlides'
import { INTRO_SLIDES } from './intro/IntroSlides'
import { LAB0_SLIDES } from './lab0/Lab0Slides'
import { LAB1_SLIDES } from './lab1/Lab1Slides'
import { LAB2_SLIDES } from './lab2/Lab2Slides'
import { APPENDIX_SLIDES, OUTRO_SLIDES } from './outro/OutroAppendixSlides'
import type { SlideDef } from './types'

function insertBefore(list: SlideDef[], id: string, items: SlideDef[]): SlideDef[] {
  const i = list.findIndex((s) => s.id === id)
  if (i < 0) throw new Error(`registry: slide "${id}" not found`)
  return [...list.slice(0, i), ...items, ...list.slice(i)]
}

export const SLIDES: SlideDef[] = [
  ...INTRO_SLIDES,
  ...PRIMER_SLIDES,
  ...LAB0_SLIDES,
  ...insertBefore(LAB1_SLIDES, 'lab1-qa', [LAB1_CONTEXT_BRIDGE]),
  ...LAB2_SLIDES,
  ...insertBefore(OUTRO_SLIDES, 'outro-heatmap', [OUTRO_LIFELINE]),
  ...APPENDIX_SLIDES,
]
