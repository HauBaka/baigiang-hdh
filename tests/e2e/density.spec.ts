import { expect, test } from '@playwright/test'

// Walks every slide/step. Fails on layout overflow; prints the densest steps (text > MAX_CHARS) as a report.
const MAX_CHARS = 700

test('no layout overflow on any slide step; report text density', async ({ page }) => {
  test.setTimeout(900000)
  await page.goto('/#/1/0')
  await page.waitForSelector('[data-stage="true"]')
  const counter = await page.locator('span.tabular-nums').last().innerText()
  const total = Number(counter.match(/\d+\s*\/\s*(\d+)/)![1])

  const overflow: string[] = []
  const dense: string[] = []

  for (let s = 1; s <= total; s++) {
    await page.goto(`/#/${s}/0`)
    await page.waitForTimeout(450)
    for (let guard = 0; guard < 24; guard++) {
      const hash = await page.evaluate(() => window.location.hash)
      const m = await page.evaluate(() => {
        const stage = document.querySelector('[data-stage="true"]') as HTMLElement
        const main = stage.querySelector('main') as HTMLElement | null
        const sr = stage.getBoundingClientRect()
        let outside = 0
        stage.querySelectorAll('main *:not(svg *)').forEach((el) => {
          const r = (el as HTMLElement).getBoundingClientRect()
          if (!r.width || !r.height || (r.bottom <= sr.bottom + 2 && r.right <= sr.right + 2)) return
          // skip anything clipped by an ancestor that scrolls or hides overflow
          for (let a = el.parentElement; a && a !== stage; a = a.parentElement) {
            const o = getComputedStyle(a)
            if (o.overflowX !== 'visible' || o.overflowY !== 'visible') return
          }
          outside++
        })
        const scroll = main ? main.scrollHeight - main.clientHeight : 0
        return { chars: (main?.innerText ?? '').length, outside, scroll }
      })
      if (m.outside > 0 || m.scroll > 12) overflow.push(`${hash} outside=${m.outside} scroll=${m.scroll}`)
      if (m.chars > MAX_CHARS) dense.push(`${hash} ${m.chars} chars`)
      await page.keyboard.press('ArrowRight')
      await page.waitForTimeout(450)
      const next = await page.evaluate(() => window.location.hash)
      if (!next.startsWith(`#/${s}/`) || next === hash) break
    }
  }

  console.log(`DENSE (> ${MAX_CHARS} chars): ${dense.length}\n${dense.slice(0, 25).join('\n')}`)
  console.log(`OVERFLOW: ${overflow.length}\n${overflow.join('\n')}`)
  expect(overflow).toEqual([])
})
