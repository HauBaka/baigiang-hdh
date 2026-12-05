// Dark editorial design tokens following diagram-design style-guide dark column.

export const T = {
  paper: '#2d3142',
  paper2: '#393e53',
  paper3: '#232736',
  ink: '#f5f5f5',
  inkStrong: '#111111',
  muted: '#bfc0c0',
  soft: '#949eb2',
  rule: 'rgba(245, 245, 245, 0.14)',
  ruleSolid: 'rgba(191, 192, 192, 0.28)',
  accent: '#f08a59',
  accentTint: 'rgba(240, 138, 89, 0.12)',
  link: '#739fdf',
  linkTint: 'rgba(115, 159, 223, 0.12)',
  sage: '#9caf8f',
  sageTint: 'rgba(156, 175, 143, 0.12)',
  dusty: '#82a0c0',
  yellow: '#e9c46a',
  red: '#e76f51',
  redTint: 'rgba(231, 111, 81, 0.14)',
} as const

export const FONT = {
  sans: "'Be Vietnam Pro', system-ui, sans-serif",
  serif: "'Newsreader', Georgia, serif",
  mono: "'Geist Mono', ui-monospace, monospace",
} as const

export type ArrowTone = 'muted' | 'accent' | 'link' | 'sage' | 'red'

export function toneColor(tone: ArrowTone): string {
  switch (tone) {
    case 'accent':
      return T.accent
    case 'link':
      return T.link
    case 'sage':
      return T.sage
    case 'red':
      return T.red
    default:
      return T.muted
  }
}

export function DiagramDefs({ prefix = 'dg' }: { prefix?: string }) {
  const markers: { id: string; fill: string }[] = [
    { id: `${prefix}-arrow-muted`, fill: T.muted },
    { id: `${prefix}-arrow-accent`, fill: T.accent },
    { id: `${prefix}-arrow-link`, fill: T.link },
    { id: `${prefix}-arrow-sage`, fill: T.sage },
    { id: `${prefix}-arrow-red`, fill: T.red },
  ]
  return (
    <defs>
      {markers.map((m) => (
        <marker
          key={m.id}
          id={m.id}
          markerWidth="9"
          markerHeight="7"
          refX="8"
          refY="3.5"
          orient="auto"
        >
          <polygon points="0 0, 9 3.5, 0 7" fill={m.fill} />
        </marker>
      ))}
      <marker
        id={`${prefix}-arrow-open`}
        markerWidth="9"
        markerHeight="7"
        refX="8"
        refY="3.5"
        orient="auto"
      >
        <polyline
          points="0 0.5, 8 3.5, 0 6.5"
          fill="none"
          stroke={T.muted}
          strokeWidth="1.4"
        />
      </marker>
    </defs>
  )
}
