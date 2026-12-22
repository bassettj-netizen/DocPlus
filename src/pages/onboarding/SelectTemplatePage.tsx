import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  ButtonGhost,
  ButtonPrimary,
  ButtonSecondary,
  constants,
  Dropdown,
  EmptyState,
  HEADER_HEIGHT,
  Icon,
  iconType,
  Radio,
  SearchBar,
  tourPlacements,
  Typography,
} from '@goat-ui/goat-ui-core'
import type { ColorValue } from '@goat-ui/goat-ui-core'
import { SOURCE_LABELS, type TemplateSource } from '../archiving/shared/data'
import GoalBar from './GoalBar'
import HrdLayout from './HrdLayout'
import OnboardingTour, { type OnboardingTourStep } from './OnboardingTour'
import { useGuideLift, useGuideTour } from './guideStore'
import { useBasePath, useHelpers } from './paths'
import { onboardingStore, useOnboarding } from './store'
import { availableTemplates } from './templates'

const { colorPalette } = constants

// As in Archiving: Haufe templates get a blue icon, the company's own a cyan one.
const SOURCE_ICON_COLOR: Record<TemplateSource, ColorValue> = { haufe: 'primary-base', 'my-company': 'cyan-base' }

// Sampled from the Figma toolbar behind Continue, as in Archiving.
const TOOLBAR_COLOR = '#DDE5FA'
// The toolbar's height and the page's padding below it: what the floating guide keeps clear of.
const TOOLBAR_CLEARANCE = 64 + 16

type Folder = 'overview' | TemplateSource

const FOLDERS: { key: Folder; label: string }[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'my-company', label: 'My company' },
  { key: 'haufe', label: 'Haufe' },
]

// The Figma tour has "??" placeholders here; this copy fills them in.
const TOUR_STEPS: OnboardingTourStep[] = [
  {
    title: 'Find a template',
    description: 'Browse more than 900 Haufe templates, sorted into folders – or search for one by name. Templates your company creates appear in My company.',
    target: 'template-folders',
    placement: tourPlacements.RIGHT,
  },
  {
    title: 'Choose and continue',
    description: 'Select the template you need, then continue to fill it in for your employee.',
    target: 'template-continue',
    placement: tourPlacements.TOP_RIGHT,
    finishLabel: 'Got it',
  },
]

// The same two steps for the company template goal, worded for adapting a Haufe template. Not in the Figma.
const COMPANY_TEMPLATE_TOUR_STEPS: OnboardingTourStep[] = [
  {
    title: 'Start from a Haufe template',
    description: 'A company template begins as one of more than 900 Haufe templates. Browse the folders, or search for one by name.',
    target: 'template-folders',
    placement: tourPlacements.RIGHT,
  },
  {
    title: 'Choose and adapt',
    description: 'Select the template closest to what you need, then continue to adapt it in the template editor.',
    target: 'template-continue',
    placement: tourPlacements.TOP_RIGHT,
    finishLabel: 'Got it',
  },
]

// The Figma "Template list": Archiving's "Select a template" with the goal
// bar on top and, on the first visit, a two-step tour. With ?goal=template
// (the company template goal) it opens on the Haufe folder, since a company
// template starts from a Haufe one, and has its own two-step tour. The
// account starts with Haufe's templates only: My company is empty until the
// user saves a company template.
export default function SelectTemplatePage() {
  const navigate = useNavigate()
  const basePath = useBasePath()
  const [searchParams] = useSearchParams()
  const companyTemplate = searchParams.get('goal') === 'template'
  const { seenTours, companyTemplates } = useOnboarding()
  const [folder, setFolder] = useState<Folder>(companyTemplate ? 'haufe' : 'overview')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string>()
  const [sort, setSort] = useState<'az' | 'za'>('az')
  const [tourOpen, setTourOpen] = useState(false)
  const [tourStep, setTourStep] = useState(0)
  const { tours, autoTours } = useHelpers()

  // The tour waits a moment for the page to lay out, so its first step finds the folders.
  // Each flow has its own tour, so the company template one shows even after the document one.
  const tourKey = companyTemplate ? 'companyTemplateList' : 'templates'
  useEffect(() => {
    if (!autoTours || seenTours[tourKey]) return
    const timer = window.setTimeout(() => setTourOpen(true), 400)
    return () => window.clearTimeout(timer)
  }, [autoTours, seenTours, tourKey])

  // "Product tours" in the side menu runs the tour again, from the start.
  const replayTour = () => {
    setTourStep(0)
    setTourOpen(true)
  }

  const closeTour = () => {
    setTourOpen(false)
    onboardingStore.seeTour(tourKey)
  }
  useGuideTour(tours ? replayTour : undefined)
  // The floating guide (versions 10 and 11) sits above the Continue toolbar, as in the Figma.
  useGuideLift(TOOLBAR_CLEARANCE)

  const templates = useMemo(() => {
    const query = search.trim().toLowerCase()
    const matching = availableTemplates(companyTemplates).filter(
      (t) => (folder === 'overview' || t.source === folder) && (!query || t.name.toLowerCase().includes(query)),
    )
    return sort === 'az' ? matching : [...matching].reverse()
  }, [companyTemplates, folder, search, sort])

  const handleContinue = () => {
    if (!selectedId) return
    // A company template is adapted in the template editor; a document is filled in in the document editor.
    navigate(companyTemplate ? `${basePath}/template-editor/${selectedId}` : `${basePath}/editor/${selectedId}`)
  }

  return (
    <HrdLayout active="documents" onTours={tours ? replayTour : undefined}>
      {/* Exactly the screen under the header, clipped, so the list scrolls inside it and the tour's scrolling to
          its targets can't shift the page (see OnboardingTour). */}
      <div
        style={{
          height: `calc(100vh - ${HEADER_HEIGHT}px)`,
          overflow: 'clip',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: colorPalette.neutral.lighten5,
        }}
      >
        <GoalBar current={0} flow={companyTemplate ? 'template' : 'document'} />
        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 16, padding: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start' }}>
            <ButtonGhost leftIcon={iconType.ChevronLeftOutlined} onClick={() => navigate(`${basePath}/home`)}>
              Back to documents
            </ButtonGhost>
            <Typography as="h1" size="heading-lg" weight="bold" color="neutral-darken5">
              {companyTemplate ? 'Select a Haufe template to adapt' : 'Select a template'}
            </Typography>
            {companyTemplate && (
              <Typography color="neutral-darken2">Your changes are saved as a company template in My company, ready to reuse for every new hire.</Typography>
            )}
          </div>

          <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 8 }}>
            <div
              style={{
                width: 400,
                flexShrink: 0,
                padding: 16,
                borderRadius: 16,
                backgroundColor: colorPalette.white,
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div data-tour="template-folders" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <Typography size="base-sm" weight="semibold" color="neutral-darken2">
                  FOLDERS
                </Typography>
                {FOLDERS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setFolder(f.key)}
                    style={{
                      all: 'unset',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '4px 8px',
                      borderRadius: 4,
                      backgroundColor: folder === f.key ? colorPalette.neutral.lighten4 : 'transparent',
                    }}
                  >
                    {f.key === 'overview' ? (
                      <Icon type={iconType.ArticleOutlined} size={16} />
                    ) : (
                      <>
                        <Icon type={iconType.ChevronRightOutlined} size={12} />
                        <Icon type={iconType.FolderFilled} size={16} />
                      </>
                    )}
                    <Typography as="span">{f.label}</Typography>
                  </button>
                ))}
              </div>
            </div>

            <div
              style={{
                flex: 1,
                minWidth: 0,
                padding: 16,
                borderRadius: 16,
                backgroundColor: colorPalette.white,
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ flex: 1 }}>
                  <Typography as="span" size="heading-md" weight="semibold">
                    {FOLDERS.find((f) => f.key === folder)?.label}
                  </Typography>
                </div>
                <div style={{ width: 300 }}>
                  <SearchBar placeholder="Search for template" value={search} onChange={setSearch} width="expanded" />
                </div>
              </div>

              <div>
                <Dropdown
                  items={[
                    { key: 'az', label: 'Alphabethical (A-Z)', onClick: () => setSort('az') },
                    { key: 'za', label: 'Alphabethical (Z-A)', onClick: () => setSort('za') },
                  ]}
                >
                  <ButtonGhost leftIcon={iconType.ArrowSwapOutlined} rightIcon={iconType.ChevronDownOutlined}>
                    {sort === 'az' ? 'Alphabethical (A-Z)' : 'Alphabethical (Z-A)'}
                  </ButtonGhost>
                </Dropdown>
              </div>

              <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
                {folder === 'my-company' && companyTemplates.length === 0 && (
                  // A new account has no company templates yet.
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, paddingTop: 32 }}>
                    <EmptyState description="Your company hasn’t created any templates yet. Adapt a Haufe template once and save it here to reuse it for every new hire." />
                    {!companyTemplate && (
                      <ButtonSecondary
                        onClick={() => {
                          // Same page, so it stays mounted: move to the Haufe folder, where a company template starts.
                          setFolder('haufe')
                          navigate(`${basePath}/new/template?goal=template`)
                        }}
                      >
                        Create company template
                      </ButtonSecondary>
                    )}
                  </div>
                )}
                {templates.map((template) => {
                  const selected = template.id === selectedId
                  return (
                    <label
                      key={template.id}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                        padding: '10px 12px',
                        borderRadius: 8,
                        cursor: 'pointer',
                        border: `1px solid ${selected ? colorPalette.blue.base : colorPalette.neutral.lighten2}`,
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Radio name="template" checked={selected} onChange={() => setSelectedId(template.id)} />
                        <Icon type={iconType.LayersHorFilled} size={16} color={SOURCE_ICON_COLOR[template.source]} />
                        <Typography as="span">{template.name}</Typography>
                      </span>
                      <span style={{ paddingLeft: 48 }}>
                        <Typography as="span" size="base-sm" color="neutral-darken2">
                          {[SOURCE_LABELS[template.source], template.folder, template.author, template.updated, template.hiId && `[${template.hiId}]`]
                            .filter(Boolean)
                            .join('  •  ')}
                        </Typography>
                      </span>
                    </label>
                  )
                })}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', padding: 16, borderRadius: 8, backgroundColor: TOOLBAR_COLOR, flexShrink: 0 }}>
            <span data-tour="template-continue">
              <ButtonPrimary disabled={!selectedId} onClick={handleContinue}>
                Continue
              </ButtonPrimary>
            </span>
          </div>
        </div>
      </div>
      <OnboardingTour
        steps={companyTemplate ? COMPANY_TEMPLATE_TOUR_STEPS : TOUR_STEPS}
        open={tourOpen}
        current={tourStep}
        onChange={setTourStep}
        onClose={closeTour}
      />
    </HrdLayout>
  )
}
