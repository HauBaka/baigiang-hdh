// Measures every slide step at zoom 1 and writes the biggest zoom that fits all steps to src/viz/fitZoom.json.
// Usage: npm run build && npx vite preview --port 4181 &  node scripts/fit-zoom.mjs
import { chromium } from '@playwright/test'
import { writeFileSync } from 'node:fs'

const BASE = process.env.BASE ?? 'http://127.0.0.1:4181'
const MARGIN = 0.94, MAX = 2.0, MIN = 0.8
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
await p.goto(`${BASE}/?fit=1#/1/0`)
await p.waitForSelector('[data-stage="true"]')
const total = Number((await p.locator('span.tabular-nums').last().innerText()).match(/\d+\s*\/\s*(\d+)/)[1])
const fit = {}, stats = []
for (let s = 1; s <= total; s++) {
  await p.goto(`${BASE}/?fit=1#/${s}/0`)
  await p.waitForTimeout(500)
  for (let guard = 0; guard < 30; guard++) {
    const hash = await p.evaluate(() => location.hash)
    const m = await p.evaluate(() => {
      const box = document.querySelector('[data-fit-box]'), body = document.querySelector('[data-fit-body]')
      if (!box || !body) return null
      const cb = box.getBoundingClientRect(), nb = body.getBoundingClientRect()
      return { id: box.getAttribute('data-slide-id'), f: Math.min(cb.width / nb.width, cb.height / nb.height) }
    })
    if (m) fit[m.id] = Math.min(fit[m.id] ?? 9, m.f)
    await p.keyboard.press('ArrowRight')
    await p.waitForTimeout(350)
    const next = await p.evaluate(() => location.hash)
    if (!next.startsWith(`#/${s}/`) || next === hash) break
  }
}
const out = {}
for (const [id, f] of Object.entries(fit)) {
  const z = Math.max(MIN, Math.min(MAX, Math.floor(((f * MARGIN) / 0.05)) * 0.05))
  out[id] = Number(z.toFixed(2))
  stats.push(`${id} raw=${f.toFixed(2)} -> ${out[id]}`)
}
writeFileSync(new URL('../src/viz/fitZoom.json', import.meta.url), JSON.stringify(out, null, 1) + '\n')
console.log(stats.join('\n'))
await b.close()
