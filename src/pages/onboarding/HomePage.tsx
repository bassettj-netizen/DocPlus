import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ButtonSecondary, constants, Icon, iconType, tourPlacements, Typography } from '@goat-ui/goat-ui-core'
import helpVideo from '../../assets/onboarding/help-video.png'
import HrdLayout from './HrdLayout'
import type { OnboardingTourStep } from './OnboardingTour'
import { guideStore } from './guideStore'
import { useBasePath, useOnboardingVersion } from './paths'
import { GOAL_COLORS } from './goals'
import PlanChip from './PlanChip'
import type { Plan } from './plans'
import SetupChecklist, { SectionDot } from './SetupChecklist'
import { useOnboarding, type Goal } from './store'
import useGoalStarter from './useGoalStarter'
import usePageTour from './usePageTour'
import ValueVisual from './version2/ValueVisual'
import BuildUpStrip from './version3/BuildUpStrip'
import SetupMap from './version4/SetupMap'
import ExplodedLayers from './version5/ExplodedLayers'
import ProgressRing from './version6/ProgressRing'
import Timeline from './version7/Timeline'
import SetupVisual from './version8/SetupVisual'
import LayerRows from './version9/LayerRows'
import LayerHome from './version9/LayerHome'

const { colorPalette } = constants

// Sampled from the Figma home: the page behind the cards, and the result card's tint.
const PAGE_COLOR = '#F5F7FC'
const RESULT_CARD_COLOR = '#EAEFFA'
const GREY = colorPalette.neutral.lighten2

function Card({ children, style, tour }: { children: ReactNode; style?: React.CSSProperties; tour?: string }) {
  return (
    <div
      data-tour={tour}
      style={{ padding: 24, borderRadius: 8, border: `1px solid ${colorPalette.neutral.lighten3}`, backgroundColor: colorPalette.white, ...style }}
    >
      {children}
    </div>
  )
}

/** A line in a page thumbnail. */
function Line({
  width,
  color,
  height = 4,
  align = 'flex-start',
}: {
  width: string | number
  color: string
  height?: number
  align?: 'flex-start' | 'flex-end'
}) {
  return <span style={{ display: 'block', alignSelf: align, width, height, borderRadius: 2, backgroundColor: color }} />
}

/** The small green tick on a finished thumbnail's corner. */
function DoneTick() {
  return (
    <span style={{ position: 'absolute', top: -10, right: -10, display: 'flex', borderRadius: '50%', backgroundColor: colorPalette.white }}>
      <Icon type={iconType.CheckCircleFilled} color="success-base" size={24} />
    </span>
  )
}

/**
 * A page thumbnail from the home page's "Document + Layout + Company template
 * = Your company document" strip. Dashed and grey until its goal is done, then
 * drawn in the goal's colour with a tick. The result page combines whichever
 * parts are done.
 */
function Thumbnail({ kind, done }: { kind: Goal | 'result'; done: Record<Goal, boolean> }) {
  const finished = kind !== 'result' && done[kind]
  const doc = kind === 'document' || kind === 'result' ? (done.document ? GOAL_COLORS.document : GREY) : undefined
  const layout = kind === 'layout' || kind === 'result' ? (done.layout ? GOAL_COLORS.layout : GREY) : undefined
  const template = kind === 'template' || kind === 'result' ? (done.template ? GOAL_COLORS.template : GREY) : undefined
  const solid = finished || (kind === 'result' && (done.document || done.layout || done.template))
  const border = finished ? GOAL_COLORS[kind as Goal] : solid ? colorPalette.neutral.lighten1 : colorPalette.neutral.lighten1

  let body: ReactNode
  if (kind === 'document') {
    body = [0, 1, 2, 3, 4, 5].map((row) => (
      <span key={row} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <Line width={28} color={finished ? GOAL_COLORS.document : colorPalette.neutral.lighten3} height={3} />
        <Line width={row % 2 ? 52 : 68} color={doc!} height={8} />
      </span>
    ))
  } else if (kind === 'layout') {
    body = (
      <>
        <span style={{ display: 'flex', justifyContent: 'space-between' }}>
          <Line width={32} color={layout!} height={12} />
          {finished && <Line width={36} color={layout!} height={3} />}
        </span>
        <Line width="100%" color={finished ? layout! : colorPalette.neutral.lighten3} height={1} />
        <span style={{ flex: 1 }} />
        <Line width="100%" color={finished ? layout! : colorPalette.neutral.lighten3} height={1} />
        <span style={{ display: 'flex', justifyContent: 'space-between' }}>
          <Line width={52} color={finished ? layout! : GREY} height={3} />
          {finished && <Line width={36} color={layout!} height={3} />}
        </span>
      </>
    )
  } else if (kind === 'template') {
    body = [100, 90, 100, 85, 100, 70, 100, 100].map((width, row) => (
      <Line key={row} width={`${width}%`} color={finished ? template! : colorPalette.neutral.lighten3} height={3} />
    ))
  } else {
    // The result: layout header and footer, template lines, and the document's filled-in values.
    body = (
      <>
        <span style={{ display: 'flex', justifyContent: 'space-between' }}>
          <Line width={28} color={layout!} height={10} />
        </span>
        <Line width="100%" color={layout!} height={1} />
        <Line width={80} color={doc!} height={5} />
        <span style={{ display: 'flex', gap: 6 }}>
          <Line width={20} color={doc!} height={5} />
          <Line width={72} color={template!} height={3} />
        </span>
        {[0, 1, 2, 3].map((row) => (
          <span key={row} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <Line width={row % 2 ? 48 : 40} color={template!} height={3} />
            <Line width={22} color={doc!} height={5} />
            <Line width={row % 2 ? 24 : 36} color={template!} height={3} />
          </span>
        ))}
        <span style={{ flex: 1 }} />
        <Line width="100%" color={layout!} height={1} />
        <Line width={48} color={layout!} height={3} />
      </>
    )
  }

  return (
    <div
      style={{
        position: 'relative',
        width: 128,
        height: 168,
        padding: 10,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        backgroundColor: colorPalette.white,
        border: `1.5px ${solid ? 'solid' : 'dashed'} ${border}`,
        borderRadius: 2,
        transition: 'border-color 400ms ease',
      }}
    >
      {body}
      {finished && <DoneTick />}
    </div>
  )
}

/** The + and = between the thumbnails. */
function Operator({ children }: { children: string }) {
  return (
    <span style={{ fontSize: 32, fontWeight: 600, color: colorPalette.neutral.base, width: 40, textAlign: 'center', alignSelf: 'center' }} aria-hidden>
      {children}
    </span>
  )
}

const BUILDING_BLOCKS: { goal: Goal; title: string; description: string; action: string; operator: string }[] = [
  { goal: 'document', title: 'Document', description: 'Haufe content plus your employee data.', action: 'Create document', operator: '+' },
  { goal: 'layout', title: 'Layout', description: 'Your logo and footer – applied to every document.', action: 'Create layout', operator: '+' },
  {
    goal: 'template',
    title: 'Company template',
    description: 'Your own versions of Haufe templates, reused for every new hire.',
    action: 'Create company template',
    operator: '=',
  },
]

/** A feature from another plan: its plan's chip, what it does, and Upgrade. */
function LockedRow({ title, description, plan, onUpgrade }: { title: string; description: string; plan: Plan; onUpgrade: () => void }) {
  return (
    <div
      style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 16px', borderRadius: 8, border: `1px solid ${colorPalette.neutral.lighten2}` }}
    >
      <Icon type={iconType.LockOutlined} color="neutral-darken2" size={24} />
      <div style={{ flex: 1 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Typography as="span" color="primary-darken2">
            {title}
          </Typography>
          <PlanChip plan={plan} />
        </span>
        <Typography color="neutral-darken2">{description}</Typography>
      </div>
      <ButtonSecondary leftIcon={iconType.CrownOutlined} onClick={onUpgrade}>
        Upgrade
      </ButtonSecondary>
    </div>
  )
}

/** A link out to the HR Dokumente Portal. Flush: no padding, so it lines up with the text above it. */
function ExternalLink({ children, flush = false }: { children: string; flush?: boolean }) {
  return (
    <a
      href="#"
      onClick={(event) => event.preventDefault()}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: flush ? 0 : '4px 8px', color: colorPalette.blue.darken2, textDecoration: 'none' }}
    >
      {children}
      <Icon type={iconType.ExternalLinkOutlined} size={12} color="primary-darken2" />
    </a>
  )
}

// The Figma "Home - Basic": the welcome, the four-part illustration of what
// HR Dokumente builds, the "Set up HR Dokumente" checklist, and the plan and
// help cards. The illustration and checklist follow the user's progress.
// Versions 2–7 try other ways of drawing the illustration:
//  · 2 (ValueVisual), 3 (BuildUpStrip) and 5 (ExplodedLayers) keep it as a
//    full-width picture above the checklist; 3 and 5 leave the buttons to the
//    checklist, and hovering a part there or in the picture picks out both;
//  · 4 (SetupMap), 6 (ProgressRing) and 7 (Timeline) merge the picture and the
//    checklist into one card, in the checklist's place;
//  · 8 (SetupVisual) folds the checklist and the other plans' features into
//    version 2's visual, drops the plan card, and runs "Need a hand?" full width.
// The home's tour, from "Product tours" in the side menu. Each version marks the parts it has; steps for parts a
// version doesn't have (the separate picture in 4, 6 and 7, the plan card in 8) are left out.
const TOUR_STEPS: OnboardingTourStep[] = [
  {
    title: 'What HR Dokumente builds',
    description:
      'Every company document combines three parts: Haufe’s content with your data, your layout, and your own wording. The picture fills in as you set each one up.',
    target: 'home-visual',
    placement: tourPlacements.BOTTOM,
  },
  {
    title: 'Set up HR Dokumente',
    description: 'Start each part from here. Each takes about five minutes, in any order – and once it’s done, it’s added to every document you create.',
    target: 'home-setup',
    placement: tourPlacements.RIGHT,
  },
  {
    title: 'More with other plans',
    description: 'Share templates with colleagues, or fill documents with employee data from CoreConnect, with the Collaborate and Automate plans.',
    target: 'home-upgrades',
    placement: tourPlacements.TOP,
  },
  {
    title: 'Your plan',
    description: 'See what your Basic plan includes, and compare it with the other plans.',
    target: 'home-plan',
    placement: tourPlacements.LEFT,
  },
  {
    title: 'Need a hand?',
    description: 'Watch the introductory video, or find tutorials and product updates on the HR Dokumente Portal.',
    target: 'home-help',
    placement: tourPlacements.TOP,
  },
  {
    title: 'Your documents',
    description: 'Everything you create is saved under Documents, ready to open, export or share.',
    target: 'sidebar-documents',
    placement: tourPlacements.RIGHT,
    finishLabel: 'Finish',
  },
]

export default function HomePage() {
  const { done } = useOnboarding()
  const navigate = useNavigate()
  const basePath = useBasePath()
  const { homeVisual } = useOnboardingVersion()
  // Versions 9–11's homes: the layer cards (10 and 11), or version 8's rows drawn the same way (9).
  const layerRows = homeVisual === 10
  const layered = homeVisual === 9 || layerRows
  // The home's tour is hidden for now: no "Product tours" in its side menu. To bring it back, pass the hook's
  // start to HrdLayout's onTours. Versions 9–11 keep the start page free of helpers: no tour, no floating guide.
  const { tour } = usePageTour(TOUR_STEPS)

  // Back on the home (where the floating guide isn't shown), the guide opens by itself for the next goal started.
  useEffect(() => guideStore.atHome(), [])


  // Compare plans, and the Upgrade buttons on features from other plans, open the plan comparison.
  const comparePlans = () => navigate(`${basePath}/compare-plans`)
  const start = useGoalStarter()
  // The part picked out, shared by the picture and the checklist where they're linked (versions 3 and 5).
  const [focus, setFocus] = useState<Goal | null>(null)
  const linked = homeVisual === 3 || homeVisual === 5
  const merged = homeVisual === 4 || homeVisual === 6 || homeVisual === 7
  const setupInVisual = homeVisual === 8
  // Versions 8 and 9 run "Need a hand?" full width under their one card.
  const wideHelp = setupInVisual || layered

  const moreWithOtherPlans = (
    <div data-tour="home-upgrades" style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
      <Typography size="base-sm" color="primary-darken2">
        MORE WITH OTHER PLANS
      </Typography>
      <LockedRow title="Invite colleagues and share templates" description="Work together on documents and templates." plan="collaborate" onUpgrade={comparePlans} />
      <LockedRow
        title="Fill documents with employee data from CoreConnect"
        description="Names, dates and salaries are filled in automatically."
        plan="automate"
        onUpgrade={comparePlans}
      />
    </div>
  )

  const portalLine = (
    <Typography size="base-sm">
      Make the most of HR Dokumente. You can visit our{' '}
      <a href="#" onClick={(event) => event.preventDefault()} style={{ color: colorPalette.blue.base }}>
        HR Dokumente Portal
      </a>{' '}
      or reach out to us for support.
    </Typography>
  )
  const video = (
    <img
      src={helpVideo}
      alt="Play the introductory video"
      style={{ width: wideHelp ? 384 : '100%', flexShrink: 0, borderRadius: 4, cursor: 'pointer' }}
    />
  )

  // "Need a hand?": in the right-hand column, stacked; in version 8, full width, the video beside its resources;
  // in versions 9–11, no video: one row, with where to find help on the left and the portal's links on the right.
  const needAHand = layered ? (
    <Card tour="home-help" style={{ display: 'flex', gap: 32, alignItems: 'center' }}>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <Typography size="base-lg" weight="semibold">
          Need a hand?
        </Typography>
        <Typography color="neutral-darken2">
          Find tutorials and product news on the{' '}
          <a href="#" onClick={(event) => event.preventDefault()} style={{ color: colorPalette.blue.base }}>
            HR Dokumente Portal
          </a>
          , or reach out to us for support.
        </Typography>
      </div>
      <div style={{ display: 'flex', gap: 24, flexShrink: 0 }}>
        <ExternalLink flush>Video tutorials</ExternalLink>
        <ExternalLink flush>Product updates</ExternalLink>
      </div>
    </Card>
  ) : wideHelp ? (
    <Card tour="home-help" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Typography size="base-lg" weight="semibold">
        Need a hand?
      </Typography>
      <div style={{ display: 'flex', gap: 32, alignItems: 'center' }}>
        {video}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Typography size="base-sm">
            In this short introductory video, you’ll get an overview of the most important features of HR Dokumente – from your first document to your own
            company templates.
          </Typography>
          <div style={{ paddingTop: 8 }}>
            <Typography size="base-sm" weight="semibold">
              DISCOVER MORE
            </Typography>
          </div>
          {portalLine}
          <div style={{ display: 'flex', gap: 16 }}>
            <ExternalLink>Video tutorials</ExternalLink>
            <ExternalLink>Product updates</ExternalLink>
          </div>
        </div>
      </div>
    </Card>
  ) : (
    <Card tour="home-help" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Typography size="base-lg" weight="semibold">
        Need a hand?
      </Typography>
      {video}
      <Typography size="base-sm">In this short introductory video, you’ll get an overview of the most important features of HR Dokumente.</Typography>
      <Typography size="base-sm" weight="semibold">
        DISCOVER MORE
      </Typography>
      {portalLine}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
        <ExternalLink>Video tutorials</ExternalLink>
        <ExternalLink>Product updates</ExternalLink>
      </div>
    </Card>
  )

  return (
    <HrdLayout active="home">
      <div style={{ minHeight: '100%', padding: 32, backgroundColor: PAGE_COLOR, display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div>
          <Typography as="h1" size="heading-lg" weight="bold" color="neutral-darken5">
            {layered ? 'Welcome to HR Dokumente, Lucy! What would you like to do first?' : 'Welcome to HR Dokumente, Lucy'}
          </Typography>
          <Typography color="neutral-darken2">
            {layered
              ? 'Pick a starting point and we’ll guide you step by step. You can change direction at any time.'
              : 'Create HR documents quickly, easily and automatically – with the smart HR tool from Haufe.'}
          </Typography>
        </div>

        {layerRows ? (
          <LayerRows done={done} onStart={start} onUpgrade={comparePlans} />
        ) : layered ? (
          <LayerHome done={done} onStart={start} onUpgrade={comparePlans} />
        ) : setupInVisual ? (
          <SetupVisual done={done} onStart={start} onUpgrade={comparePlans} />
        ) : homeVisual === 2 ? (
          <div data-tour="home-visual">
            <ValueVisual done={done} onStart={start} />
          </div>
        ) : homeVisual === 3 ? (
          <div data-tour="home-visual">
            <BuildUpStrip done={done} focus={focus} onFocus={setFocus} />
          </div>
        ) : homeVisual === 5 ? (
          <div data-tour="home-visual">
            <ExplodedLayers done={done} focus={focus} onFocus={setFocus} />
          </div>
        ) : merged ? null : (
          <div data-tour="home-visual" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            {BUILDING_BLOCKS.map((block) => (
              <Card key={block.goal} style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: 20 }}>
                <div style={{ display: 'flex' }}>
                  <Thumbnail kind={block.goal} done={done} />
                  <span style={{ flex: 1 }} />
                  <Operator>{block.operator}</Operator>
                </div>
                <div style={{ flex: 1 }}>
                  <SectionDot color={GOAL_COLORS[block.goal]}>
                    <Typography as="span" size="heading-sm" weight="semibold">
                      {block.title}
                    </Typography>
                  </SectionDot>
                  <Typography color="neutral-darken2">{block.description}</Typography>
                </div>
                <div>
                  <ButtonSecondary onClick={() => start(block.goal)}>{block.action}</ButtonSecondary>
                </div>
              </Card>
            ))}
            <Card style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: 20, backgroundColor: RESULT_CARD_COLOR }}>
              <Thumbnail kind="result" done={done} />
              <div>
                <Typography size="heading-sm" weight="semibold">
                  Your company document
                </Typography>
                <Typography color="neutral-darken2">Ready to export</Typography>
              </div>
            </Card>
          </div>
        )}

        {wideHelp ? (
          needAHand
        ) : (
          <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
            <Card tour="home-setup" style={{ flex: 1, minWidth: 0 }}>
              {homeVisual === 4 ? (
                <SetupMap done={done} onStart={start}>
                  {moreWithOtherPlans}
                </SetupMap>
              ) : homeVisual === 6 ? (
                <ProgressRing done={done} onStart={start}>
                  {moreWithOtherPlans}
                </ProgressRing>
              ) : homeVisual === 7 ? (
                <Timeline done={done} onStart={start}>
                  {moreWithOtherPlans}
                </Timeline>
              ) : (
                <SetupChecklist
                  heading="Set up HR Dokumente"
                  done={done}
                  onStart={start}
                  highlight={linked ? focus : null}
                  onHighlight={linked ? setFocus : undefined}
                >
                  {moreWithOtherPlans}
                </SetupChecklist>
              )}
            </Card>

            <div style={{ width: 340, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 24 }}>
              <Card tour="home-plan" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Typography as="span" size="base-lg" weight="semibold">
                    Your plan
                  </Typography>
                  <PlanChip plan="basic" />
                </span>
                {['Unlimited documents from 900+ Haufe templates', 'Your own company templates and layout'].map((item) => (
                  <span key={item} style={{ display: 'flex', gap: 12 }}>
                    <Icon type={iconType.CheckOutlined} color="primary-base" size={16} />
                    <Typography as="span">{item}</Typography>
                  </span>
                ))}
                <div>
                  <ButtonSecondary onClick={comparePlans}>Compare plans</ButtonSecondary>
                </div>
              </Card>

              {needAHand}
            </div>
          </div>
        )}
      </div>
      {tour}
    </HrdLayout>
  )
}
