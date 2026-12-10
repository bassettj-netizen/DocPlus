import { useState, type ReactNode } from 'react'
import { ButtonSecondary, Chip, chipStyles, constants, Icon, iconType, Typography } from '@goat-ui/goat-ui-core'
import { GOAL_COLORS, GOAL_COPY } from '../goals'
import { ProgressBar } from '../SetupChecklist'
import { doneCount, GOALS, type Goal } from '../store'
import { CompanyDocument } from '../version2/parts'
import { PARTS, RESULT_TINT, upTo } from '../version2/partsData'

const { colorPalette } = constants

const NODE = 28
const PREVIEW_SCALE = 0.3
const RESULT_SCALE = 0.42

function Node({ goal, index, done }: { goal: Goal; index: number; done: boolean }) {
  return (
    <span
      style={{
        width: NODE,
        height: NODE,
        borderRadius: '50%',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: `2px solid ${GOAL_COLORS[goal]}`,
        backgroundColor: done ? GOAL_COLORS[goal] : colorPalette.white,
        color: done ? colorPalette.white : colorPalette.neutral.darken3,
        fontSize: 13,
        fontWeight: 600,
        transition: 'background-color 400ms ease',
      }}
    >
      {done ? <Icon type={iconType.CheckOutlined} size={16} color="white" /> : index + 1}
    </span>
  )
}

/** The rail between two nodes: in the earlier part's colour once it's done, dashed grey until then. */
function Rail({ goal, done }: { goal: Goal; done: boolean }) {
  return (
    <span
      style={{
        flex: 1,
        width: 0,
        minHeight: 16,
        borderLeft: `2px ${done ? 'solid' : 'dashed'} ${done ? GOAL_COLORS[goal] : colorPalette.neutral.lighten1}`,
        transition: 'border-color 400ms ease',
      }}
    />
  )
}

interface TimelineProps {
  done: Record<Goal, boolean>
  onStart: (goal: Goal) => void
  /** Below the timeline: the home page's "More with other plans". */
  children?: ReactNode
}

// Version 7's home visual, in place of the setup checklist: a vertical
// timeline from a Haufe document to your company document. Each step has a
// numbered node on the rail (filled and ticked once done), what it adds, its
// button, and a small page showing the document after that step — faint
// until the step is done. The rail fills with each finished part's colour and
// ends at your company document, drawn from what's actually done. Hovering a
// step picks out its layer there.
export default function Timeline({ done, onStart, children }: TimelineProps) {
  const [focus, setFocus] = useState<Goal | null>(null)
  const count = doneCount(done)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Typography as="span" size="base-lg" weight="semibold">
          Build your company document
        </Typography>
        <Chip label="BASIC PLAN" chipStyle={chipStyles.ACCENT_NEUTRAL} />
        <span style={{ flex: 1 }} />
        <Typography as="span" color="primary-base">{`${count} of ${GOALS.length} done`}</Typography>
      </div>
      <ProgressBar value={count / GOALS.length} />

      <div style={{ display: 'flex', flexDirection: 'column', marginTop: 8 }}>
        {GOALS.map((goal, index) => {
          const part = PARTS[goal]
          return (
            <div key={goal} onMouseEnter={() => setFocus(goal)} onMouseLeave={() => setFocus(null)} style={{ display: 'flex', gap: 16, alignItems: 'stretch' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: NODE }}>
                <Node goal={goal} index={index} done={done[goal]} />
                <Rail goal={goal} done={done[goal]} />
              </div>
              <div
                style={{
                  flex: 1,
                  minWidth: 0,
                  display: 'flex',
                  gap: 16,
                  alignItems: 'flex-start',
                  padding: '4px 12px 20px',
                  marginBottom: 4,
                  borderRadius: 8,
                  backgroundColor: focus === goal ? colorPalette.neutral.lighten5 : 'transparent',
                  transition: 'background-color 200ms ease',
                }}
              >
                <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <Typography size="base-sm" weight="semibold" color="neutral-darken2">
                    {`${GOAL_COPY[goal].section} · ${part.result.toUpperCase()}`}
                  </Typography>
                  <Typography weight="semibold">{GOAL_COPY[goal].title}</Typography>
                  <Typography color="neutral-darken2">{part.value}</Typography>
                  <div style={{ marginTop: 8 }}>
                    {done[goal] ? (
                      <Chip label="DONE" chipStyle={chipStyles.SEMANTIC_SUCCESS} />
                    ) : (
                      <ButtonSecondary onClick={() => onStart(goal)}>{part.action}</ButtonSecondary>
                    )}
                  </div>
                </div>
                <div style={{ opacity: done[goal] ? 1 : 0.45, transition: 'opacity 400ms ease' }}>
                  <CompanyDocument colored={upTo(goal)} scale={PREVIEW_SCALE} />
                </div>
              </div>
            </div>
          )
        })}

        <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
          <span
            style={{
              width: NODE,
              height: NODE,
              borderRadius: '50%',
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: count === GOALS.length ? colorPalette.blue.base : colorPalette.neutral.lighten3,
            }}
          >
            <Icon type={iconType.ArticleFilled} size={16} color="white" />
          </span>
          <div style={{ flex: 1, display: 'flex', gap: 16, alignItems: 'center', padding: 16, borderRadius: 8, backgroundColor: RESULT_TINT }}>
            <div style={{ flex: 1 }}>
              <Typography weight="semibold">Your company document</Typography>
              <Typography color="neutral-darken2">
                {count === GOALS.length
                  ? 'Legally sound, on brand, in your words – every time.'
                  : `${count} of ${GOALS.length} parts ready. Each part you add appears in every document.`}
              </Typography>
            </div>
            <CompanyDocument colored={done} focus={focus} scale={RESULT_SCALE} />
          </div>
        </div>
      </div>

      {children}
    </div>
  )
}
