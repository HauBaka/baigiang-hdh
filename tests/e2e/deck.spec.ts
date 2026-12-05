import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from '@playwright/test'

const SHOTS_DIR =
  '/home/haubaka/.gemini/antigravity-cli/brain/a35cc229-1424-40b3-af77-bee7c9648145/scratch/shots'

test.beforeAll(() => {
  fs.mkdirSync(SHOTS_DIR, { recursive: true })
})

test('walks all slides & steps: zero errors, zero highlight warnings, and code always paired with visuals', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('console', (msg) => {
    const txt = msg.text()
    if (msg.type() === 'error') errors.push(`console.error: ${txt}`)
    if (msg.type() === 'warning' && txt.includes('[CodePanel]')) {
      errors.push(`highlight warning: ${txt}`)
    }
  })
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`))

  await page.goto('/#/1/0')
  await page.waitForSelector('[data-stage="true"]')
  await page.waitForTimeout(300)

  const counterText = await page.locator('span.tabular-nums').last().innerText()
  const match = counterText.match(/\d+\s*\/\s*(\d+)/)
  expect(match).toBeTruthy()
  const totalSlides = Number(match![1])
  expect(totalSlides).toBeGreaterThanOrEqual(45)

  const keyShots = new Set([1, 2, 3, 4, 8, 12, 15, 17, 22, 23, 27, 28, 31, 34, 36, 39, 40, 43, 45])

  for (let s = 1; s <= totalSlides; s++) {
    await page.goto(`/#/${s}/0`)
    await page.waitForTimeout(160)

    // Enforce: every slide showing CodePanel/DiffViewer MUST have a visual diagram/animation pane beside it
    const codeCount = await page.locator('[data-stage="true"] [data-code-panel="true"]').count()
    if (codeCount > 0) {
      const visualCount = await page
        .locator('[data-stage="true"] main svg, [data-stage="true"] [data-visual-pane="true"]')
        .count()
      if (visualCount === 0) {
        errors.push(`slide ${s} has CodePanel without companion visual animation`)
      }
    }

    if (keyShots.has(s)) {
      await page.screenshot({
        path: path.join(SHOTS_DIR, `v2-slide-${String(s).padStart(2, '0')}-step0.png`),
      })
    }

    // Step through remaining steps on this slide
    for (let guard = 0; guard < 12; guard++) {
      const beforeHash = await page.evaluate(() => window.location.hash)
      await page.keyboard.press('ArrowRight')
      await page.waitForTimeout(110)
      const afterHash = await page.evaluate(() => window.location.hash)
      if (!afterHash.startsWith(`#/${s}/`)) break
      if (afterHash === beforeHash) break
    }

    if (keyShots.has(s)) {
      const curHash = await page.evaluate(() => window.location.hash)
      if (!curHash.startsWith(`#/${s}/`)) {
        await page.keyboard.press('ArrowLeft')
        await page.waitForTimeout(180)
      }
      await page.screenshot({
        path: path.join(SHOTS_DIR, `v2-slide-${String(s).padStart(2, '0')}-end.png`),
      })
    }
  }

  expect(errors).toEqual([])
})

test('StepPlayer lets presenter pick any checkpoint, advance one step and stop, or replay', async ({
  page,
}) => {
  await page.goto('/#/4/0')
  await page.waitForSelector('[data-step-player="true"]')

  // Click checkpoint button #3 directly (index 2)
  await page.locator('[data-step-btn="2"]').click()
  await page.waitForTimeout(200)
  expect(await page.evaluate(() => window.location.hash)).toBe('#/4/2')

  // Click "Chạy tiếp" -> advances exactly one checkpoint and pauses there
  await page.locator('[data-step-next="true"]').click()
  await page.waitForTimeout(350)
  expect(await page.evaluate(() => window.location.hash)).toBe('#/4/3')

  // Wait briefly to ensure it stays paused at checkpoint 3 (does not auto-advance)
  await page.waitForTimeout(450)
  expect(await page.evaluate(() => window.location.hash)).toBe('#/4/3')

  // Click "Chạy lại" -> stays on step 3 cleanly
  await page.locator('[data-step-replay="true"]').click()
  await page.waitForTimeout(200)
  expect(await page.evaluate(() => window.location.hash)).toBe('#/4/3')
})

test('persists advanced drawing tools (shapes, callout, select/move, whiteboard) across nav & reload', async ({
  page,
}) => {
  await page.goto('/#/4/0')
  await page.waitForSelector('[data-stage="true"]')
  await page.waitForTimeout(250)

  // Open drawing studio with D
  await page.keyboard.press('d')
  await page.waitForSelector('[data-draw-toolbar="true"]')
  await page.waitForSelector('[data-draw-inspector="true"]')

  const box = await page.locator('[data-draw-layer="true"]').boundingBox()
  expect(box).toBeTruthy()

  // 1. Switch to Rectangle (key 5), pick Dashed + Translucent fill, and draw
  await page.keyboard.press('5')
  await page.waitForTimeout(120)
  await page.getByRole('button', { name: 'Đứt' }).click()
  await page.getByRole('button', { name: 'Mờ nhẹ' }).click()
  await page.mouse.move(box!.x + box!.width * 0.22, box!.y + box!.height * 0.35)
  await page.mouse.down()
  await page.mouse.move(box!.x + box!.width * 0.42, box!.y + box!.height * 0.55, { steps: 8 })
  await page.mouse.up()
  await page.waitForTimeout(180)

  // 2. Switch to Callout badge (key 7) and place numbered badge with pointer arrow
  await page.keyboard.press('7')
  await page.waitForTimeout(120)
  await page.mouse.move(box!.x + box!.width * 0.55, box!.y + box!.height * 0.36)
  await page.mouse.down()
  await page.mouse.move(box!.x + box!.width * 0.46, box!.y + box!.height * 0.44, { steps: 6 })
  await page.mouse.up()
  await page.waitForTimeout(180)

  // Capture screenshot of upgraded Drawing Studio open with inspector & drawn shapes
  await page.screenshot({ path: path.join(SHOTS_DIR, 'v2-draw-studio.png') })

  const countBefore = await page.locator('[data-strokes-group] > *').count()
  expect(countBefore).toBe(2)

  // 3. Switch to Select (V), click the callout badge and drag it
  await page.keyboard.press('v')
  await page.waitForTimeout(100)
  await page.mouse.click(box!.x + box!.width * 0.55, box!.y + box!.height * 0.36)
  await page.waitForSelector('[data-selection-box="true"]')

  // 4. Toggle Whiteboard (W), draw a pen stroke on separate board layer, then switch back to slide
  await page.keyboard.press('w')
  await page.waitForSelector('[data-board-overlay="grid"]')
  await page.keyboard.press('1')
  await page.mouse.move(box!.x + box!.width * 0.3, box!.y + box!.height * 0.4)
  await page.mouse.down()
  await page.mouse.move(box!.x + box!.width * 0.5, box!.y + box!.height * 0.48, { steps: 6 })
  await page.mouse.up()
  await page.waitForTimeout(160)
  expect(await page.locator('[data-strokes-group] > *').count()).toBe(1)

  // Turn whiteboard off -> original 2 slide annotations are untouched
  await page.keyboard.press('w')
  await page.waitForTimeout(150)
  expect(await page.locator('[data-strokes-group] > *').count()).toBe(2)

  // Navigate to slide 8 and back to slide 4, then full page reload
  await page.goto('/#/8/0')
  await page.waitForTimeout(220)
  await page.goto('/#/4/0')
  await page.waitForTimeout(220)
  expect(await page.locator('[data-strokes-group] > *').count()).toBe(2)

  await page.reload()
  await page.waitForSelector('[data-stage="true"]')
  await page.waitForTimeout(450)
  expect(await page.locator('[data-strokes-group] > *').count()).toBe(2)
})

test('toggles NotesPanel and persists personal note across reload', async ({ page }) => {
  await page.goto('/#/4/0')
  await page.waitForSelector('[data-notes-toggle="true"]')
  await page.keyboard.press('n')
  await page.waitForSelector('[data-notes-drawer="true"]')

  const noteInput = page.locator('[data-personal-note="true"]')
  await noteInput.fill('Hỏi về lý do nạp số hiệu vào a7 trước ecall')
  await page.waitForTimeout(300)

  await noteInput.blur()
  await page.keyboard.press('n')
  await expect(page.locator('[data-notes-drawer="true"]')).toHaveCount(0)

  await page.reload()
  await page.waitForSelector('[data-notes-toggle="true"]')
  await page.keyboard.press('n')
  await page.waitForSelector('[data-notes-drawer="true"]')
  await page.waitForTimeout(300)
  await expect(page.locator('[data-personal-note="true"]')).toHaveValue(
    'Hỏi về lý do nạp số hiệu vào a7 trước ecall',
  )
})

test('synchronizes main deck and presenter view via BroadcastChannel', async ({ context }) => {
  const mainPage = await context.newPage()
  const presenterPage = await context.newPage()

  await mainPage.goto('/#/2/0')
  await mainPage.waitForSelector('[data-stage="true"]')

  await presenterPage.goto('/#/presenter/2/0')
  await presenterPage.waitForTimeout(300)

  await presenterPage.keyboard.press('Shift+ArrowRight')
  await mainPage.waitForTimeout(300)
  expect(await mainPage.evaluate(() => window.location.hash)).toBe('#/3/0')

  await mainPage.keyboard.press('Shift+ArrowRight')
  await presenterPage.waitForTimeout(300)
  expect(await presenterPage.evaluate(() => window.location.hash)).toBe('#/presenter/4/0')
})
