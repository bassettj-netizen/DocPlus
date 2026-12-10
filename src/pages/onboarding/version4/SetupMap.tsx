import { useState, type ReactNode } from 'react'
import { Chip, chipStyles, constants, Typography } from '@goat-ui/goat-ui-core'
import { GOAL_COLORS, GOAL_COPY } from '../goals'
import { GoalRow, ProgressBar, SectionDot } from '../SetupChecklist'
import { doneCount, GOALS, type Goal } from '../store'
import { CompanyDocument } from '../version2/parts'
import { DOC_HEIGHT, DOC_WIDTH } from '../version2/partsData'

const { colorPalette } = constants

const DOC_SCALE = 0.6
// Each goal's block: its section label (18) + gap (8) + its row (up to ~88, when its description wraps), and the gap
// between blocks. The row is centred in the rest of the block, so the line leaves from the same height either way.
const BLOCK_HEIGHT = 116
const BLOCK_GAP = 12
const BLOCKS_HEIGHT = 3 * BLOCK_HEIGHT + 2 * BLOCK_GAP
const CONNECTOR_WIDTH = 56
const docHeight = DOC_HEIGHT * DOC_SCALE
// Where the lines meet the document: fanned evenly down its left edge, in the goals' order.
const entryY = (index: number) => BLOCKS_HEIGHT / 2 + (index - 1) * docHeight * 0.3
// Where they leave the rows: the middle of each row, under its section label.
const rowY = (index: number) => index * (BLOCK_HEIGHT + BLOCK_GAP) + 26 + (BLOCK_HEIGHT - 26) / 2

interface SetupMapProps {
  done: Record<Goal, boolean>
  onStart: (goal: Goal) => void
  /** Below the steps: the home page's "More with other plans". */
  children?: ReactNode
}

// Version 4's home visual, merged with the setup checklist: one card, the
// checklist's steps on the left and the company document they build on the
// right, joined by a line in each step's colour (grey and dashed until it's
// done). There's no separate illustration above: the steps are the parts.
// Hovering a step picks out its layer in the document.
export default function SetupMap({ done, onStart, children }: SetupMapProps) {
  const [focus, setFocus] = useState<Goal | null>(null)
  const count = doneCount(done)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Typography as="span" size="base-lg" weight="semibold">
          Set up your company documents
        </Typography>
        <Chip label="BASIC PLAN" chipStyle={chipStyles.ACCENT_NEUTRAL} />
        <span style={{ flex: 1 }} />
        <Typography as="span" color="primary-base">{`${count} of ${GOALS.length} done`}</Typography>
      </div>
      <Typography color="neutral-darken2">Three parts make every document yours. Each one you set up is added to every document you create.</Typography>
      <ProgressBar value={count / GOALS.length} />

      <div style={{ display: 'flex', alignItems: 'flex-start', marginTop: 4 }}>
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: BLOCK_GAP }}>
          {GOALS.map((goal) => (
            <div key={goal} style={{ height: BLOCK_HEIGHT, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <SectionDot color={GOAL_COLORS[goal]}>{GOAL_COPY[goal].section}</SectionDot>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <GoalRow
                  goal={goal}
                  done={done[goal]}
                  onStart={() => onStart(goal)}
                  highlighted={focus === goal}
                  onHover={(hovering) => setFocus(hovering ? goal : null)}
                />
              </div>
            </div>
          ))}
        </div>

        <svg width={CONNECTOR_WIDTH} height={BLOCKS_HEIGHT} style={{ flexShrink: 0, overflow: 'visible' }} aria-hidden>
          {GOALS.map((goal, index) => {
            const y1 = rowY(index)
            const y2 = entryY(index)
            const color = done[goal] ? GOAL_COLORS[goal] : colorPalette.neutral.lighten1
            return (
              <g key={goal} style={{ opacity: focus && focus !== goal ? 0.2 : 1, transition: 'opacity 200ms ease' }}>
                <path
                  d={`M 0 ${y1} C ${CONNECTOR_WIDTH * 0.6} ${y1}, ${CONNECTOR_WIDTH * 0.4} ${y2}, ${CONNECTOR_WIDTH} ${y2}`}
                  fill="none"
                  stroke={color}
                  strokeWidth={done[goal] ? 2.5 : 1.5}
                  strokeDasharray={done[goal] ? '6 6' : '3 5'}
                  className={done[goal] ? 'onboarding-flow' : undefined}
                />
                <circle cx={CONNECTOR_WIDTH} cy={y2} r={3.5} fill={color} />
              </g>
            )
          })}
        </svg>

        <div
          style={{
            flexShrink: 0,
            width: DOC_WIDTH * DOC_SCALE,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
            paddingTop: (BLOCKS_HEIGHT - docHeight) / 2,
          }}
        >
          <CompanyDocument colored={done} focus={focus} scale={DOC_SCALE} />
          <Typography size="base-sm" weight="semibold">
            Your company document
          </Typography>
        </div>
      </div>

      {children}
    </div>
  )
}
