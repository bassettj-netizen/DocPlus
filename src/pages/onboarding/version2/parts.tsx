import type { CSSProperties, ReactNode } from 'react'
import { constants, Icon, iconType } from '@goat-ui/goat-ui-core'
import { GOAL_COLORS } from '../goals'
import type { Goal } from '../store'
import { DOC_HEIGHT, DOC_WIDTH, GREY, MUTED } from './partsData'

// The pieces the home visuals (versions 2–7) draw with: each part's small
// page, and the company document the three parts make together. Their copy
// and sizes are in partsData.

const { colorPalette } = constants

export function Bar({ width, color, height = 4, style }: { width: number | string; color: string; height?: number; style?: CSSProperties }) {
  return (
    <span
      style={{ display: 'block', width, height, borderRadius: 2, backgroundColor: color, transition: 'background-color 400ms ease', flexShrink: 0, ...style }}
    />
  )
}

/** The small green tick on a finished page's corner. */
export function DoneTick({ offset = -9 }: { offset?: number }) {
  return (
    <span style={{ position: 'absolute', top: offset, right: offset, display: 'flex', borderRadius: '50%', backgroundColor: colorPalette.white }}>
      <Icon type={iconType.CheckCircleFilled} color="success-base" size={16} />
    </span>
  )
}

/** A part's small page: its own contribution drawn in its colour once it's done, grey until then. */
/** `outline` (versions 9–11): no tick when done, just a 1px outline in the goal's colour. */
export function MiniPage({ goal, done, outline = false }: { goal: Goal; done: boolean; outline?: boolean }) {
  const color = done ? GOAL_COLORS[goal] : MUTED
  let body: ReactNode
  if (goal === 'document') {
    body = [44, 32, 40, 28].map((width, row) => (
      <span key={row} style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
        <Bar width={14} color={GREY} height={2} />
        <Bar width={width - 14} color={color} height={6} />
      </span>
    ))
  } else if (goal === 'layout') {
    body = (
      <>
        <Bar width={18} color={color} height={8} />
        <Bar width="100%" color={color} height={1} />
        <span style={{ flex: 1 }} />
        <Bar width="100%" color={color} height={1} />
        <Bar width={30} color={color} height={2} />
      </>
    )
  } else {
    body = [100, 86, 100, 72, 100, 90].map((width, row) => <Bar key={row} width={`${width}%`} color={color} height={2} />)
  }
  return (
    <div
      style={{
        position: 'relative',
        width: 60,
        height: 78,
        padding: 7,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 5,
        backgroundColor: colorPalette.white,
        border: `${done && outline ? 1 : 1.5}px ${done ? 'solid' : 'dashed'} ${done ? GOAL_COLORS[goal] : colorPalette.neutral.lighten1}`,
        borderRadius: 2,
        transition: 'border-color 400ms ease',
      }}
    >
      {body}
      {done && !outline && <DoneTick />}
    </div>
  )
}

interface CompanyDocumentProps {
  /** Which parts' layers are drawn in their colour; the rest are grey. */
  colored: Record<Goal, boolean>
  /** A part to pick out: the other layers fade. */
  focus?: Goal | null
  /** Draw only this part's layer, on a see-through sheet (for the exploded view). */
  only?: Goal
  /** With only: whether that part is done – its sheet's outline is in its colour then, grey until then. */
  sheetDone?: boolean
  /** Drawn at this fraction of its 236 × 312 size. */
  scale?: number
  /** Leave out the drop shadow (when it sits on a sheet or in a tight space). */
  flat?: boolean
}

const LINES = [
  [72, 0, 0],
  [40, 22, 30],
  [100, 0, 0],
  [30, 24, 34],
  [88, 0, 0],
  [46, 20, 22],
  [100, 0, 0],
  [64, 0, 0],
]

/**
 * The company document the parts make: the layout's header and footer, the
 * template's text, and the document's filled-in values, each drawn in its
 * part's colour when it's coloured, grey otherwise.
 */
export function CompanyDocument({ colored, focus = null, only, sheetDone = false, scale = 1, flat = false }: CompanyDocumentProps) {
  const layer = (goal: Goal): CSSProperties => ({
    opacity: only ? (only === goal ? 1 : 0) : focus && focus !== goal ? 0.2 : 1,
    transition: 'opacity 200ms ease',
  })
  const c = (goal: Goal, fallback = MUTED) => (colored[goal] ? GOAL_COLORS[goal] : fallback)
  const page = (
    <div
      style={{
        width: DOC_WIDTH,
        height: DOC_HEIGHT,
        padding: 18,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        backgroundColor: only ? 'rgba(255, 255, 255, 0.82)' : colorPalette.white,
        border: only ? `2px solid ${sheetDone ? GOAL_COLORS[only] : colorPalette.neutral.lighten1}` : undefined,
        transition: 'border-color 400ms ease',
        borderRadius: 4,
        boxShadow: flat ? undefined : '0 8px 24px rgba(28, 33, 45, 0.12), 0 1px 3px rgba(28, 33, 45, 0.08)',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, ...layer('layout') }}>
        <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Bar width={44} color={c('layout')} height={16} />
          <Bar width={56} color={c('layout')} height={3} />
        </span>
        <Bar width="100%" color={c('layout', GREY)} height={1} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9, flex: 1, paddingTop: 6 }}>
        <span style={layer('template')}>
          <Bar width={120} color={c('template')} height={6} />
        </span>
        {LINES.map(([text, value, rest], row) => (
          <span key={row} style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            <span style={{ ...layer('template'), width: `${text}%`, flexShrink: value ? 0 : 1 }}>
              <Bar width="100%" color={c('template', GREY)} height={3} />
            </span>
            {value > 0 && (
              <>
                <span style={layer('document')}>
                  <Bar width={value} color={c('document', MUTED)} height={7} />
                </span>
                <span style={{ ...layer('template'), width: rest }}>
                  <Bar width="100%" color={c('template', GREY)} height={3} />
                </span>
              </>
            )}
          </span>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, ...layer('layout') }}>
        <Bar width="100%" color={c('layout', GREY)} height={1} />
        <span style={{ display: 'flex', justifyContent: 'space-between' }}>
          <Bar width={64} color={c('layout')} height={3} />
          <Bar width={40} color={c('layout')} height={3} />
        </span>
      </div>
    </div>
  )
  if (scale === 1) return page
  return (
    <div style={{ width: DOC_WIDTH * scale, height: DOC_HEIGHT * scale, flexShrink: 0 }}>
      <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left' }}>{page}</div>
    </div>
  )
}
