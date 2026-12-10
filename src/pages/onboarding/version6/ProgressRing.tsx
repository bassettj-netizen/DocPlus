import { useState, type ReactNode } from 'react'
import { Chip, chipStyles, constants, Typography } from '@goat-ui/goat-ui-core'
import { GOAL_COLORS, GOAL_COPY } from '../goals'
import { GoalRow, SectionDot } from '../SetupChecklist'
import { doneCount, GOALS, type Goal } from '../store'
import { CompanyDocument } from '../version2/parts'
import { PARTS } from '../version2/partsData'

const { colorPalette } = constants

const SIZE = 228
const STROKE = 14
const RADIUS = (SIZE - STROKE) / 2 - 6
const CENTER = SIZE / 2
// Each part's arc: a third of the ring, less a gap either side.
const GAP_DEG = 8
const DOC_SCALE = 0.4

const polar = (deg: number) => {
  const rad = ((deg - 90) * Math.PI) / 180
  return [CENTER + RADIUS * Math.cos(rad), CENTER + RADIUS * Math.sin(rad)]
}

const arc = (index: number) => {
  const start = index * 120 + GAP_DEG / 2
  const end = (index + 1) * 120 - GAP_DEG / 2
  const [x1, y1] = polar(start)
  const [x2, y2] = polar(end)
  return `M ${x1} ${y1} A ${RADIUS} ${RADIUS} 0 0 1 ${x2} ${y2}`
}

interface ProgressRingProps {
  done: Record<Goal, boolean>
  onStart: (goal: Goal) => void
  /** Below the steps: the home page's "More with other plans". */
  children?: ReactNode
}

// Version 6's home visual, merged with the setup checklist: the company
// document in the middle of a ring made of the three parts — each a third of
// the ring, grey until it's done, then in its colour — with the steps beside
// it. The ring is the progress bar and the picture at once. Hovering a step
// thickens its arc and picks out its layer in the document.
export default function ProgressRing({ done, onStart, children }: ProgressRingProps) {
  const [focus, setFocus] = useState<Goal | null>(null)
  const count = doneCount(done)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Typography as="span" size="base-lg" weight="semibold">
          Set up HR Dokumente
        </Typography>
        <Chip label="BASIC PLAN" chipStyle={chipStyles.ACCENT_NEUTRAL} />
      </div>

      <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
        <div style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
          <div style={{ position: 'relative', width: SIZE, height: SIZE }}>
            <svg width={SIZE} height={SIZE} style={{ position: 'absolute', inset: 0 }} aria-hidden>
              {GOALS.map((goal, index) => (
                <path
                  key={goal}
                  d={arc(index)}
                  fill="none"
                  stroke={done[goal] ? GOAL_COLORS[goal] : colorPalette.neutral.lighten2}
                  strokeWidth={focus === goal ? STROKE + 6 : STROKE}
                  strokeLinecap="round"
                  style={{ transition: 'stroke 400ms ease, stroke-width 200ms ease', opacity: focus && focus !== goal ? 0.35 : 1 }}
                />
              ))}
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CompanyDocument colored={done} focus={focus} scale={DOC_SCALE} />
            </div>
          </div>
          <Typography weight="semibold">Your company document</Typography>
          <Typography size="base-sm" color="primary-base">{`${count} of ${GOALS.length} parts done`}</Typography>
        </div>

        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {GOALS.map((goal) => (
            <div key={goal} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <SectionDot color={GOAL_COLORS[goal]}>{`${GOAL_COPY[goal].section} · ${PARTS[goal].result.toUpperCase()}`}</SectionDot>
              <GoalRow
                goal={goal}
                done={done[goal]}
                onStart={() => onStart(goal)}
                highlighted={focus === goal}
                onHover={(hovering) => setFocus(hovering ? goal : null)}
              />
            </div>
          ))}
        </div>
      </div>

      {children}
    </div>
  )
}
