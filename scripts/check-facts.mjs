// Cross-check numbers quoted in slides against the real outputs/patches. Prints PASS/FAIL per rule.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const rd = (p) => readFileSync(path.join(root, p), 'utf8')
const slides = Object.fromEntries(
  ['intro/IntroSlides', 'lab0/Lab0Slides', 'lab1/Lab1Slides', 'lab2/Lab2Slides', 'lab2/Lab2ExtraSlides', 'outro/OutroAppendixSlides'].map(
    (n) => [n.split('/')[1], rd(`src/slides/${n}.tsx`)],
  ),
)
const all = Object.values(slides).join('\n')
const out = (n) => rd(`src/content/outputs/${n}`)

let failed = 0
const check = (name, ok, detail = '') => {
  if (!ok) failed++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `  -> ${detail}`}`)
}

// sysinfotest: group count and total match the real output
for (const [file, deckKey] of [['sysinfotest_lab1.txt', 'Lab1Slides'], ['sysinfotest.txt', 'Lab2ExtraSlides']]) {
  const txt = out(file)
  const groups = (txt.match(/^Test \d+:/gm) || []).length
  const total = txt.match(/^(\d+)\/\1 PASS/m)?.[1]
  check(`${file}: slides quote ${groups} groups`, new RegExp(`${groups} nhóm`).test(slides[deckKey]), `no "${groups} nhóm" in ${deckKey}`)
  check(`${file}: slides quote ${total}/${total} PASS`, slides[deckKey].includes(`${total}/${total}`), `missing in ${deckKey}`)
}

// trace read byte counts
const reads = [...out('trace_read.txt').matchAll(/-> (\d+)/g)].map((m) => m[1])
check(`trace_read.txt: slides quote ${reads.join(', ')}`, reads.every((n) => slides.Lab0Slides.includes(n)), 'byte count missing in Lab0Slides')

// struct sysinfo size: Lab 1 slides must not use the Lab 2 size (34,960)
check('Lab 1 slides do not quote the Lab 2 struct size (34.960)', !/34[.,]960/.test(slides.Lab1Slides), '34.960 found in Lab1Slides')

// pgtbl output lacks leaf 509; some slide must explain why
const pg = out('printpgtbl.txt')
check('printpgtbl.txt lacks "..509" and a slide explains it', /\.\.509/.test(pg) || /\b509\b/.test(all), 'no slide mentions 509 (handout shows 509, 510, 511)')

// emoji ban
const emoji = /[\u{1F300}-\u{1FAFF}\u{2705}\u{274C}\u{2B50}\u{2728}]/u
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(path.join(d, f)).isDirectory() ? walk(path.join(d, f)) : [path.join(d, f)]))
const bad = walk(path.join(root, 'src')).filter((f) => /\.(tsx?|css|txt)$/.test(f) && emoji.test(readFileSync(f, 'utf8')))
check('no emoji in src', bad.length === 0, bad.join(', '))

console.log(failed ? `\n${failed} FAIL` : '\nall PASS')
process.exit(failed ? 1 : 0)
