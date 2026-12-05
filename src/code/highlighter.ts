import { createHighlighter, type Highlighter, type ThemedToken, type ThemeRegistration } from 'shiki'

export type SupportedLang = 'c' | 'asm' | 'diff' | 'shellscript' | 'makefile'

const XV6_DARK_THEME: ThemeRegistration = {
  name: 'xv6-editorial-dark',
  type: 'dark',
  colors: {
    'editor.background': '#232736',
    'editor.foreground': '#f5f5f5',
  },
  tokenColors: [
    {
      scope: ['comment', 'punctuation.definition.comment'],
      settings: { foreground: '#949eb2', fontStyle: 'italic' },
    },
    {
      scope: ['keyword', 'storage.type', 'storage.modifier', 'keyword.control'],
      settings: { foreground: '#f08a59' },
    },
    {
      scope: ['entity.name.function', 'support.function', 'meta.function-call'],
      settings: { foreground: '#739fdf' },
    },
    {
      scope: ['entity.name.type', 'support.type', 'storage.type.built-in'],
      settings: { foreground: '#82a0c0' },
    },
    {
      scope: ['string', 'string.quoted'],
      settings: { foreground: '#9caf8f' },
    },
    {
      scope: ['constant.numeric', 'constant.language', 'constant.other'],
      settings: { foreground: '#e9c46a' },
    },
    {
      scope: ['meta.preprocessor', 'keyword.control.directive'],
      settings: { foreground: '#f08a59' },
    },
    {
      scope: ['markup.inserted', 'meta.diff.header.to-file'],
      settings: { foreground: '#9caf8f' },
    },
    {
      scope: ['markup.deleted', 'meta.diff.header.from-file'],
      settings: { foreground: '#e76f51' },
    },
    {
      scope: ['markup.changed', 'meta.diff.range'],
      settings: { foreground: '#739fdf' },
    },
    {
      scope: ['punctuation', 'keyword.operator'],
      settings: { foreground: '#bfc0c0' },
    },
  ],
}

let highlighterPromise: Promise<Highlighter> | null = null
const tokenCache = new Map<string, ThemedToken[][]>()

export function getHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: [XV6_DARK_THEME],
      langs: ['c', 'asm', 'diff', 'shellscript', 'makefile'],
    })
  }
  return highlighterPromise
}

export async function tokenizeCode(code: string, lang: SupportedLang): Promise<ThemedToken[][]> {
  const key = `${lang}::${code}`
  const cached = tokenCache.get(key)
  if (cached) return cached
  const hi = await getHighlighter()
  const { tokens } = hi.codeToTokens(code, {
    lang,
    theme: 'xv6-editorial-dark',
  })
  tokenCache.set(key, tokens)
  return tokens
}

export function guessLang(file?: string): SupportedLang {
  if (!file) return 'c'
  if (file.endsWith('.S') || file.endsWith('.s')) return 'asm'
  if (file.endsWith('.patch') || file.endsWith('.diff')) return 'diff'
  if (file.endsWith('Makefile')) return 'makefile'
  if (file.endsWith('.sh') || file.endsWith('.pl')) return 'shellscript'
  return 'c'
}
