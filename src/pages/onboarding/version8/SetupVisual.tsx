import { useState } from 'react'
import { ButtonSecondary, Chip, chipStyles, constants, Icon, iconType, Typography } from '@goat-ui/goat-ui-core'
import { GOAL_COLORS } from '../goals'
import PlanChip from '../PlanChip'
import { UPGRADES, type Plan } from '../plans'
import { GOALS, type Goal } from '../store'
import { CompanyDocument, MiniPage } from '../version2/parts'
import { DOC_HEIGHT, PARTS, RESULT_TINT } from '../version2/partsData'
import { Connectors } from '../version2/ValueVisual'

const { colorPalette } = constants

// The same geometry as version 2, so its connectors line up: three rows on the left, the document on the right.
const ROW_HEIGHT = 112
const ROW_GAP = 12
const ROWS_HEIGHT = 3 * ROW_HEIGHT + 2 * ROW_GAP
const DOC_TOP = (ROWS_HEIGHT - DOC_HEIGHT) / 2

/** A setup step as a card: its status, its page, what it adds and how long it takes, and its button (or DONE). */
function StepCard({
  goal,
  done,
  focused,
  onStart,
  onHover,
}: {
  goal: Goal
  done: boolean
  focused: boolean
  onStart: () => void
  onHover: (hovering: boolean) => void
}) {
  const part = PARTS[goal]
  return (
    <div
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      style={{
        height: ROW_HEIGHT,
        boxSizing: 'border-box',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '0 16px',
        borderRadius: 8,
        border: `1px solid ${focused ? GOAL_COLORS[goal] : colorPalette.neutral.lighten2}`,
        backgroundColor: done ? colorPalette.neutral.lighten5 : colorPalette.white,
        transition: 'border-color 200ms ease',
      }}
    >
      {done ? (
        <Icon type={iconType.CheckCircleFilled} color="success-base" size={24} />
      ) : (
        <span style={{ width: 20, height: 20, margin: 2, borderRadius: '50%', border: `1.5px solid ${colorPalette.neutral.lighten1}`, flexShrink: 0 }} />
      )}
      <MiniPage goal={goal} done={done} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: GOAL_COLORS[goal], flexShrink: 0 }} />
          <Typography as="span" weight="semibold">
            {part.title}
          </Typography>
          <Typography as="span" size="base-sm" color="neutral-darken2">
            · 5 min
          </Typography>
        </span>
        <Typography color="neutral-darken2">{part.value}</Typography>
      </div>
      <div style={{ flexShrink: 0 }}>
        {done ? <Chip label="DONE" chipStyle={chipStyles.SEMANTIC_SUCCESS} /> : <ButtonSecondary onClick={onStart}>{part.action}</ButtonSecondary>}
      </div>
    </div>
  )
}

/** A feature from another plan: its plan's chip, what it does, and Upgrade. */
export function LockedRow({
  title,
  description,
  plan,
  onUpgrade,
  chipAbove = false,
}: {
  title: string
  description: string
  plan: Plan
  onUpgrade: () => void
  /** Version 9: the plan chip on its own line above the text, instead of beside the title. */
  chipAbove?: boolean
}) {
  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '12px 16px',
        borderRadius: 8,
        border: `1px solid ${colorPalette.neutral.lighten2}`,
        backgroundColor: colorPalette.white,
      }}
    >
      <Icon type={iconType.LockOutlined} color="neutral-darken2" size={24} />
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: chipAbove ? 4 : 0 }}>
        {chipAbove && <PlanChip plan={plan} />}
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Typography as="span" color="neutral-darken3">
            {title}
          </Typography>
          {!chipAbove && <PlanChip plan={plan} />}
        </span>
        <Typography color="neutral-darken2">{description}</Typography>
      </div>
      <ButtonSecondary leftIcon={iconType.CrownOutlined} onClick={onUpgrade}>
        Upgrade
      </ButtonSecondary>
    </div>
  )
}

interface SetupVisualProps {
  done: Record<Goal, boolean>
  onStart: (goal: Goal) => void
  onUpgrade: () => void
}

// Version 8's home: version 2's connected visual with the setup checklist
// folded into it (the Figma "Version 2b"). Each part's row is its setup step —
// status, page, what it adds and how long it takes, and its button — joined by
// its line to the company document; how many are done sits in the header. The
// features from other plans are a strip at the foot of the same card. There's
// no separate checklist, progress bar or plan card.
export default function SetupVisual({ done, onStart, onUpgrade }: SetupVisualProps) {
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
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <Typography size="heading-sm" weight="semibold">
            Set up HR Dokumente – three parts, one company document
          </Typography>
          <Typography color="neutral-darken2">Each part you set up adds to every document you create.</Typography>
        </div>
        <Typography as="span" color="neutral-darken2">{`${count} of ${GOALS.length} done`}</Typography>
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-start' }}>
        <div data-tour="home-setup" style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: ROW_GAP }}>
          {GOALS.map((goal) => (
            <StepCard
              key={goal}
              goal={goal}
              done={done[goal]}
              focused={focus === goal}
              onStart={() => onStart(goal)}
              onHover={(hovering) => setFocus(hovering ? goal : null)}
            />
          ))}
        </div>

        <div style={{ flexShrink: 0 }}>
          <Connectors done={done} focus={focus} />
        </div>

        <div data-tour="home-visual" style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, paddingTop: DOC_TOP }}>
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

      <div
        data-tour="home-upgrades"
        style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 16, borderTop: `1px solid ${colorPalette.neutral.lighten2}` }}
      >
        <Typography size="base-sm" color="neutral-darken2">
          MORE WITH OTHER PLANS – AUTOMATE AND SHARE YOUR COMPANY DOCUMENTS
        </Typography>
        <div style={{ display: 'flex', gap: 16, alignItems: 'stretch' }}>
          {UPGRADES.map((upgrade) => (
            <LockedRow key={upgrade.title} title={upgrade.title} description={upgrade.description} plan={upgrade.plan} onUpgrade={onUpgrade} />
          ))}
        </div>
      </div>
    </div>
  )
}
