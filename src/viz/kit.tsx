// Visual kit: every structure type has ONE colour + ONE logo + a name tab at top-left,
// and every arrow must carry a `why` label. Slides compose these; they do not draw ad-hoc SVG.
import fitZoomJson from './fitZoom.json'
const FIT_ZOOM = fitZoomJson as Record<string, number>
import {
  Binary,
  Box,
  Cog,
  Cpu,
  Files,
  HardDrive,
  Layers,
  Lock,
  MemoryStick,
  SquareTerminal,
  Table2,
  User,
  type LucideIcon,
} from 'lucide-react'
import { motion, AnimatePresence } from 'motion/react'
import type { CSSProperties, FC, ReactNode } from 'react'
import { SlideFrame } from '@/deck/SlideFrame'
import { FONT, T } from '@/diagram/tokens'
import type { SlideDef, SlidePhase, SlideQA, SlideSection } from '@/slides/types'

/* ------------------------------------------------------------------ */
/* Brand per structure kind                                            */
/* ------------------------------------------------------------------ */
export type Kind =
  | 'proc'
  | 'mem'
  | 'pt'
  | 'array'
  | 'file'
  | 'reg'
  | 'ufn'
  | 'kfn'
  | 'term'
  | 'cpu'
  | 'lock'
  | 'disk'

export const KIND: Record<Kind, { c: string; Icon: LucideIcon; what: string }> = {
  proc: { c: '#f08a59', Icon: Box, what: 'Tiến trình' },
  mem: { c: '#739fdf', Icon: MemoryStick, what: 'Bộ nhớ' },
  pt: { c: '#b69cf2', Icon: Layers, what: 'Bảng trang' },
  array: { c: '#e9c46a', Icon: Table2, what: 'Mảng' },
  file: { c: '#8fc98a', Icon: Files, what: 'Tập tin' },
  reg: { c: '#4fc4bd', Icon: Binary, what: 'Thanh ghi' },
  ufn: { c: '#6cc3f0', Icon: User, what: 'Hàm user' },
  kfn: { c: '#e88fb0', Icon: Cog, what: 'Hàm nhân' },
  term: { c: '#d9d9d9', Icon: SquareTerminal, what: 'Màn hình' },
  cpu: { c: '#c9a66b', Icon: Cpu, what: 'CPU' },
  lock: { c: '#e0b84f', Icon: Lock, what: 'Khóa' },
  disk: { c: '#9aa7bd', Icon: HardDrive, what: 'Đĩa' },
}

export const alpha = (hex: string, a: number) =>
  hex + Math.round(a * 255).toString(16).padStart(2, '0')

/** Small round-corner logo for a kind. */
export function Logo({ kind, size = 24 }: { kind: Kind; size?: number }) {
  const { c, Icon } = KIND[kind]
  return (
    <span
      className="grid shrink-0 place-items-center rounded-[6px]"
      style={{ width: size, height: size, background: c }}
    >
      <Icon size={size * 0.62} color={T.inkStrong} strokeWidth={2.4} />
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Reveal / layout helpers                                             */
/* ------------------------------------------------------------------ */
export function Reveal({
  when = true,
  delay = 0,
  y = 10,
  children,
  className,
  style,
}: {
  when?: boolean
  delay?: number
  y?: number
  children: ReactNode
  className?: string
  style?: CSSProperties
}) {
  return (
    <motion.div
      className={className}
      style={{ pointerEvents: when ? undefined : 'none', ...style }}
      initial={{ opacity: 0, y }}
      animate={{ opacity: when ? 1 : 0, y: when ? 0 : y }}
      transition={{ duration: 0.35, delay: when ? delay : 0, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export const Row = ({
  children,
  gap = 28,
  className = '',
  style,
}: {
  children: ReactNode
  gap?: number
  className?: string
  style?: CSSProperties
}) => (
  <div className={`flex items-center justify-center ${className}`} style={{ gap, ...style }}>
    {children}
  </div>
)

export const Col = ({
  children,
  gap = 20,
  className = '',
  style,
}: {
  children: ReactNode
  gap?: number
  className?: string
  style?: CSSProperties
}) => (
  <div className={`flex flex-col items-center justify-center ${className}`} style={{ gap, ...style }}>
    {children}
  </div>
)

/** Inline mono code. */
export const C = ({ children, tone }: { children: ReactNode; tone?: string }) => (
  <code
    className="mono rounded-[4px] px-1.5 py-[1px] text-[0.92em]"
    style={{ background: 'rgba(245,245,245,0.08)', color: tone ?? T.ink }}
  >
    {children}
  </code>
)

export function Chip({ children, tone = T.muted }: { children: ReactNode; tone?: string }) {
  return (
    <span
      className="mono inline-flex items-center rounded-[5px] border px-2 py-[2px] text-[13px] font-semibold"
      style={{ color: tone, borderColor: alpha(tone, 0.5), background: alpha(tone, 0.1) }}
    >
      {children}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Struct: the one frame for every thing (proc, memory, array, file…)  */
/* ------------------------------------------------------------------ */
type Frame = 'card' | 'window' | 'doc' | 'can' | 'chip' | 'pill' | 'bar' | 'table' | 'strip' | 'brackets'
/** One distinct silhouette per kind, so a reader recognises the thing before reading its name. */
export const FRAME: Record<Kind, Frame> = {
  proc: 'card', // record card with header band
  term: 'window', // window chrome with 3 dots
  file: 'doc', // sheet with folded corner
  disk: 'can', // cylinder
  cpu: 'chip', // square chip with pins
  ufn: 'pill', // rounded pill
  lock: 'pill',
  kfn: 'bar', // code block with thick left stripe
  mem: 'bar',
  pt: 'table', // ruled table, double border
  array: 'strip', // open strip, label above
  reg: 'brackets', // [ ... ]
}

function Head({ kind, name, band = false }: { kind: Kind; name: string; band?: boolean }) {
  const { c } = KIND[kind]
  return (
    <div
      className={`flex items-center gap-2 ${band ? 'px-3 py-1.5' : 'mb-2'}`}
      style={band ? { background: alpha(c, 0.28), borderBottom: `1.5px solid ${c}` } : undefined}
    >
      <Logo kind={kind} size={band ? 24 : 22} />
      <span className="mono text-[14px] font-semibold tracking-[0.02em]" style={{ color: c }}>
        {name}
      </span>
    </div>
  )
}

export function Struct({
  kind,
  name,
  children,
  w,
  h,
  hot = false,
  fade = false,
  className = '',
  style,
  pad = true,
}: {
  kind: Kind
  name: string
  children?: ReactNode
  w?: number | string
  h?: number | string
  hot?: boolean
  fade?: boolean
  className?: string
  style?: CSSProperties
  pad?: boolean
}) {
  const { c } = KIND[kind]
  const f = FRAME[kind]
  const glow = hot ? `0 0 0 3px ${alpha(c, 0.25)}` : undefined
  const bd = alpha(c, hot ? 1 : 0.6)
  const bg = alpha(c, hot ? 0.16 : 0.07)
  const P = pad ? 'px-4 pb-3.5 pt-3' : ''
  const wrap = (inner: ReactNode, extra: CSSProperties = {}, cls = '') => (
    <motion.div
      className={`relative ${cls} ${className}`}
      style={{ width: w, minHeight: h, ...extra, ...style }}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: fade ? 0.35 : 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {inner}
    </motion.div>
  )

  switch (f) {
    case 'card':
      return wrap(
        <>
          <Head kind={kind} name={name} band />
          <div className={P}>{children}</div>
        </>,
        { border: `1.5px solid ${bd}`, background: bg, boxShadow: glow, borderRadius: 12, overflow: 'hidden' },
      )
    case 'window':
      return wrap(
        <>
          <div
            className="flex items-center gap-1.5 px-3 py-1.5"
            style={{ background: '#15171f', borderBottom: `1px solid ${T.ruleSolid}` }}
          >
            {['#e76f51', '#e9c46a', '#8fc98a'].map((d) => (
              <span key={d} className="size-[10px] rounded-full" style={{ background: d }} />
            ))}
            <span className="mono ml-2 text-[13px]" style={{ color: c }}>
              {name}
            </span>
            <span className="ml-auto">
              <Logo kind={kind} size={20} />
            </span>
          </div>
          <div className={P}>{children}</div>
        </>,
        { border: `1.5px solid ${hot ? c : T.ruleSolid}`, background: '#0f1119', boxShadow: glow, borderRadius: 8, overflow: 'hidden' },
      )
    case 'doc':
      return wrap(
        <>
          <span
            className="absolute top-0 right-0 size-[26px]"
            style={{ background: `linear-gradient(225deg, ${T.paper} 50%, ${alpha(c, 0.75)} 50%)`, borderBottomLeftRadius: 4 }}
          />
          <div className={P}>
            <Head kind={kind} name={name} />
            {children}
          </div>
        </>,
        { border: `1.5px solid ${bd}`, background: bg, boxShadow: glow, borderRadius: '6px 0 6px 6px' },
      )
    case 'can':
      return wrap(
        <>
          <span
            className="absolute top-0 right-[-1.5px] left-[-1.5px] h-[26px]"
            style={{ border: `1.5px solid ${bd}`, borderRadius: '50%', background: alpha(c, 0.22) }}
          />
          <div className={`${P} pt-9`}>
            <Head kind={kind} name={name} />
            {children}
          </div>
        </>,
        { border: `1.5px solid ${bd}`, background: bg, boxShadow: glow, borderRadius: '50% / 14px', marginTop: 10 },
      )
    case 'chip':
      return wrap(
        <>
          {[0, 1].map((s) => (
            <span
              key={s}
              className="absolute top-3 bottom-3 w-[9px]"
              style={{
                [s ? 'right' : 'left']: -10,
                background: `repeating-linear-gradient(180deg, ${c} 0 5px, transparent 5px 14px)`,
              }}
            />
          ))}
          <div className={P}>
            <Head kind={kind} name={name} />
            {children}
          </div>
        </>,
        { border: `3px solid ${bd}`, background: bg, boxShadow: glow, borderRadius: 8 },
      )
    case 'pill':
      return wrap(
        <div className={`flex items-center gap-2 ${children ? 'flex-wrap' : ''} px-2 py-1.5 pr-4`}>
          <Logo kind={kind} size={26} />
          <span className="mono text-[16px] font-semibold" style={{ color: hot ? T.ink : c }}>
            {name}
          </span>
          {children}
        </div>,
        { border: `1.5px ${kind === 'lock' ? 'dashed' : 'solid'} ${bd}`, background: bg, boxShadow: glow, borderRadius: 999, width: w ?? 'fit-content' },
      )
    case 'bar':
      return wrap(
        <div className={P}>
          <Head kind={kind} name={name} />
          {children}
        </div>,
        {
          border: `1.5px solid ${alpha(c, 0.35)}`,
          borderLeft: `7px solid ${c}`,
          background: bg,
          boxShadow: glow,
          borderRadius: 6,
        },
      )
    case 'table':
      return wrap(
        <div className={P}>
          <Head kind={kind} name={name} />
          {children}
        </div>,
        {
          border: `1.5px solid ${bd}`,
          outline: `1.5px solid ${alpha(c, 0.3)}`,
          outlineOffset: 3,
          background: `repeating-linear-gradient(180deg, ${alpha(c, hot ? 0.14 : 0.06)} 0 31px, ${alpha(c, 0.22)} 31px 32px)`,
          boxShadow: glow,
          borderRadius: 3,
        },
      )
    case 'strip':
      return wrap(
        <>
          <Head kind={kind} name={name} />
          {children}
        </>,
        { boxShadow: glow, borderRadius: 8, padding: pad ? '2px 4px 6px' : 0 },
      )
    case 'brackets':
      return wrap(
        <>
          <Head kind={kind} name={name} />
          <div
            className="px-4 py-1.5"
            style={{ borderLeft: `4px solid ${c}`, borderRight: `4px solid ${c}`, borderRadius: 12, background: bg }}
          >
            {children}
          </div>
        </>,
        { boxShadow: glow },
      )
  }
}

/** key/value rows inside a Struct (proc fields, trapframe, file entry...). */
export function Fields({
  rows,
  size = 16,
  keyW = 120,
}: {
  rows: { k: string; v?: ReactNode; hot?: boolean; dim?: boolean }[]
  size?: number
  keyW?: number
}) {
  return (
    <div className="flex flex-col gap-[3px]" style={{ fontSize: size }}>
      {rows.map((r) => (
        <motion.div
          key={r.k}
          className="mono flex items-baseline rounded-[5px] px-2 py-[2px]"
          animate={{
            backgroundColor: r.hot ? alpha(T.accent, 0.22) : 'rgba(0,0,0,0)',
            opacity: r.dim ? 0.4 : 1,
          }}
          transition={{ duration: 0.3 }}
        >
          <span className="shrink-0" style={{ color: T.soft, width: keyW }}>
            {r.k}
          </span>
          <span style={{ color: r.hot ? T.accent : T.ink, fontWeight: r.hot ? 700 : 400 }}>
            {r.v}
          </span>
        </motion.div>
      ))}
    </div>
  )
}

/** A row of indexed cells: arrays, fd tables, page tables, memory words, bits. */
export function Cells({
  items,
  hot = [],
  kind = 'array',
  cw = 58,
  ch = 40,
  base = 0,
  index = true,
  labels,
  size = 16,
}: {
  items: ReactNode[]
  hot?: number[]
  kind?: Kind
  cw?: number
  ch?: number
  base?: number
  index?: boolean
  labels?: (string | number)[]
  size?: number
}) {
  const { c } = KIND[kind]
  return (
    <div className="flex">
      {items.map((v, i) => {
        const on = hot.includes(i)
        const empty = v === '' || v === null || v === undefined
        return (
          <div key={i} className="flex flex-col items-center" style={{ width: cw }}>
            {index && (
              <span className="mono mb-1 text-[12.5px]" style={{ color: on ? c : T.soft }}>
                {labels ? labels[i] : base + i}
              </span>
            )}
            <motion.div
              className="mono grid w-full place-items-center border-y border-r first:rounded-l-[6px] first:border-l last:rounded-r-[6px]"
              style={{
                height: ch,
                fontSize: size,
                borderColor: alpha(c, 0.6),
                color: empty ? T.soft : T.ink,
              }}
              animate={{
                backgroundColor: on ? alpha(c, 0.4) : alpha(c, empty ? 0.03 : 0.1),
                scale: on ? 1.06 : 1,
              }}
              transition={{ duration: 0.3 }}
            >
              {empty ? '·' : v}
            </motion.div>
          </div>
        )
      })}
    </div>
  )
}

/** Dashed region (USER SPACE / KERNEL SPACE ...). */
export function Zone({
  title,
  tone = T.muted,
  children,
  className = '',
  style,
}: {
  title: string
  tone?: string
  children: ReactNode
  className?: string
  style?: CSSProperties
}) {
  return (
    <div
      className={`relative rounded-[12px] px-5 pb-4 pt-7 ${className}`}
      style={{ border: `1.5px dashed ${alpha(tone, 0.55)}`, background: alpha(tone, 0.04), ...style }}
    >
      <span
        className="mono absolute top-2 left-4 text-[12.5px] font-bold tracking-[0.14em]"
        style={{ color: tone }}
      >
        {title}
      </span>
      {children}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Arrow: `why` is REQUIRED, an arrow without a reason does not exist  */
/* ------------------------------------------------------------------ */
export function Arrow({
  why,
  dir = 'right',
  tone = T.muted,
  len,
  active = false,
  show = true,
}: {
  why: string
  dir?: 'right' | 'left' | 'down' | 'up'
  tone?: string
  len?: number
  active?: boolean
  show?: boolean
}) {
  const horiz = dir === 'right' || dir === 'left'
  const L = len ?? (horiz ? 130 : 56)
  const rev = dir === 'left' || dir === 'up'
  const color = active ? tone : alpha(tone, 0.85)
  const head = (
    <span
      style={{
        position: 'absolute',
        [horiz ? (rev ? 'left' : 'right') : rev ? 'top' : 'bottom']: -1,
        [horiz ? 'top' : 'left']: '50%',
        width: 0,
        height: 0,
        transform: horiz ? 'translateY(-50%)' : 'translateX(-50%)',
        borderStyle: 'solid',
        ...(horiz
          ? rev
            ? { borderWidth: '6px 10px 6px 0', borderColor: `transparent ${color} transparent transparent` }
            : { borderWidth: '6px 0 6px 10px', borderColor: `transparent transparent transparent ${color}` }
          : rev
            ? { borderWidth: '0 6px 10px 6px', borderColor: `transparent transparent ${color} transparent` }
            : { borderWidth: '10px 6px 0 6px', borderColor: `${color} transparent transparent transparent` }),
      }}
    />
  )
  const line = (
    <div
      className="relative"
      style={horiz ? { width: L, height: 14 } : { height: L, width: 14 }}
    >
      <motion.span
        className="absolute"
        style={{
          background: color,
          ...(horiz
            ? { left: 0, right: 0, top: '50%', height: active ? 3 : 2, transformOrigin: rev ? 'right' : 'left' }
            : { top: 0, bottom: 0, left: '50%', width: active ? 3 : 2, transformOrigin: rev ? 'bottom' : 'top' }),
        }}
        initial={horiz ? { scaleX: 0 } : { scaleY: 0 }}
        animate={show ? (horiz ? { scaleX: 1 } : { scaleY: 1 }) : horiz ? { scaleX: 0 } : { scaleY: 0 }}
        transition={{ duration: 0.45 }}
      />
      {show && head}
      {active && show && (
        <motion.span
          className="absolute size-[11px] rounded-full"
          style={{ background: tone, boxShadow: `0 0 10px ${tone}`, ...(horiz ? { top: '50%', marginTop: -5.5 } : { left: '50%', marginLeft: -5.5 }) }}
          animate={
            horiz
              ? { left: rev ? [L - 6, 0] : [0, L - 6] }
              : { top: rev ? [L - 6, 0] : [0, L - 6] }
          }
          transition={{ duration: 1.1, repeat: Infinity, repeatDelay: 0.35, ease: 'easeInOut' }}
        />
      )}
    </div>
  )
  const label = (
    <span
      className="mono text-center text-[13.5px] leading-tight font-semibold"
      style={{ color: active ? tone : T.muted, maxWidth: horiz ? Math.max(L, 120) : 150 }}
    >
      {why}
    </span>
  )
  return (
    <motion.div
      className={`flex shrink-0 items-center ${horiz ? 'flex-col gap-1' : 'flex-row gap-2'}`}
      animate={{ opacity: show ? 1 : 0 }}
      transition={{ duration: 0.3 }}
    >
      {horiz ? (
        <>
          {label}
          {line}
        </>
      ) : (
        <>
          {line}
          {label}
        </>
      )}
    </motion.div>
  )
}

/* ------------------------------------------------------------------ */
/* Terminal                                                            */
/* ------------------------------------------------------------------ */
export interface TermLine {
  t: string
  k?: 'cmd' | 'out' | 'hot' | 'dim'
}
export function Term({
  lines,
  shown = lines.length,
  w = 520,
  hot,
  title = 'terminal',
}: {
  lines: TermLine[]
  shown?: number
  w?: number
  hot?: boolean
  title?: string
}) {
  return (
    <Struct kind="term" name={title} w={w} hot={hot} style={{ background: T.paper3 }}>
      <div className="mono flex min-h-[110px] flex-col gap-1 text-[17px] leading-snug">
        {lines.slice(0, shown).map((l, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            style={{
              color: l.k === 'hot' ? T.accent : l.k === 'dim' ? T.soft : T.ink,
              fontWeight: l.k === 'hot' ? 700 : 400,
              background: l.k === 'hot' ? alpha(T.accent, 0.14) : undefined,
              borderRadius: 4,
              padding: '0 6px',
            }}
          >
            {l.k === 'cmd' ? <span style={{ color: T.sage }}>$ </span> : null}
            {l.t}
          </motion.div>
        ))}
      </div>
    </Struct>
  )
}

/* ------------------------------------------------------------------ */
/* Terms: glossary rows (abbr, full name, meaning, source file)        */
/* ------------------------------------------------------------------ */
export interface TermDef {
  abbr: string
  full: string
  vi: string
  src?: string
}
export function Terms({ items, cols = 1 }: { items: TermDef[]; cols?: 1 | 2 }) {
  return (
    <div
      className="grid w-full gap-x-6 gap-y-2"
      style={{ gridTemplateColumns: cols === 2 ? '1fr 1fr' : '1fr' }}
    >
      {items.map((t, i) => (
        <motion.div
          key={t.abbr}
          className="grid items-baseline gap-x-3 rounded-[8px] border px-3 py-2"
          style={{
            gridTemplateColumns: cols === 2 ? '120px 1fr' : '150px 1fr auto',
            borderColor: T.rule,
            background: 'rgba(0,0,0,0.12)',
          }}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: i * 0.05 }}
        >
          <span className="mono text-[17px] font-bold" style={{ color: T.accent }}>
            {t.abbr}
          </span>
          <span className="text-[16px] leading-snug">
            <span className="font-semibold">{t.full}</span>
            <span style={{ color: T.muted }}> · {t.vi}</span>
          </span>
          {t.src && (
            <span className="mono text-[12.5px]" style={{ color: T.link }}>
              {t.src}
            </span>
          )}
        </motion.div>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* MemMap: vertical address-space stack                                */
/* ------------------------------------------------------------------ */
export interface Seg {
  id: string
  label: string
  sub?: string
  addr?: string
  kind: Kind
  h?: number
}
export function MemMap({
  segs,
  hot = [],
  w = 420,
  title,
  titleKind = 'mem',
}: {
  segs: Seg[]
  hot?: string[]
  w?: number
  title: string
  titleKind?: Kind
}) {
  return (
    <Struct kind={titleKind} name={title} w={w} pad={false} className="pt-6 pb-2.5 px-3">
      <div className="flex flex-col gap-[3px]">
        {segs.map((s) => {
          const c = KIND[s.kind].c
          const on = hot.includes(s.id)
          return (
            <div key={s.id} className="flex items-stretch gap-2">
              <span
                className="mono w-[78px] shrink-0 self-center text-right text-[12px]"
                style={{ color: T.soft }}
              >
                {s.addr}
              </span>
              <motion.div
                className="flex flex-1 items-center justify-between rounded-[6px] px-3"
                style={{ height: s.h ?? 38, border: `1.5px solid ${alpha(c, on ? 1 : 0.4)}` }}
                animate={{ backgroundColor: alpha(c, on ? 0.38 : 0.08), opacity: hot.length && !on ? 0.55 : 1 }}
                transition={{ duration: 0.3 }}
              >
                <span className="text-[15.5px] font-semibold">{s.label}</span>
                {s.sub && (
                  <span className="mono text-[12.5px]" style={{ color: on ? T.ink : T.muted }}>
                    {s.sub}
                  </span>
                )}
              </motion.div>
            </div>
          )
        })}
      </div>
    </Struct>
  )
}

/* ------------------------------------------------------------------ */
/* Seq: sequence diagram. Messages appear one by one (upto = count).   */
/* ------------------------------------------------------------------ */
export interface SeqActor {
  id: string
  kind: Kind
  name: string
  sub?: string
}
export interface SeqMsg {
  from: string
  to: string
  text: string
  why?: string
  tone?: string
  zone?: string
  ret?: boolean
}
export function Seq({
  actors,
  msgs,
  upto,
  width = 1100,
  rowH = 52,
}: {
  actors: SeqActor[]
  msgs: SeqMsg[]
  upto: number
  width?: number
  rowH?: number
}) {
  const gutter = 96
  const headH = 58
  const n = actors.length
  const span = width - gutter - 40
  const xOf = (id: string) => {
    const i = actors.findIndex((a) => a.id === id)
    return gutter + 40 + (n === 1 ? span / 2 : (i * (span - 40)) / (n - 1))
  }
  const H = headH + 26 + msgs.length * rowH + 14
  const zones: { z: string; a: number; b: number }[] = []
  msgs.forEach((m, i) => {
    const z = m.zone ?? ''
    const last = zones[zones.length - 1]
    if (last && last.z === z) last.b = i
    else zones.push({ z, a: i, b: i })
  })
  const yOf = (i: number) => headH + 26 + i * rowH + rowH * 0.62
  const cur = upto - 1
  return (
    <div className="relative" style={{ width, height: H }}>
      {actors.map((a) => {
        const { c } = KIND[a.kind]
        const act = msgs[cur] && (msgs[cur].from === a.id || msgs[cur].to === a.id)
        return (
          <div
            key={a.id}
            className="absolute flex -translate-x-1/2 items-center gap-2 rounded-[9px] px-2.5 py-1.5"
            style={{
              left: xOf(a.id),
              top: 0,
              height: headH - 6,
              background: alpha(c, act ? 0.22 : 0.08),
              border: `1.5px solid ${act ? c : alpha(c, 0.5)}`,
              whiteSpace: 'nowrap',
            }}
          >
            <Logo kind={a.kind} size={26} />
            <span className="leading-tight">
              <span className="block text-[15px] font-semibold">{a.name}</span>
              {a.sub && (
                <span className="mono block text-[12px]" style={{ color: T.muted }}>
                  {a.sub}
                </span>
              )}
            </span>
          </div>
        )
      })}
      <svg className="absolute inset-0" width={width} height={H}>
        {actors.map((a) => (
          <line
            key={a.id}
            x1={xOf(a.id)}
            x2={xOf(a.id)}
            y1={headH - 4}
            y2={H - 6}
            stroke={alpha(KIND[a.kind].c, 0.35)}
            strokeDasharray="5 5"
          />
        ))}
        {zones.map((z, i) =>
          z.z ? (
            <g key={i}>
              <rect
                x={4}
                y={headH + 26 + z.a * rowH + 4}
                width={gutter - 14}
                height={(z.b - z.a + 1) * rowH - 8}
                rx={8}
                fill={alpha(z.z.startsWith('U') ? '#6cc3f0' : z.z.startsWith('K') ? '#e88fb0' : '#c9a66b', 0.1)}
                stroke={alpha(z.z.startsWith('U') ? '#6cc3f0' : z.z.startsWith('K') ? '#e88fb0' : '#c9a66b', 0.5)}
                opacity={upto > z.a ? 1 : 0}
              />
              <text
                x={4 + (gutter - 14) / 2}
                y={headH + 26 + (z.a + (z.b - z.a + 1) / 2) * rowH + 5}
                textAnchor="middle"
                fill={T.muted}
                fontSize={12.5}
                fontFamily={FONT.mono}
                fontWeight={700}
                opacity={upto > z.a ? 1 : 0}
              >
                {z.z}
              </text>
            </g>
          ) : null,
        )}
        {msgs.slice(0, upto).map((m, i) => {
          const tone = m.tone ?? T.muted
          const on = i === cur
          const x1 = xOf(m.from)
          const x2 = xOf(m.to)
          const y = yOf(i)
          const col = on ? tone : alpha(tone, 0.75)
          if (m.from === m.to) {
            return (
              <motion.g key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <path
                  d={`M ${x1} ${y - 12} h 34 v 24 h -34`}
                  fill="none"
                  stroke={col}
                  strokeWidth={on ? 2.6 : 1.8}
                />
                <polygon points={`${x1},${y + 12} ${x1 + 9},${y + 7} ${x1 + 9},${y + 17}`} fill={col} />
                <text x={x1 + 46} y={y - 1} fill={on ? T.ink : T.muted} fontSize={15.5} fontWeight={600} fontFamily={FONT.sans}>
                  {m.text}
                </text>
                {m.why && (
                  <text x={x1 + 46} y={y + 17} fill={T.soft} fontSize={13} fontFamily={FONT.sans}>
                    {m.why}
                  </text>
                )}
              </motion.g>
            )
          }
          const dir = x2 > x1 ? 1 : -1
          const mid = (x1 + x2) / 2
          return (
            <motion.g key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <motion.line
                x1={x1}
                y1={y}
                x2={x2 - dir * 10}
                y2={y}
                stroke={col}
                strokeWidth={on ? 2.8 : 1.8}
                strokeDasharray={m.ret ? '6 5' : undefined}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.5 }}
              />
              <polygon
                points={`${x2},${y} ${x2 - dir * 11},${y - 6} ${x2 - dir * 11},${y + 6}`}
                fill={col}
              />
              <text x={mid} y={y - 8} textAnchor="middle" fill={on ? T.ink : T.muted} fontSize={15.5} fontWeight={600} fontFamily={FONT.sans}>
                {m.text}
              </text>
              {m.why && (
                <text x={mid} y={y + 17} textAnchor="middle" fill={T.soft} fontSize={13} fontFamily={FONT.sans}>
                  {m.why}
                </text>
              )}
              {on && (
                <motion.circle
                  r={6}
                  cy={y}
                  fill={tone}
                  initial={{ cx: x1 }}
                  animate={{ cx: x2 }}
                  transition={{ duration: 0.9, ease: 'easeInOut' }}
                />
              )}
            </motion.g>
          )
        })}
      </svg>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Stage + slide factory                                               */
/* ------------------------------------------------------------------ */
/** Short code snippet: user code (blue stripe) or kernel code (rose stripe), file name as title. */
export function CodeBox({
  title,
  zone = 'user',
  lines,
  hot = [],
  w,
}: {
  title: string
  zone?: 'user' | 'kernel'
  lines: { t: string; note?: string }[]
  hot?: number[]
  w?: number | string
}) {
  const kind: Kind = zone === 'user' ? 'ufn' : 'kfn'
  const c = KIND[kind].c
  return (
    <motion.div
      className="overflow-hidden rounded-[8px]"
      style={{ width: w, background: T.paper3, border: `1.5px solid ${alpha(c, 0.45)}` }}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center gap-2 px-3 py-1.5" style={{ borderBottom: `1px solid ${T.rule}` }}>
        <Logo kind={kind} size={20} />
        <span className="mono text-[13px] font-semibold" style={{ color: c }}>
          {title}
        </span>
      </div>
      <div className="mono py-2 text-[17px] leading-[1.6]">
        {lines.map((l, i) => (
          <motion.div
            key={i}
            className="flex items-baseline justify-between gap-6 px-3"
            animate={{ backgroundColor: hot.includes(i) ? alpha(T.accent, 0.2) : 'rgba(0,0,0,0)' }}
            transition={{ duration: 0.3 }}
          >
            <span style={{ color: hot.includes(i) ? T.ink : T.muted, whiteSpace: 'pre' }}>{l.t}</span>
            {l.note && (
              <span className="text-[13.5px]" style={{ color: hot.includes(i) ? T.accent : T.soft }}>
                {l.note}
              </span>
            )}
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}

export function Say({ children }: { children: ReactNode }) {
  return (
    <AnimatePresence mode="wait">
      <motion.p
        key={typeof children === 'string' ? children : undefined}
        className="mx-auto max-w-[1100px] text-center text-[23px] leading-snug"
        style={{ color: T.ink }}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
      >
        {children}
      </motion.p>
    </AnimatePresence>
  )
}

export interface SlideSpec {
  id: string
  section: SlideSection
  phase?: SlidePhase
  title: string
  subtitle?: string
  labels: string[]
  say?: ReactNode[]
  notes: string[]
  qa?: SlideQA[]
  /** CSS zoom of the diagram area (default 1.3): lets slides be authored at ~1000px and still fill the stage. */
  zoom?: number
  body: (step: number) => ReactNode
}

// FIT_ZOOM is generated by scripts/fit-zoom.mjs: the largest zoom at which every step of a slide still fits its box.
const FIT_MODE = typeof location !== 'undefined' && new URLSearchParams(location.search).has('fit')

export function slide(s: SlideSpec): SlideDef {
  const Component: FC<{ step: number }> = ({ step }) => (
    <SlideFrame
      section={s.section}
      phase={s.phase}
      title={s.title}
      subtitle={s.subtitle}
      step={step}
      steps={s.labels.length}
      stepLabels={s.labels}
    >
      <div className="flex h-full flex-col">
        <div data-fit-box="true" data-slide-id={s.id} className="flex min-h-0 flex-1 items-center justify-center">
          <div data-fit-body="true" style={FIT_MODE ? { zoom: 1, width: 'max-content' } : { zoom: FIT_ZOOM[s.id] ?? s.zoom ?? 1.3 }}>
            {s.body(step)}
          </div>
        </div>
        {s.say && s.say[step] != null && (
          <div className="shrink-0 pt-3 pb-1">
            <Say>{s.say[step]}</Say>
          </div>
        )}
      </div>
    </SlideFrame>
  )
  return {
    id: s.id,
    section: s.section,
    phase: s.phase,
    title: s.title,
    steps: s.labels.length,
    stepLabels: s.labels,
    notes: s.notes,
    qa: s.qa,
    Component,
  }
}
