import { useState } from 'react'
import { ButtonGhost, constants, Icon, iconType, Typography } from '@goat-ui/goat-ui-core'
import { GOAL_COLORS } from '../goals'
import { GOALS, type Goal } from '../store'
import { CompanyDocument, MiniPage } from './parts'
import { DOC_HEIGHT, PARTS, RESULT_TINT } from './partsData'

const { colorPalette } = constants

// The geometry the connectors are drawn to: three rows on the left, the document's left edge on the right.
const ROW_HEIGHT = 112
const ROW_GAP = 12
const ROWS_HEIGHT = 3 * ROW_HEIGHT + 2 * ROW_GAP
const CONNECTOR_WIDTH = 140

// The document is centred on the middle row; the lines fan into its left edge in the rows' order, so they never
// cross. (Their colours, and hovering, tie each to its layer.)
const DOC_TOP = (ROWS_HEIGHT - DOC_HEIGHT) / 2
const ENTRY_SPREAD = 92
const entryY = (index: number) => ROWS_HEIGHT / 2 + (index - 1) * ENTRY_SPREAD

const rowCenter = (index: number) => index * (ROW_HEIGHT + ROW_GAP) + ROW_HEIGHT / 2

/** The lines from each part to the document (version 8 draws them too): solid in the part's colour, flowing, once it's done; dashed grey until then. */
export function Connectors({ done, focus }: { done: Record<Goal, boolean>; focus: Goal | null }) {
  return (
    <svg
      width={CONNECTOR_WIDTH}
      height={ROWS_HEIGHT}
      viewBox={`0 0 ${CONNECTOR_WIDTH} ${ROWS_HEIGHT}`}
      style={{ display: 'block', overflow: 'visible' }}
      aria-hidden
    >
      {GOALS.map((goal, index) => {
        const y1 = rowCenter(index)
        const y2 = entryY(index)
        const d = `M 0 ${y1} C ${CONNECTOR_WIDTH * 0.55} ${y1}, ${CONNECTOR_WIDTH * 0.45} ${y2}, ${CONNECTOR_WIDTH} ${y2}`
        const color = done[goal] ? GOAL_COLORS[goal] : colorPalette.neutral.lighten1
        const faded = focus && focus !== goal
        return (
          <g key={goal} style={{ opacity: faded ? 0.2 : 1, transition: 'opacity 200ms ease' }}>
            <path
              d={d}
              fill="none"
              stroke={color}
              strokeWidth={done[goal] ? 2.5 : 1.5}
              strokeDasharray={done[goal] ? '6 6' : '3 5'}
              className={done[goal] ? 'onboarding-flow' : undefined}
            />
            <circle cx={0} cy={y1} r={4} fill={color} />
            <circle cx={CONNECTOR_WIDTH} cy={y2} r={4} fill={color} />
          </g>
        )
      })}
    </svg>
  )
}

interface ValueVisualProps {
  done: Record<Goal, boolean>
  onStart: (goal: Goal) => void
}

// Version 2's home visual: version 1's four cards drawn as one picture of what
// HR Dokumente builds. The three parts sit on the left, each with what it adds
// and its button; lines in their colours run into the company document on the
// right, which is drawn from their layers — grey and dashed until a part is
// done, then in its colour, its line flowing. Hovering a part picks out its
// layer in the document.
export default function ValueVisual({ done, onStart }: ValueVisualProps) {
  const [focus, setFocus] = useState<Goal | null>(null)
  const count = GOALS.filter((goal) => done[goal]).length

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
        padding: '24px 32px 28px',
        borderRadius: 8,
        border: `1px solid ${colorPalette.neutral.lighten3}`,
        background: `linear-gradient(90deg, ${colorPalette.white} 0%, ${colorPalette.white} 55%, ${RESULT_TINT} 100%)`,
      }}
    >
      <div>
        <Typography size="heading-sm" weight="semibold">
          Three parts, one company document
        </Typography>
        <Typography color="neutral-darken2">Each part you set up adds to every document you create.</Typography>
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-start' }}>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: ROW_GAP }}>
          {GOALS.map((goal) => {
            const part = PARTS[goal]
            return (
              <div
                key={goal}
                onMouseEnter={() => setFocus(goal)}
                onMouseLeave={() => setFocus(null)}
                style={{
                  height: ROW_HEIGHT,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 20,
                  padding: '0 16px',
                  borderRadius: 8,
                  backgroundColor: focus === goal ? colorPalette.neutral.lighten5 : 'transparent',
                  transition: 'background-color 200ms ease',
                }}
              >
                <MiniPage goal={goal} done={done[goal]} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: GOAL_COLORS[goal] }} />
                    <Typography as="span" weight="semibold">
                      {part.title}
                    </Typography>
                  </span>
                  <Typography color="neutral-darken2">{part.value}</Typography>
                </div>
                <div style={{ flexShrink: 0 }}>
                  {done[goal] ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <Icon type={iconType.CheckCircleFilled} color="success-base" size={16} />
                      <Typography as="span" color="success-base">
                        Done
                      </Typography>
                    </span>
                  ) : (
                    <ButtonGhost rightIcon={iconType.ChevronRightOutlined} onClick={() => onStart(goal)}>
                      {part.action}
                    </ButtonGhost>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        <div style={{ flexShrink: 0 }}>
          <Connectors done={done} focus={focus} />
        </div>

        <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, paddingTop: DOC_TOP }}>
          <CompanyDocument colored={done} focus={focus} />
          <div style={{ textAlign: 'center' }}>
            <Typography weight="semibold">Your company document</Typography>
            <Typography size="base-sm" color="neutral-darken2">
              {count === GOALS.length ? 'Legally sound, on brand, in your words' : `${count} of ${GOALS.length} parts ready`}
            </Typography>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            {GOALS.map((goal) => (
              <span key={goal} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, opacity: done[goal] ? 1 : 0.5 }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: GOAL_COLORS[goal] }} />
                <Typography as="span" size="base-sm">
                  {PARTS[goal].result}
                </Typography>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
