import type { ReactNode } from 'react'
import { ButtonSecondary, Chip, chipStyles, constants, Icon, iconType, Typography } from '@goat-ui/goat-ui-core'
import { GOAL_COLORS, GOAL_COPY } from './goals'
import { doneCount, GOALS, type Goal } from './store'

const { colorPalette } = constants

export function SectionDot({ color, children }: { color: string; children: ReactNode }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: color, flexShrink: 0 }} />
      <Typography as="span" size="base-sm" weight="semibold">
        {children}
      </Typography>
    </span>
  )
}

export function GoalRow({
  goal,
  done,
  onStart,
  highlighted = false,
  onHover,
}: {
  goal: Goal
  done: boolean
  onStart: () => void
  /** Picked out, as when its part is hovered in a home visual. */
  highlighted?: boolean
  onHover?: (hovering: boolean) => void
}) {
  const copy = GOAL_COPY[goal]
  return (
    <div
      onMouseEnter={onHover && (() => onHover(true))}
      onMouseLeave={onHover && (() => onHover(false))}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '12px 16px',
        borderRadius: 8,
        border: `1px solid ${highlighted ? GOAL_COLORS[goal] : colorPalette.neutral.lighten2}`,
        backgroundColor: done ? colorPalette.neutral.lighten5 : colorPalette.white,
        transition: 'border-color 200ms ease',
      }}
    >
      {done ? (
        <Icon type={iconType.CheckCircleFilled} color="success-base" size={24} />
      ) : (
        <span style={{ width: 20, height: 20, margin: 2, borderRadius: '50%', border: `1.5px solid ${colorPalette.neutral.lighten1}`, flexShrink: 0 }} />
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <Typography weight="semibold">{copy.title}</Typography>
        <Typography color="neutral-darken2">{copy.description}</Typography>
      </div>
      <Typography as="span" size="base-sm" color="neutral-darken2">
        5 min
      </Typography>
      {done ? <Chip label="DONE" chipStyle={chipStyles.SEMANTIC_SUCCESS} /> : <ButtonSecondary onClick={onStart}>Start</ButtonSecondary>}
    </div>
  )
}

/** The bar under the checklist's heading: how many of the three goals are done. */
export function ProgressBar({ value }: { value: number }) {
  return (
    <div style={{ height: 6, borderRadius: 3, backgroundColor: colorPalette.neutral.lighten3, overflow: 'hidden' }}>
      <div style={{ height: '100%', width: `${value * 100}%`, borderRadius: 3, backgroundColor: colorPalette.blue.base, transition: 'width 600ms ease' }} />
    </div>
  )
}

interface SetupChecklistProps {
  heading: string
  done: Record<Goal, boolean>
  onStart: (goal: Goal) => void
  /** Below the goals: the home page's "More with other plans". */
  children?: ReactNode
  /** A goal to pick out, and hovering a goal — kept in step with a home visual (versions 3 and 5). */
  highlight?: Goal | null
  onHighlight?: (goal: Goal | null) => void
}

// "Set up HR Dokumente" from the home page, also the body of the goal
// achieved modal ("What would you like to do next?").
export default function SetupChecklist({ heading, done, onStart, children, highlight = null, onHighlight }: SetupChecklistProps) {
  const count = doneCount(done)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Typography as="span" size="base-lg" weight="semibold">
          {heading}
        </Typography>
        <Chip label="BASIC PLAN" chipStyle={chipStyles.ACCENT_NEUTRAL} />
        <span style={{ flex: 1 }} />
        <Typography as="span" color="primary-base">{`${count} of ${GOALS.length} done`}</Typography>
      </div>
      <ProgressBar value={count / GOALS.length} />
      {GOALS.map((goal) => (
        <div key={goal} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <SectionDot color={GOAL_COLORS[goal]}>{GOAL_COPY[goal].section}</SectionDot>
          <GoalRow
            goal={goal}
            done={done[goal]}
            onStart={() => onStart(goal)}
            highlighted={highlight === goal}
            onHover={onHighlight && ((hovering) => onHighlight(hovering ? goal : null))}
          />
        </div>
      ))}
      {children}
    </div>
  )
}
