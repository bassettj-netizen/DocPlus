import { constants, Icon, iconType, Typography } from '@goat-ui/goat-ui-core'
import { GOAL_COLORS } from '../goals'
import { GOALS, type Goal } from '../store'
import { CompanyDocument } from '../version2/parts'
import { DOC_HEIGHT, DOC_WIDTH, doneOnly, PARTS, RESULT_TINT } from '../version2/partsData'

const { colorPalette } = constants

const SHEET_SCALE = 0.62
const RESULT_SCALE = 0.62
const sheetWidth = DOC_WIDTH * SHEET_SCALE
const sheetHeight = DOC_HEIGHT * SHEET_SCALE
// The stack, top to bottom: brand on top, wording in the middle, your data underneath.
const STACK: Goal[] = ['layout', 'template', 'document']
const STACK_GAP = 74
const LIFT = 22
const STACK_HEIGHT = 330

interface ExplodedLayersProps {
  done: Record<Goal, boolean>
  /** The part picked out — here, or by hovering its row in the setup checklist below. */
  focus: Goal | null
  onFocus: (goal: Goal | null) => void
}

// Version 5's home visual: the company document taken apart. Its three layers
// float in perspective — your layout on top, your wording in the middle, your
// data underneath — and settle into the flat document on the right, drawn
// from what's actually done. Each sheet is in its colour; sheets not yet set
// up are faint. A key on the left says what each layer adds and whether it's
// done; hovering a key, a sheet, or the part's row in the setup checklist
// below lifts that sheet out of the stack. The checklist holds the buttons.
export default function ExplodedLayers({ done, focus, onFocus }: ExplodedLayersProps) {
  const count = GOALS.filter((goal) => done[goal]).length
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 32,
        padding: '24px 32px',
        borderRadius: 8,
        border: `1px solid ${colorPalette.neutral.lighten3}`,
        background: `linear-gradient(90deg, ${colorPalette.white} 0%, ${colorPalette.white} 60%, ${RESULT_TINT} 100%)`,
      }}
    >
      <div style={{ width: 340, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <Typography size="heading-sm" weight="semibold">
            Every company document has three layers
          </Typography>
          <Typography color="neutral-darken2">Set each one up once – it’s added to every document you create.</Typography>
        </div>
        {STACK.map((goal) => (
          <div
            key={goal}
            onMouseEnter={() => onFocus(goal)}
            onMouseLeave={() => onFocus(null)}
            style={{
              display: 'flex',
              gap: 12,
              padding: '8px 12px',
              borderRadius: 8,
              borderLeft: `3px solid ${GOAL_COLORS[goal]}`,
              backgroundColor: focus === goal ? colorPalette.neutral.lighten5 : 'transparent',
              transition: 'background-color 200ms ease',
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <Typography weight="semibold">{`${PARTS[goal].result} · ${PARTS[goal].title}`}</Typography>
              <Typography size="base-sm" color="neutral-darken2">
                {PARTS[goal].value}
              </Typography>
            </div>
            {done[goal] && <Icon type={iconType.CheckCircleFilled} color="success-base" size={16} />}
          </div>
        ))}
      </div>

      <div style={{ position: 'relative', flex: 1, minWidth: 0, height: STACK_HEIGHT, perspective: 1100 }} aria-hidden>
        {STACK.map((goal, index) => {
          const lifted = focus === goal
          return (
            <div
              key={goal}
              onMouseEnter={() => onFocus(goal)}
              onMouseLeave={() => onFocus(null)}
              style={{
                position: 'absolute',
                left: '50%',
                top: index * STACK_GAP - 40,
                marginLeft: -sheetWidth / 2,
                width: sheetWidth,
                height: sheetHeight,
                transform: `rotateX(58deg) rotateZ(-38deg) translateZ(${lifted ? LIFT : 0}px)`,
                transformStyle: 'preserve-3d',
                opacity: done[goal] || lifted ? 1 : 0.5,
                zIndex: STACK.length - index,
                transition: 'transform 250ms ease, opacity 250ms ease',
                filter: lifted ? 'drop-shadow(0 18px 18px rgba(28, 33, 45, 0.18))' : 'drop-shadow(0 6px 8px rgba(28, 33, 45, 0.08))',
              }}
            >
              <CompanyDocument colored={doneOnly(goal)} only={goal} sheetDone={done[goal]} scale={SHEET_SCALE} flat />
            </div>
          )
        })}
      </div>

      <span aria-hidden style={{ fontSize: 28, fontWeight: 600, color: colorPalette.neutral.darken1 }}>
        =
      </span>

      <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <CompanyDocument colored={done} focus={focus} scale={RESULT_SCALE} />
        <div style={{ textAlign: 'center' }}>
          <Typography weight="semibold">Your company document</Typography>
          <Typography size="base-sm" color="neutral-darken2">
            {count === GOALS.length ? 'Legally sound, on brand, in your words' : `${count} of ${GOALS.length} layers ready`}
          </Typography>
        </div>
      </div>
    </div>
  )
}
