import type { ReactNode } from 'react'
import {
  ButtonGhost,
  ButtonSecondary,
  buttonPlacements,
  buttonVariants,
  Chip,
  chipStyles,
  constants,
  FloatingButton,
  Icon,
  iconType,
  ProgressIndicator,
  progressIndicatorVariants,
  Typography,
} from '@goat-ui/goat-ui-core'
import { FLOWS, type GoalFlow } from './flows'
import { GOAL_COLORS } from './goals'
import { guideStore, useGuide } from './guideStore'
import { useHelpers } from './paths'
import { doneCount, GOALS, useOnboarding, type Goal } from './store'
import useGoalStarter from './useGoalStarter'
import { LAYER_COPY } from './version9/layers'

const { colorPalette } = constants

const EDGE = 24
const BUTTON_HEIGHT = 32
const PANEL_WIDTH = 340
// Under modals and the tours' masks (1000 and up), over the page.
const Z_INDEX = 900
const SHADOW = '0 8px 24px rgba(28, 33, 45, 0.16), 0 1px 3px rgba(28, 33, 45, 0.08)'

/** Which layer each flow adds; the work aid's contract is a document. */
const FLOW_GOAL: Record<GoalFlow, Goal> = { document: 'document', workAid: 'document', template: 'template', layout: 'layout' }

/** Each flow's steps in the panel: the step bar's steps (FLOWS), told the way the Figma "Floating guidance" tells them. */
const STEP_COPY: Record<GoalFlow, { title: string; text: string }[]> = {
  document: [
    {
      title: 'Select a template',
      text: 'Pick the template you need. Haufe templates are written and kept up to date by legal experts; “My company” holds your own versions. Use search or the folders, then click “Continue”.',
    },
    {
      title: 'Fill in the fields',
      text: 'Work through the sections on the left – each shows how many fields are done. Your entries appear in the document straight away; check the result in “PDF preview”.',
    },
    {
      title: 'Export your document',
      text: 'Click “Export” in the top bar to download it as PDF or Word. “Save” keeps it, so you can come back and edit it at any time.',
    },
  ],
  template: [
    {
      title: 'Choose a Haufe template',
      text: 'A company template starts from one of more than 900 Haufe templates. Pick the one closest to what you need, then click “Continue”.',
    },
    {
      title: 'Adapt it to your company',
      text: 'Change the wording in the text blocks, add input fields, and use logic to show text only when it applies. The Haufe content stays legally checked.',
    },
    {
      title: 'Save it for your company',
      text: 'Click “Save”. It appears in “My company”, ready to reuse for every new hire.',
    },
  ],
  layout: [
    { title: 'Add your logo', text: 'Upload your logo and choose where it sits in the header. The preview on the right shows it straight away.' },
    { title: 'Add your footer', text: 'Add your company’s details – address, register number, bank – in up to three columns.' },
    { title: 'Save your layout', text: 'Click “Save”. Your logo and footer are added to every document you create from now on.' },
  ],
  workAid: [
    { title: 'Template chosen', text: 'You picked the Fortbildungsvertrag in your Personal Office work aid.' },
    { title: 'Fill in the fields', text: 'Work through the sections on the left. Your entries appear in the contract on the right straight away.' },
    { title: 'Export your contract', text: 'Click “Export” in the top bar to download the finished contract as PDF or Word.' },
  ],
}

/** A step's text with the words it quotes – the buttons, folders and views it names – in semibold. */
function Emphasised({ text }: { text: string }) {
  return (
    <>
      {text.split(/(“[^”]+”)/).map((part, index) =>
        part.startsWith('“') ? (
          <span key={index} style={{ fontWeight: 600 }}>
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  )
}

/** What the flow adds to every document, in a sentence. */
function LayerNote({ goal }: { goal: Goal }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: GOAL_COLORS[goal], flexShrink: 0 }} />
      <Typography as="span" size="base-sm" color="neutral-darken2">
        {LAYER_COPY[goal].benefit}
      </Typography>
    </span>
  )
}

/** In a flow: its steps, the one in progress told in full, and (version 11) the page's tour. */
function FlowSteps({ flow, step, showAround }: { flow: GoalFlow; step: number; showAround?: ReactNode }) {
  const copy = STEP_COPY[flow]
  const finished = step >= copy.length
  return (
    <>
      <ProgressIndicator
        variant={progressIndicatorVariants.VERTICAL}
        // The steps stacked, as in the Figma panel ('column': the directions enum isn't exported).
        direction="column"
        current={Math.min(step, copy.length - 1)}
        items={copy.map((item, index) => ({
          title: item.title,
          uppercase: false,
          // GOAT-UI types the description as a string but renders whatever it's given, so the quoted words can be
          // set in semibold.
          description: index === step ? (<Emphasised text={item.text} /> as unknown as string) : undefined,
        }))}
      />
      {finished ? (
        <Typography size="base-sm" color="neutral-darken2">
          All done – it’s now part of every document you create.
        </Typography>
      ) : (
        showAround && <div style={{ paddingLeft: 32 }}>{showAround}</div>
      )}
    </>
  )
}

/** Outside a flow (Compare plans): the three layers, any of which can be started, in any order. */
function Overview({ showAround }: { showAround?: ReactNode }) {
  const { done } = useOnboarding()
  const start = useGoalStarter()
  return (
    <>
      <Typography size="base-sm" color="neutral-darken2">
        Start with whatever matters most to you – we’ll guide you through each in about five minutes.
      </Typography>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {GOALS.map((goal) => (
          <div
            key={goal}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 8px 8px 10px',
              borderRadius: 8,
              border: `1px solid ${colorPalette.neutral.lighten3}`,
              borderLeft: `3px solid ${GOAL_COLORS[goal]}`,
              backgroundColor: done[goal] ? colorPalette.neutral.lighten5 : colorPalette.white,
            }}
          >
            {done[goal] ? (
              <Icon type={iconType.CheckCircleFilled} color="success-base" size={20} />
            ) : (
              <span style={{ width: 16, height: 16, margin: 2, borderRadius: '50%', border: `1.5px solid ${colorPalette.neutral.lighten1}`, flexShrink: 0 }} />
            )}
            <div style={{ flex: 1, minWidth: 0 }}>
              <Typography size="base-sm" weight="semibold">
                {LAYER_COPY[goal].title}
              </Typography>
              <Typography size="base-sm" color="neutral-darken2">
                {LAYER_COPY[goal].value}
              </Typography>
            </div>
            {done[goal] ? <Chip label="DONE" chipStyle={chipStyles.SEMANTIC_SUCCESS} leftIcon={iconType.CheckCircleFilled} /> : <ButtonGhost onClick={() => start(goal)}>Start</ButtonGhost>}
          </div>
        ))}
      </div>
      {showAround && <div>{showAround}</div>}
    </>
  )
}

// The Figma "Floating guidance" (versions 10 and 11): a "Getting started n/3" button in the bottom right of every
// HR Dokumente screen, and the panel it opens. In a goal's flow the panel lists that flow's steps — the step bar's
// steps, which it replaces — with the one in progress told in full; it opens by itself when a goal is
// started. Outside a flow it lists the three layers, startable in any order, like the home's cards. It isn't shown
// on the start page itself (OnboardingRoutes).
//
// Version 11 adds the product tours to it: where the page has a tour, the panel offers "Show me around", which
// hides the panel, runs the tour, and brings the panel back afterwards. The guide always steps aside for a tour.
export default function FloatingGuide() {
  const { tours } = useHelpers()
  const { flow, step, open, pageTour, tourOpen, lift } = useGuide()
  const { done } = useOnboarding()

  if (tourOpen) return null

  const goal = flow ? FLOW_GOAL[flow] : null
  const showAround =
    tours && pageTour ? (
      <ButtonSecondary leftIcon={iconType.CompassOutlined} onClick={() => guideStore.showAround()}>
        Show me around
      </ButtonSecondary>
    ) : undefined
  const count = doneCount(done)
  const bottom = EDGE + lift

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-label="Getting started"
          // For index.css: the steps' descriptions in full.
          className="onboarding-guide"
          style={{
            position: 'fixed',
            right: EDGE,
            bottom: bottom + BUTTON_HEIGHT + 12,
            zIndex: Z_INDEX,
            width: PANEL_WIDTH,
            maxHeight: `calc(100vh - ${bottom + EDGE + BUTTON_HEIGHT + 96}px)`,
            overflowY: 'auto',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            padding: 16,
            borderRadius: 8,
            backgroundColor: colorPalette.white,
            boxShadow: SHADOW,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <Typography size="base-lg" weight="semibold">
              {flow ? FLOWS[flow].label : count === GOALS.length ? 'You’re all set' : 'Getting started'}
            </Typography>
            {goal && <LayerNote goal={goal} />}
          </div>
          {flow ? <FlowSteps flow={flow} step={step} showAround={showAround} /> : <Overview showAround={showAround} />}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <ButtonGhost onClick={() => guideStore.setOpen(false)}>Hide</ButtonGhost>
          </div>
        </div>
      )}

      <div style={{ position: 'relative', zIndex: Z_INDEX }}>
        <FloatingButton
          placement={buttonPlacements.BOTTOM_RIGHT}
          offset={[EDGE, bottom]}
          button={{
            variant: buttonVariants.SECONDARY,
            props: {
              children: `Getting started ${count}/${GOALS.length}`,
              leftIcon: iconType.RocketOutlined,
              rightIcon: open ? iconType.ChevronDownOutlined : iconType.ChevronUpOutlined,
              onClick: () => guideStore.setOpen(!open),
            },
          }}
        />
      </div>
    </>
  )
}
