import { toPng } from 'html-to-image'

export async function exportSlidePng(el: HTMLElement | null, filename: string): Promise<void> {
  if (!el) return
  try {
    const dataUrl = await toPng(el, {
      cacheBust: true,
      width: 1920,
      height: 1080,
      pixelRatio: 1,
      style: {
        transform: 'none',
        transformOrigin: 'top left',
      },
    })
    const a = document.createElement('a')
    a.download = `${filename}.png`
    a.href = dataUrl
    a.click()
  } catch (err) {
    console.error('[exportSlidePng] failed', err)
  }
}
