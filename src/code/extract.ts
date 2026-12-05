const RAW_MODULES = import.meta.glob<string>('/src/content/raw/**', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const OUTPUT_MODULES = import.meta.glob<string>('/src/content/outputs/*.txt', {
  query: '?raw',
  import: 'default',
  eager: true,
})

export function getFile(relPath: string): string {
  const clean = relPath.replace(/^\/+/, '')
  const key = `/src/content/raw/${clean}`
  const content = RAW_MODULES[key]
  if (content === undefined) {
    throw new Error(`[extract] raw file not found: ${relPath} (looked up ${key})`)
  }
  return content
}

export function getOutput(name: string): string {
  const clean = name.replace(/^\/+/, '')
  const key = `/src/content/outputs/${clean}`
  const content = OUTPUT_MODULES[key]
  if (content === undefined) {
    return `[output ${clean} chưa được chụp]`
  }
  return content.trimEnd()
}

export interface CodeSlice {
  code: string
  startLine: number
}

function stripLineComments(line: string, state: { inBlock: boolean }): string {
  let out = ''
  let inStr: string | null = null
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    const next = line[i + 1]
    if (state.inBlock) {
      if (ch === '*' && next === '/') {
        state.inBlock = false
        i++
      }
      continue
    }
    if (inStr) {
      if (ch === '\\') {
        i++
        continue
      }
      if (ch === inStr) inStr = null
      continue
    }
    if (ch === '/' && next === '/') break
    if (ch === '/' && next === '*') {
      state.inBlock = true
      i++
      continue
    }
    if (ch === '"' || ch === "'") {
      inStr = ch
      continue
    }
    out += ch
  }
  return out
}

export function extractFunctionFromSource(source: string, fnName: string): CodeSlice {
  const lines = source.split('\n')
  const escaped = fnName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  // Match xv6 style: either `fnName(` at start of line, or `type fnName(` on one line, excluding calls/prototypes
  const startOfLineRe = new RegExp(`^${escaped}\\s*\\(`)
  const inlineDefRe = new RegExp(`^(?:static\\s+)?(?:inline\\s+)?[a-zA-Z_][\\w\\s*]*\\b${escaped}\\s*\\(`)

  let defLine = -1
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (!startOfLineRe.test(line) && !inlineDefRe.test(line)) continue
    // Verify it is followed by `{` before `;`
    let hasBody = false
    for (let j = i; j < Math.min(lines.length, i + 6); j++) {
      const cleaned = lines[j].replace(/\/\/.*$/, '')
      const semi = cleaned.indexOf(';')
      const brace = cleaned.indexOf('{')
      if (brace !== -1 && (semi === -1 || brace < semi)) {
        hasBody = true
        break
      }
      if (semi !== -1) break
    }
    if (hasBody) {
      defLine = i
      break
    }
  }

  if (defLine === -1) {
    throw new Error(`[extract] function "${fnName}" not found`)
  }

  // Include return type line directly above in xv6 K&R style (e.g., `void\nsyscall(void)`)
  let startIdx = defLine
  if (
    startOfLineRe.test(lines[defLine]) &&
    defLine > 0 &&
    /^(?:static\s+)?(?:inline\s+)?(?:struct\s+\w+\s*\*?|[a-zA-Z_]\w*(?:\s+\w+)*\s*\*?)\s*$/.test(
      lines[defLine - 1].trim(),
    )
  ) {
    startIdx = defLine - 1
  }

  let depth = 0
  let seenOpen = false
  let endIdx = startIdx
  const commentState = { inBlock: false }

  for (let i = startIdx; i < lines.length; i++) {
    const clean = stripLineComments(lines[i], commentState)
    for (const ch of clean) {
      if (ch === '{') {
        depth++
        seenOpen = true
      } else if (ch === '}') {
        depth--
      }
    }
    endIdx = i
    if (seenOpen && depth === 0) break
  }

  return {
    code: lines.slice(startIdx, endIdx + 1).join('\n'),
    startLine: startIdx + 1,
  }
}

export function getFunction(relPath: string, fnName: string): CodeSlice {
  return extractFunctionFromSource(getFile(relPath), fnName)
}

export function extractRangeFromSource(
  source: string,
  startSubstr: string,
  endSubstr?: string,
  maxLines = 40,
): CodeSlice {
  const lines = source.split('\n')
  const startIdx = lines.findIndex((l) => l.includes(startSubstr))
  if (startIdx === -1) {
    throw new Error(`[extract] start marker "${startSubstr}" not found`)
  }
  let endIdx = Math.min(lines.length - 1, startIdx + maxLines - 1)
  if (endSubstr) {
    const found = lines.findIndex((l, idx) => idx >= startIdx && l.includes(endSubstr))
    if (found !== -1) endIdx = found
  }
  return {
    code: lines.slice(startIdx, endIdx + 1).join('\n'),
    startLine: startIdx + 1,
  }
}

export function getRange(
  relPath: string,
  startSubstr: string,
  endSubstr?: string,
  maxLines = 40,
): CodeSlice {
  return extractRangeFromSource(getFile(relPath), startSubstr, endSubstr, maxLines)
}
