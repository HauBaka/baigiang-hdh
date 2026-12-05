import { INTRO_SLIDES } from './intro/IntroSlides'
import { LAB0_SLIDES } from './lab0/Lab0Slides'
import { LAB1_SLIDES } from './lab1/Lab1Slides'
import { LAB2_SLIDES } from './lab2/Lab2Slides'
import { APPENDIX_SLIDES, OUTRO_SLIDES } from './outro/OutroAppendixSlides'
import type { SlideDef } from './types'

export const SLIDES: SlideDef[] = [
  ...INTRO_SLIDES,
  ...LAB0_SLIDES,
  ...LAB1_SLIDES,
  ...LAB2_SLIDES,
  ...OUTRO_SLIDES,
  ...APPENDIX_SLIDES,
]
