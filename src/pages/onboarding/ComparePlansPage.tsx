import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ButtonGhost, ButtonPrimary, ButtonSecondary, Chip, chipStyles, constants, Icon, iconType, tourPlacements, Typography } from '@goat-ui/goat-ui-core'
import HrdLayout from './HrdLayout'
import type { OnboardingTourStep } from './OnboardingTour'
import { useGuideTour } from './guideStore'
import { PLAN_LABELS } from './plans'
import { useBasePath, useHelpers } from './paths'
import usePageTour from './usePageTour'

const { colorPalette } = constants

// Sampled from the Figma "Compare plans · Basic": the page and the table's group rows.
const PAGE_COLOR = '#F5F7FC'
const GROUP_COLOR = '#EEF2FC'
// The tint down the user's own plan's column: Basic's chip colour, at its palest.
const CURRENT_PLAN_TINT = colorPalette.blue.lighten5

type Plan = 'basic' | 'collaborate' | 'automate'

/** Each plan's colour, as its chip (PlanChip) has it: the bar along the top of its card, and the current plan's outline. */
const PLAN_ACCENTS: Record<Plan, string> = { basic: colorPalette.blue.base, collaborate: colorPalette.cyan.base, automate: colorPalette.orange.base }

const PLANS: Plan[] = ['basic', 'collaborate', 'automate']

/** ✓ included, – not included, or text (a limit, or a chip such as "Coming soon"). */
type Cell = true | false | string | { chip: string }

interface Row {
  feature: string
  description?: string
  cells: [Cell, Cell, Cell]
}

const ALL: [Cell, Cell, Cell] = [true, true, true]
const COLLABORATE_UP: [Cell, Cell, Cell] = [false, true, true]
const AUTOMATE_ONLY: [Cell, Cell, Cell] = [false, false, true]

const GROUPS: { title: string; rows: Row[] }[] = [
  {
    title: 'DOCUMENTS & TEMPLATES',
    rows: [
      { feature: 'Documents you can create', cells: ['Up to 75 per organisation', 'Unlimited', 'Unlimited'] },
      { feature: 'Legally compliant Haufe templates', cells: ALL },
      { feature: 'Your own templates', description: 'Upload your own documents or customise Haufe templates', cells: ALL },
      { feature: 'Your own layouts', description: 'Logo, fonts, header and footer', cells: ALL },
      { feature: 'Legal change updates', cells: ALL },
      { feature: 'Folders', cells: COLLABORATE_UP },
      { feature: 'Document history and versions', cells: COLLABORATE_UP },
      { feature: 'AI support for templates', cells: COLLABORATE_UP },
    ],
  },
  {
    title: 'TEAMWORK',
    rows: [
      { feature: 'Users', cells: ['Depends on your Haufe Personal Office licence', 'Unlimited', 'Unlimited'] },
      { feature: 'Share and work on documents together', cells: COLLABORATE_UP },
      { feature: 'Approval and information processes', cells: COLLABORATE_UP },
      { feature: 'In-app notifications', cells: COLLABORATE_UP },
      { feature: 'Digital signature with DocuSign', cells: COLLABORATE_UP },
      { feature: 'Digital signature with Adobe Sign', cells: COLLABORATE_UP },
    ],
  },
  {
    title: 'AUTOMATION & INTEGRATIONS',
    rows: [
      { feature: 'Employee master data from CoreConnect', description: 'Names, dates and salaries are filled in automatically', cells: AUTOMATE_ONLY },
      { feature: 'Mail merge', cells: AUTOMATE_ONLY },
      { feature: 'Bulk document creation', cells: AUTOMATE_ONLY },
      { feature: 'Archiving in external tools', cells: AUTOMATE_ONLY },
      { feature: 'Roles, rights and access control', cells: [false, false, { chip: 'COMING SOON' }] },
    ],
  },
  { title: 'SECURITY', rows: [{ feature: 'GDPR compliant, hosted in Germany', cells: ALL }] },
]

// The table's grid: the feature column, then one per plan — shared by the plan cards above it so they line up.
const COLUMNS = '410px repeat(3, 1fr)'

function CellContent({ cell }: { cell: Cell }) {
  if (cell === true) return <Icon type={iconType.CheckOutlined} color="success-base" size={16} />
  if (cell === false)
    return (
      <Typography as="span" color="neutral-lighten1">
        –
      </Typography>
    )
  if (typeof cell === 'string')
    return (
      <Typography as="span" size="base-sm" align="center">
        {cell}
      </Typography>
    )
  return <Chip label={cell.chip} chipStyle={chipStyles.ACCENT_BLUE} />
}

interface PlanCardProps {
  plan: Plan
  description: string
  channel: string
  current?: boolean
  action: ReactNode
}

function PlanCard({ plan, description, channel, current, action }: PlanCardProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        margin: '0 6px',
        padding: '0 18px 18px',
        borderRadius: 8,
        backgroundColor: colorPalette.white,
        border: current ? `2px solid ${PLAN_ACCENTS[plan]}` : `1px solid ${colorPalette.neutral.lighten3}`,
      }}
    >
      <span style={{ display: 'block', height: 6, backgroundColor: PLAN_ACCENTS[plan] }} />
      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Typography as="span" size="heading-md" weight="bold">
          {PLAN_LABELS[plan]}
        </Typography>
        {current && <Chip label="YOUR PLAN" chipStyle={chipStyles.ACCENT_NEUTRAL} />}
      </span>
      <Typography size="base-sm" color="neutral-darken3">
        {description}
      </Typography>
      <span style={{ flex: 1 }} />
      <Typography size="base-sm" color="neutral-darken2">
        {channel}
      </Typography>
      <div>{action}</div>
    </div>
  )
}

// The Figma "Compare plans · Basic": the three plans side by side, the
// feature table under them (the user's plan, Basic, tinted all the way
// down), and a "Not sure which plan fits?" strip. A prototype: the shop,
// sales and talk-to-us buttons don't go anywhere.
const TOUR_STEPS: OnboardingTourStep[] = [
  {
    title: 'Three plans',
    description: 'You’re on Basic. Collaborate adds working together with colleagues; Automate fills your documents with employee data.',
    target: 'plans-columns',
    placement: tourPlacements.BOTTOM,
  },
  {
    title: 'What each plan includes',
    description: 'Compare the features side by side. Your plan, Basic, is tinted all the way down.',
    target: 'plans-table',
    placement: tourPlacements.BOTTOM,
  },
  {
    title: 'Not sure which plan fits?',
    description: 'Talk to us and we’ll help you choose the right plan for your team.',
    target: 'plans-help',
    placement: tourPlacements.TOP,
    finishLabel: 'Finish',
  },
]

export default function ComparePlansPage() {
  const { start, tour } = usePageTour(TOUR_STEPS)
  const { tours } = useHelpers()
  const startTour = tours ? start : undefined
  useGuideTour(startTour)
  const navigate = useNavigate()
  const basePath = useBasePath()
  const cellBackground = (plan: Plan) => (plan === 'basic' ? CURRENT_PLAN_TINT : 'transparent')
  const divider = `1px solid ${colorPalette.neutral.lighten3}`

  return (
    <HrdLayout active="home" onTours={startTour}>
      <div style={{ minHeight: '100%', padding: 32, backgroundColor: PAGE_COLOR, display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
          <ButtonGhost leftIcon={iconType.ChevronLeftOutlined} onClick={() => navigate(`${basePath}/home`)}>
            Back to home
          </ButtonGhost>
          <div>
            <Typography as="h1" size="heading-lg" weight="bold" color="neutral-darken5">
              Compare plans
            </Typography>
            <Typography color="neutral-darken3">You’re on Basic. See what Collaborate and Automate add for your team.</Typography>
          </div>
        </div>

        <div data-tour="plans-columns" style={{ display: 'grid', gridTemplateColumns: COLUMNS }}>
          <div style={{ paddingTop: 12, paddingRight: 48 }}>
            <Typography size="base-lg" weight="semibold">
              Which plan is right for you?
            </Typography>
            <Typography size="base-sm" color="neutral-darken3">
              All plans include Haufe templates, your own layouts and templates, legal updates and hosting in Germany.
            </Typography>
          </div>
          <PlanCard
            plan="basic"
            description="Included with your Haufe Personal Office licence. Create legally compliant documents from Haufe templates."
            channel="Included in Haufe Personal Office"
            current
            action={
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 0' }}>
                <Icon type={iconType.CheckOutlined} color="success-base" size={16} />
                <Typography as="span" color="success-darken1">
                  Current plan
                </Typography>
              </span>
            }
          />
          <PlanCard
            plan="collaborate"
            description="For HR teams that create, share and approve documents together."
            channel="Available in the Haufe Shop"
            action={<ButtonPrimary>Upgrade in shop</ButtonPrimary>}
          />
          <PlanCard
            plan="automate"
            description="Fill documents automatically with employee data and create them in bulk."
            channel="Through our sales team"
            action={<ButtonSecondary>Contact sales</ButtonSecondary>}
          />
        </div>

        <div style={{ borderRadius: 8, border: divider, backgroundColor: colorPalette.white, overflow: 'hidden' }}>
          {GROUPS.map((group, index) => (
            // The tour points at the first group: the whole table is taller than the screen.
            <div key={group.title} data-tour={index === 0 ? 'plans-table' : undefined}>
              <div style={{ padding: '12px 20px', backgroundColor: GROUP_COLOR, borderBottom: divider }}>
                <Typography size="base-sm" weight="semibold" color="primary-darken2">
                  {group.title}
                </Typography>
              </div>
              {group.rows.map((row) => (
                <div key={row.feature} style={{ display: 'grid', gridTemplateColumns: COLUMNS, borderBottom: divider }}>
                  <div style={{ padding: '14px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <Typography>{row.feature}</Typography>
                    {row.description && (
                      <Typography size="base-sm" color="neutral-darken2">
                        {row.description}
                      </Typography>
                    )}
                  </div>
                  {PLANS.map((plan, index) => (
                    <div
                      key={plan}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '14px 20px',
                        textAlign: 'center',
                        backgroundColor: cellBackground(plan),
                      }}
                    >
                      <CellContent cell={row.cells[index]} />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>

        <div
          data-tour="plans-help"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            padding: '20px 24px',
            borderRadius: 8,
            border: divider,
            backgroundColor: colorPalette.white,
          }}
        >
          <div style={{ flex: 1 }}>
            <Typography weight="semibold">Not sure which plan fits?</Typography>
            <Typography size="base-sm" color="neutral-darken3">
              Our team can walk you through the plans and help you choose.
            </Typography>
          </div>
          <ButtonSecondary>Talk to us</ButtonSecondary>
        </div>
      </div>
      {tour}
    </HrdLayout>
  )
}
