import { useState, type ReactNode } from 'react'
import { ButtonGhost, ButtonSecondary, Chip, chipStyles, constants, iconType, Typography } from '@goat-ui/goat-ui-core'
import { GOAL_COLORS } from '../goals'
import PlanChip from '../PlanChip'
import { doneCount, GOALS, type Goal } from '../store'
import { CompanyDocument } from '../version2/parts'
import { RESULT_TINT } from '../version2/partsData'
import LayerBand from './LayerBand'
import { LAYER_COPY, sentence } from './layers'

const { colorPalette } = constants


const DOC_SCALE = 0.86


/** The value a card adds to every document, named as in the company document's legend. */
export function LayerTag({ goal, done }: { goal: Goal; done: boolean }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, opacity: done ? 1 : 0.85 }}>
      <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: GOAL_COLORS[goal] }} />
      <Typography as="span" size="base-sm" weight="semibold" color="neutral-darken2">
        {LAYER_COPY[goal].value.toUpperCase()}
      </Typography>
    </span>
  )
}

/**
 * One of the three starting points, as Option 1's option card: an illustration band, a title in the user's words,
 * what it does, and its button. The band holds the layer's own page (grey and dashed until it's done), and
 * hovering the card picks out its layer in the company document.
 */
function LayerCard({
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
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        padding: 16,
        borderRadius: 8,
        border: `1px solid ${focused ? GOAL_COLORS[goal] : colorPalette.neutral.lighten3}`,
        backgroundColor: colorPalette.white,
        transition: 'border-color 200ms ease',
      }}
    >
      <LayerBand goal={goal} done={done} height={124} />

      <LayerTag goal={goal} done={done} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Typography size="heading-sm" weight="semibold">
          {copy.title}
        </Typography>
        <Typography color="neutral-darken2">{copy.description}</Typography>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, minHeight: 32 }}>
        {done ? <ButtonGhost onClick={onStart}>{copy.again}</ButtonGhost> : <ButtonSecondary onClick={onStart}>{copy.action}</ButtonSecondary>}
        {done ? (
          <Chip label="DONE" chipStyle={chipStyles.SEMANTIC_SUCCESS} leftIcon={iconType.CheckCircleFilled} />
        ) : (
          <Typography as="span" size="base-sm" color="neutral-darken2">
            about 5 min
          </Typography>
        )}
      </div>
    </div>
  )
}

/** A card in "Discover more": a feature from another plan, or the user's own plan, headed by that plan's chip. */
function DiscoverCard({ eyebrow, title, description, action }: { eyebrow: ReactNode; title: string; description: string; action: ReactNode }) {
  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        padding: 16,
        borderRadius: 8,
        border: `1px solid ${colorPalette.neutral.lighten3}`,
        backgroundColor: colorPalette.white,
      }}
    >
      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>{eyebrow}</span>
      <div style={{ flex: 1 }}>
        <Typography weight="semibold">{title}</Typography>
        <Typography size="base-sm" color="neutral-darken2">
          {description}
        </Typography>
      </div>
      <div>{action}</div>
    </div>
  )
}

interface LayerHomeProps {
  done: Record<Goal, boolean>
  onStart: (goal: Goal) => void
  onUpgrade: () => void
}

// Versions 9–11's home: the Figma "Combination" board's two start pages in one.
//  · From Option 1 (floating guidance): "What would you like to do first?" — equal choice cards side by side,
//    each with an illustration band, a title in the user's words and its button; nothing numbered, no order, and
//    any can be started (or started again) at any time. Its "Discover more" row carries the other plans' features
//    and the user's plan.
//  · From Option 2 (product tours): the layer value — each card is a layer of the company document beside them.
//    A card's band holds its layer's page, its tag names the layer the document's legend names, hovering it
//    picks out that layer in the document, and as each is done its layer fills in with its colour. There are no
//    connecting lines or step rows, so nothing reads as a sequence: the document simply gains layers.
// The helpers (tours, the floating guide) are the versions' own; the page is the same in all three.
export default function LayerHome({ done, onStart, onUpgrade }: LayerHomeProps) {
  const [focus, setFocus] = useState<Goal | null>(null)
  const count = doneCount(done)

  return (
    <>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
          padding: '24px 24px 28px',
          borderRadius: 8,
          border: `1px solid ${colorPalette.neutral.lighten3}`,
          background: `linear-gradient(90deg, ${colorPalette.white} 0%, ${colorPalette.white} 62%, ${RESULT_TINT} 100%)`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <Typography size="heading-sm" weight="semibold">
              Documents that are legally sound, on brand and in your words
            </Typography>
            <Typography color="neutral-darken2">Start with whatever matters most to you – everything you set up is applied to every document you create.</Typography>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 24, alignItems: 'stretch' }}>
          <div data-tour="home-layers" style={{ flex: 1, minWidth: 0, display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 16 }}>
            {GOALS.map((goal) => (
              <LayerCard
                key={goal}
                goal={goal}
                done={done[goal]}
                focused={focus === goal}
                onStart={() => onStart(goal)}
                onHover={(hovering) => setFocus(hovering ? goal : null)}
              />
            ))}
          </div>

          <div
            data-tour="home-document"
            style={{ width: 236, flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}
          >
            <CompanyDocument colored={done} focus={focus} scale={DOC_SCALE} />
            <div style={{ textAlign: 'center' }}>
              <Typography weight="semibold">Your company document</Typography>
              <Typography size="base-sm" color="neutral-darken2">
                {count === 0 ? 'Takes shape as you go' : sentence(GOALS.filter((goal) => done[goal]).map((goal) => LAYER_COPY[goal].value))}
              </Typography>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '4px 12px' }}>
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
      </div>

      <div data-tour="home-discover" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Typography size="base-lg" weight="semibold">
          Discover more
        </Typography>
        <div style={{ display: 'flex', gap: 16, alignItems: 'stretch' }}>
          <DiscoverCard
            eyebrow={<PlanChip plan="automate" />}
            title="Fill documents with employee data"
            description="Connect CoreConnect, and names, dates and salaries are filled in automatically."
            action={
              <ButtonSecondary leftIcon={iconType.CrownOutlined} onClick={onUpgrade}>
                Upgrade
              </ButtonSecondary>
            }
          />
          <DiscoverCard
            eyebrow={<PlanChip plan="collaborate" />}
            title="Invite colleagues and share templates"
            description="Work together on documents and company templates."
            action={
              <ButtonSecondary leftIcon={iconType.CrownOutlined} onClick={onUpgrade}>
                Upgrade
              </ButtonSecondary>
            }
          />
          <DiscoverCard
            eyebrow={
              <>
                <Typography as="span" size="base-sm" weight="semibold" color="neutral-darken2">
                  YOUR PLAN
                </Typography>
                <PlanChip plan="basic" />
              </>
            }
            title="Unlimited documents, your own layout and templates"
            description="More than 900 Haufe templates, kept up to date by legal experts."
            action={<ButtonGhost onClick={onUpgrade}>Compare plans</ButtonGhost>}
          />
        </div>
      </div>
    </>
  )
}
