import { useState } from 'react'
import { ButtonGhost, ButtonSecondary, Chip, chipStyles, constants, iconType, Typography } from '@goat-ui/goat-ui-core'
import { GOAL_COLORS } from '../goals'
import { UPGRADES } from '../plans'
import { doneCount, GOALS, type Goal } from '../store'
import { CompanyDocument } from '../version2/parts'
import { DOC_HEIGHT, RESULT_TINT } from '../version2/partsData'
import { Connectors } from '../version2/ValueVisual'
import { LockedRow } from '../version8/SetupVisual'
import LayerBand from './LayerBand'
import { LayerTag } from './LayerHome'
import { LAYER_COPY, sentence } from './layers'

const { colorPalette } = constants

// Version 8's geometry, so version 2's connectors line up: three rows on the left, the document on the right.
const ROW_HEIGHT = 112
const ROW_GAP = 12
const ROWS_HEIGHT = 3 * ROW_HEIGHT + 2 * ROW_GAP
const DOC_TOP = (ROWS_HEIGHT - DOC_HEIGHT) / 2

/**
 * A layer as a row: its coloured band with its page, the value it adds, what it gives you, and its button (or DONE
 * and its "again"). Hovering it picks out its layer and line in the company document.
 */
function LayerRow({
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
  const copy = LAYER_COPY[goal]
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
        padding: 12,
        borderRadius: 8,
        border: `1px solid ${focused ? GOAL_COLORS[goal] : colorPalette.neutral.lighten3}`,
        backgroundColor: colorPalette.white,
        transition: 'border-color 200ms ease',
      }}
    >
      <LayerBand goal={goal} done={done} width={136} height={ROW_HEIGHT - 24} scale={0.95} />
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <LayerTag goal={goal} done={done} />
        <Typography weight="semibold">{copy.title}</Typography>
        <Typography size="base-sm" color="neutral-darken2">
          {copy.benefit}
        </Typography>
      </div>
      <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
        {done ? (
          <>
            <Chip label="DONE" chipStyle={chipStyles.SEMANTIC_SUCCESS} leftIcon={iconType.CheckCircleFilled} />
            <ButtonGhost onClick={onStart}>{copy.again}</ButtonGhost>
          </>
        ) : (
          <>
            <Typography as="span" size="base-sm" color="neutral-darken2">
              about 5 min
            </Typography>
            <ButtonSecondary onClick={onStart}>{copy.action}</ButtonSecondary>
          </>
        )}
      </div>
    </div>
  )
}

interface LayerRowsProps {
  done: Record<Goal, boolean>
  onStart: (goal: Goal) => void
  onUpgrade: () => void
}

// Version 9's home: version 8's layout — the layers as rows on the left, each joined by its line to the company
// document on the right, and the features from other plans along the foot of the same card — drawn with versions
// 9–11's visuals: each row's coloured band with its layer's page, the value it adds as its tag, and the document's
// legend and caption in the same values. There's no count or checklist circle: any row can be started, in any order.
export default function LayerRows({ done, onStart, onUpgrade }: LayerRowsProps) {
  const [focus, setFocus] = useState<Goal | null>(null)
  const count = doneCount(done)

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
          Documents that are legally sound, on brand and in your words
        </Typography>
        <Typography color="neutral-darken2">Start with whatever matters most to you – everything you set up is applied to every document you create.</Typography>
      </div>

      <div style={{ display: 'flex', alignItems: 'flex-start' }}>
        <div data-tour="home-layers" style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: ROW_GAP }}>
          {GOALS.map((goal) => (
            <LayerRow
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

        <div data-tour="home-document" style={{ flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, paddingTop: DOC_TOP }}>
          <CompanyDocument colored={done} focus={focus} />
          <div style={{ textAlign: 'center' }}>
            <Typography weight="semibold">Your company document</Typography>
            <Typography size="base-sm" color="neutral-darken2">
              {count === 0 ? 'Takes shape as you go' : sentence(GOALS.filter((goal) => done[goal]).map((goal) => LAYER_COPY[goal].value))}
            </Typography>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            {GOALS.map((goal) => (
              <span
                key={goal}
                onMouseEnter={() => setFocus(goal)}
                onMouseLeave={() => setFocus(null)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 4, opacity: done[goal] ? 1 : 0.5, cursor: 'default' }}
              >
                <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: GOAL_COLORS[goal] }} />
                <Typography as="span" size="base-sm">
                  {LAYER_COPY[goal].value}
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
            <LockedRow key={upgrade.title} title={upgrade.title} description={upgrade.description} plan={upgrade.plan} onUpgrade={onUpgrade} chipAbove />
          ))}
        </div>
      </div>
    </div>
  )
}
