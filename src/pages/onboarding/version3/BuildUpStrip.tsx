import { Fragment } from 'react'
import { constants, Icon, iconType, Typography } from '@goat-ui/goat-ui-core'
import { GOAL_COLORS } from '../goals'
import { GOALS, type Goal } from '../store'
import { CompanyDocument } from '../version2/parts'
import { PARTS, RESULT_TINT, upTo } from '../version2/partsData'

const { colorPalette } = constants

const STAGE_SCALE = 0.5
const RESULT_SCALE = 0.68

function Operator({ children }: { children: string }) {
  return (
    <span
      aria-hidden
      style={{
        width: 32,
        height: 32,
        borderRadius: '50%',
        flexShrink: 0,
        alignSelf: 'center',
        marginTop: -56,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colorPalette.white,
        border: `1px solid ${colorPalette.neutral.lighten2}`,
        fontSize: 18,
        fontWeight: 600,
        color: colorPalette.neutral.darken2,
      }}
    >
      {children}
    </span>
  )
}

interface BuildUpStripProps {
  done: Record<Goal, boolean>
  /** The part picked out — here, or by hovering its row in the setup checklist below. */
  focus: Goal | null
  onFocus: (goal: Goal | null) => void
}

// Version 3's home visual: one page, built up from left to right. The Haufe
// document first, then the same page with your layout added, then with your
// wording — each stage drawn in colour to show what that part adds, its
// status underneath — ending in your company document, drawn from what's
// actually done. There are no buttons: the setup checklist below is where to
// start each part, and hovering a stage or its checklist row picks out both.
export default function BuildUpStrip({ done, focus, onFocus }: BuildUpStripProps) {
  const count = GOALS.filter((goal) => done[goal]).length
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
        padding: '24px 32px',
        borderRadius: 8,
        border: `1px solid ${colorPalette.neutral.lighten3}`,
        background: `linear-gradient(90deg, ${colorPalette.white} 0%, ${colorPalette.white} 65%, ${RESULT_TINT} 100%)`,
      }}
    >
      <div>
        <Typography size="heading-sm" weight="semibold">
          How your company documents come together
        </Typography>
        <Typography color="neutral-darken2">Each part builds on the last. Set them up once, and every document you create has all three.</Typography>
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
        {GOALS.map((goal, index) => {
          const part = PARTS[goal]
          const faded = focus && focus !== goal
          return (
            <Fragment key={goal}>
              {index > 0 && <Operator>+</Operator>}
              <div
                onMouseEnter={() => onFocus(goal)}
                onMouseLeave={() => onFocus(null)}
                style={{
                  flex: 1,
                  minWidth: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 12,
                  padding: 12,
                  borderRadius: 8,
                  backgroundColor: focus === goal ? colorPalette.neutral.lighten5 : 'transparent',
                  opacity: faded ? 0.45 : 1,
                  transition: 'opacity 200ms ease, background-color 200ms ease',
                }}
              >
                <div style={{ position: 'relative', opacity: done[goal] ? 1 : 0.75 }}>
                  <CompanyDocument colored={upTo(goal)} scale={STAGE_SCALE} />
                </div>
                <div style={{ textAlign: 'center' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: GOAL_COLORS[goal] }} />
                    <Typography as="span" weight="semibold">
                      {`${index + 1} · ${part.adds}`}
                    </Typography>
                  </span>
                  <Typography size="base-sm" color="neutral-darken2">
                    {part.value}
                  </Typography>
                </div>
                {done[goal] ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Icon type={iconType.CheckCircleFilled} color="success-base" size={16} />
                    <Typography as="span" size="base-sm" color="success-base">
                      Done
                    </Typography>
                  </span>
                ) : (
                  <Typography as="span" size="base-sm" color="neutral-darken1">
                    Not set up yet
                  </Typography>
                )}
              </div>
            </Fragment>
          )
        })}
        <Operator>=</Operator>
        <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: 12 }}>
          <CompanyDocument colored={done} focus={focus} scale={RESULT_SCALE} />
          <div style={{ textAlign: 'center' }}>
            <Typography weight="semibold">Your company document</Typography>
            <Typography size="base-sm" color="neutral-darken2">
              {count === GOALS.length ? 'Legally sound, on brand, in your words' : `${count} of ${GOALS.length} parts ready`}
            </Typography>
          </div>
        </div>
      </div>
    </div>
  )
}
