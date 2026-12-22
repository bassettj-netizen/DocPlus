import { useEffect, useRef, useState, type CSSProperties, type DragEvent, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ButtonGhost,
  ButtonPrimary,
  Collapsible,
  constants,
  Icon,
  iconType,
  Input,
  RadioGroup,
  radioGroupDirection,
  Select,
  TextArea,
  toastPlacements,
  tourPlacements,
  Typography,
  useNotifications,
} from '@goat-ui/goat-ui-core'
import GoalBar from './GoalBar'
import HrdLayout from './HrdLayout'
import OnboardingTour, { type OnboardingTourStep } from './OnboardingTour'
import { useGuideTour } from './guideStore'
import { useBasePath, useHelpers } from './paths'
import { onboardingStore, useOnboarding } from './store'

const { colorPalette } = constants

// Sampled from the Figma layout editor: the grey panel behind the form, and the blue canvas behind the page.
const PANEL_COLOR = '#F5F7FC'
const CANVAS_COLOR = '#DEE9FF'

type Horizontal = 'left' | 'center' | 'right'
type Vertical = 'top' | 'middle' | 'bottom'
type Section = 'logo' | 'footer'

const MAX_COLUMNS = 3

// The HR Dokumente header's height: the page fills the window below it, so the window never scrolls.
const HEADER_HEIGHT = 80
// How long a Collapsible takes to open, before a tour step can measure the section.
const EXPAND_MS = 300

/** A stand-in logo for trying the editor without a file to hand. */
const SAMPLE_LOGO =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="250" height="56" viewBox="0 0 250 56"><rect x="2" y="8" width="40" height="40" rx="10" fill="${colorPalette.purple.base}"/><text x="22" y="36" font-family="Open Sans, Arial" font-size="20" font-weight="700" fill="white" text-anchor="middle">M</text><text x="54" y="35" font-family="Open Sans, Arial" font-size="20" font-weight="700" fill="#181B21">Mustermann GmbH</text></svg>`,
  )

/** The Figma "Layout tour", without its welcome step: the logo and footer sections, the preview, renaming, ownership and the FAQ. */
const LAYOUT_TOUR_STEPS: OnboardingTourStep[] = [
  {
    title: 'Logo section',
    description: 'Upload an image and choose where it sits in the logo area by selecting its horizontal and vertical alignment.',
    target: 'layout-logo',
    placement: tourPlacements.RIGHT_TOP,
  },
  {
    title: 'Footer section',
    description: 'Choose how many columns you’d like in your footer, and add the text for each.',
    target: 'layout-footer',
    placement: tourPlacements.RIGHT_TOP,
  },
  {
    title: 'Preview your layout',
    description: 'See a live preview of your logo and footer as you build them.',
    target: 'layout-preview',
    placement: tourPlacements.LEFT_TOP,
  },
  {
    title: 'Rename your layout',
    description: 'Change your layout’s name at any time with the pencil next to it.',
    target: 'layout-rename',
    placement: tourPlacements.RIGHT,
  },
  {
    title: 'Layout ownership',
    description: 'Check who can edit this layout, and change it if it’s yours.',
    target: 'layout-ownership',
    placement: tourPlacements.LEFT,
  },
  {
    title: 'Explore our FAQ page',
    description: (
      <>
        If you still have questions, our{' '}
        <a href="#" onClick={(event) => event.preventDefault()} style={{ color: colorPalette.blue.base }}>
          FAQ page
        </a>{' '}
        has all the information you need.
      </>
    ),
    target: 'sidebar-faq',
    placement: tourPlacements.RIGHT_BOTTOM,
    finishLabel: 'Finish',
  },
]

/** Which form section each tour step needs open, so the step points at what it describes. */
const SECTION_FOR_STEP: Partial<Record<number, Section>> = { 0: 'logo', 1: 'footer' }

const LOGO_JUSTIFY: Record<Horizontal, CSSProperties['justifyContent']> = { left: 'flex-start', center: 'center', right: 'flex-end' }
const LOGO_ALIGN: Record<Vertical, CSSProperties['alignItems']> = { top: 'flex-start', middle: 'center', bottom: 'flex-end' }

/** A dashed area on the page that shows its section's name until it has content, as in the Figma preview. */
function PageArea({ label, filled, height, style, children }: { label: string; filled: boolean; height: number; style?: CSSProperties; children?: ReactNode }) {
  return (
    <div
      style={{
        height,
        padding: 8,
        display: 'flex',
        borderRadius: 2,
        border: `1px ${filled ? 'solid transparent' : `dashed ${colorPalette.neutral.lighten1}`}`,
        backgroundColor: filled ? 'transparent' : colorPalette.neutral.lighten5,
        ...style,
      }}
    >
      {filled ? (
        children
      ) : (
        <span style={{ margin: 'auto', letterSpacing: 1 }}>
          <Typography as="span" size="base-sm" color="neutral-darken1">
            {label}
          </Typography>
        </span>
      )}
    </div>
  )
}

/** The grey stand-in lines for the body of a document. */
function BodyLines() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '24px 0' }}>
      {[60, 100, 92, 100, 84, 0, 100, 96, 100, 72, 0, 100, 88, 100, 64].map((width, index) => (
        <span key={index} style={{ height: width ? 6 : 8, width: `${width}%`, borderRadius: 3, backgroundColor: colorPalette.neutral.lighten4 }} />
      ))}
    </div>
  )
}

// The Figma "Layout tour" screens: the company layout editor in HR Dokumente's
// admin area — Logo and Footer sections on the left, a live preview of the
// page on the right — with the goal bar for the layout goal, as the document
// editor has for the first document. On the first visit a six-step tour
// runs over it; the compass in the side menu replays it.
// Saving needs a logo and the first footer column; it completes the layout
// goal and goes back home.
export default function LayoutEditorPage() {
  const navigate = useNavigate()
  const basePath = useBasePath()
  const { notification } = useNotifications()
  const { seenTours } = useOnboarding()

  const [name, setName] = useState('Company layout')
  const [renaming, setRenaming] = useState(false)
  const [owner, setOwner] = useState<string | number>('owner')
  const [logo, setLogo] = useState<{ url: string; name: string }>()
  const [horizontal, setHorizontal] = useState<Horizontal>('left')
  const [vertical, setVertical] = useState<Vertical>('middle')
  const [columns, setColumns] = useState(1)
  const [footer, setFooter] = useState<string[]>(['', '', ''])
  const [openSection, setOpenSection] = useState<Section | null>('logo')
  const fileInput = useRef<HTMLInputElement>(null)

  const [tourOpen, setTourOpen] = useState(false)
  const [tourStep, setTourStep] = useState(0)
  const { tours, autoTours } = useHelpers()

  // The first-visit tour, once the page has laid out so its targets are there.
  useEffect(() => {
    if (!autoTours || seenTours.layout) return
    const timer = window.setTimeout(() => setTourOpen(true), 400)
    return () => window.clearTimeout(timer)
    // Only on arrival: finishing the tour marks it seen, which mustn't restart it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const changeTourStep = (step: number) => {
    const section = SECTION_FOR_STEP[step]
    if (!section || section === openSection) return setTourStep(step)
    // Open the section first, and move on once it's open so the step's cut-out fits it.
    setOpenSection(section)
    window.setTimeout(() => setTourStep(step), EXPAND_MS)
  }

  const closeTour = () => {
    onboardingStore.seeTour('layout')
    setTourOpen(false)
    setTourStep(0)
    setOpenSection('logo')
  }

  const replayTour = () => {
    setTourStep(0)
    setTourOpen(true)
  }
  useGuideTour(tours ? replayTour : undefined)

  const pickLogo = (file?: File) => {
    if (!file || !file.type.startsWith('image/')) return
    setLogo({ url: URL.createObjectURL(file), name: file.name })
  }

  const visibleFooter = footer.slice(0, columns)
  const footerFilled = visibleFooter.some((text) => text.trim())
  const canSave = Boolean(logo) && Boolean(footer[0].trim())
  // Add logo until there's one, then Add footer until its first column has text, then Save.
  const goalStep = !logo ? 0 : !footer[0].trim() ? 1 : 2

  const save = () => {
    onboardingStore.complete('layout')
    notification.success({ title: 'Layout saved!', placement: toastPlacements.TOP_RIGHT })
    navigate(`${basePath}/home`)
  }

  const logoSection = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: 16 }}>
      <Typography color="neutral-darken2">The content at the top of every printed page. We suggest your company logo.</Typography>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Typography size="base-sm" weight="semibold">
          IMAGE *
        </Typography>
        <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/svg+xml" hidden onChange={(event) => pickLogo(event.target.files?.[0])} />
        {logo ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 12px', borderRadius: 8, border: `1px solid ${colorPalette.neutral.lighten2}` }}>
            <img src={logo.url} alt="" style={{ width: 64, height: 32, objectFit: 'contain' }} />
            <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              <Typography as="span">{logo.name}</Typography>
            </span>
            <ButtonGhost onClick={() => setLogo(undefined)} ariaLabel="Remove logo">
              <Icon type={iconType.TrashOutlined} />
            </ButtonGhost>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event: DragEvent) => {
                event.preventDefault()
                pickLogo(event.dataTransfer.files[0])
              }}
              style={{
                all: 'unset',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
                padding: 24,
                borderRadius: 4,
                border: `1px dashed ${colorPalette.neutral.lighten1}`,
                backgroundColor: colorPalette.white,
              }}
            >
              <Icon type={iconType.UploadOutlined} color="neutral-darken2" size={24} />
              <Typography>Click to choose a file or drag and drop it here.</Typography>
              <Typography size="base-sm" color="neutral-darken1">
                JPEG, PNG or SVG, up to 4 MB.
              </Typography>
            </button>
            <div>
              <ButtonGhost onClick={() => setLogo({ url: SAMPLE_LOGO, name: 'mustermann-logo.svg' })}>Use a sample logo</ButtonGhost>
            </div>
          </>
        )}
      </div>
      <RadioGroup
        name="logo-horizontal"
        label="Horizontal alignment"
        uppercase
        direction={radioGroupDirection.ROW}
        options={[
          { label: 'left', value: 'left' },
          { label: 'center', value: 'center' },
          { label: 'right', value: 'right' },
        ]}
        value={horizontal}
        onChange={(event) => setHorizontal(event.target.value as Horizontal)}
      />
      <RadioGroup
        name="logo-vertical"
        label="Vertical alignment"
        uppercase
        direction={radioGroupDirection.ROW}
        options={[
          { label: 'top', value: 'top' },
          { label: 'middle', value: 'middle' },
          { label: 'bottom', value: 'bottom' },
        ]}
        value={vertical}
        onChange={(event) => setVertical(event.target.value as Vertical)}
      />
    </div>
  )

  const footerSection = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: 16 }}>
      <Typography color="neutral-darken2">The content at the bottom of every printed page. It can’t be changed in a document.</Typography>
      <Select
        name="footer-columns"
        label="Columns"
        uppercase
        options={Array.from({ length: MAX_COLUMNS }, (_, index) => ({ label: String(index + 1), value: index + 1 }))}
        value={columns}
        onChange={(value) => setColumns(Number(value))}
      />
      {visibleFooter.map((text, index) => (
        <TextArea
          key={index}
          name={`footer-column-${index + 1}`}
          label={`Content column ${index + 1}`}
          uppercase
          isRequired={index === 0}
          placeholder="Insert text"
          rows={4}
          value={text}
          onChange={(event) => setFooter((current) => current.map((value, i) => (i === index ? event.target.value : value)))}
        />
      ))}
      <Typography size="base-sm" color="neutral-darken2">
        Need guidance? Check our{' '}
        <a href="#" onClick={(event) => event.preventDefault()} style={{ color: colorPalette.blue.base, fontWeight: 600 }}>
          FAQ page
        </a>
      </Typography>
    </div>
  )

  const section = (key: Section, label: string, children: ReactNode) => (
    <div data-tour={`layout-${key}`}>
      <Collapsible
        activeKey={openSection === key ? [key] : []}
        onChange={(keys) => setOpenSection((Array.isArray(keys) ? keys : [keys]).includes(key) ? key : null)}
        items={[{ key, header: <Typography>{label}</Typography>, children }]}
      />
    </div>
  )

  return (
    <HrdLayout active="admin" onTours={tours ? replayTour : undefined}>
      {/* overflow: clip, here and below, so the tour's scrolling to its targets can't shift the page (see OnboardingTour). */}
      <div style={{ display: 'flex', flexDirection: 'column', height: `calc(100vh - ${HEADER_HEIGHT}px)`, overflow: 'clip', backgroundColor: colorPalette.white }}>
        <GoalBar current={goalStep} flow="layout" />

        <div style={{ padding: '16px 32px 0', flexShrink: 0 }}>
          <ButtonGhost onClick={() => navigate(`${basePath}/home`)}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Icon type={iconType.ChevronLeftOutlined} size={16} />
              Back to home
            </span>
          </ButtonGhost>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '8px 32px 16px', flexShrink: 0 }}>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            {renaming ? (
              <div style={{ width: 320 }}>
                <Input
                  name="layout-name"
                  label="Layout name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  onBlur={() => {
                    if (!name.trim()) setName('Company layout')
                    setRenaming(false)
                  }}
                  onKeyDown={(event) => event.key === 'Enter' && (event.target as HTMLInputElement).blur()}
                />
              </div>
            ) : (
              <Typography as="h1" size="heading-md" weight="semibold">
                {name}
              </Typography>
            )}
            {!renaming && (
              <span data-tour="layout-rename">
                <ButtonGhost onClick={() => setRenaming(true)} ariaLabel="Rename layout">
                  <Icon type={iconType.EditFilled} />
                </ButtonGhost>
              </span>
            )}
          </div>
          <div data-tour="layout-ownership" style={{ width: 240 }}>
            <Select
              name="layout-ownership"
              options={[
                { label: 'Only the owner can edit', value: 'owner' },
                { label: 'Everyone can edit', value: 'everyone' },
              ]}
              value={owner}
              onChange={(value) => setOwner(value as string)}
            />
          </div>
          <ButtonPrimary disabled={!canSave} onClick={save}>
            Save
          </ButtonPrimary>
        </div>

        <div style={{ display: 'flex', gap: 16, flex: 1, minHeight: 0, padding: '0 32px 16px', overflow: 'clip' }}>
          <div style={{ width: 460, flexShrink: 0, minHeight: 0, overflowY: 'auto', padding: 16, borderRadius: 8, backgroundColor: PANEL_COLOR, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {section('logo', 'Logo', logoSection)}
            {section('footer', 'Footer', footerSection)}
          </div>

          <div style={{ flex: 1, minWidth: 0, minHeight: 0, overflowY: 'auto', padding: 32, borderRadius: 8, backgroundColor: CANVAS_COLOR, display: 'flex', justifyContent: 'center' }}>
            <div
              data-tour="layout-preview"
              style={{
                width: '100%',
                maxWidth: 520,
                aspectRatio: '210 / 297',
                padding: '24px 40px',
                display: 'flex',
                flexDirection: 'column',
                backgroundColor: colorPalette.white,
                boxShadow: '0 1px 4px rgba(28, 33, 45, 0.12)',
                flexShrink: 0,
              }}
            >
              <PageArea label="LOGO" filled={Boolean(logo)} height={72} style={{ justifyContent: LOGO_JUSTIFY[horizontal], alignItems: LOGO_ALIGN[vertical] }}>
                {logo && <img src={logo.url} alt="Logo" style={{ maxHeight: 40, maxWidth: '50%', objectFit: 'contain' }} />}
              </PageArea>
              <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
                <BodyLines />
              </div>
              <PageArea label="FOOTER" filled={footerFilled} height={72} style={{ gap: 16, borderTop: footerFilled ? `1px solid ${colorPalette.neutral.lighten2}` : undefined }}>
                {visibleFooter.map((text, index) => (
                  <span key={index} style={{ flex: 1, minWidth: 0, whiteSpace: 'pre-line', overflow: 'hidden' }}>
                    <Typography as="span" size="base-sm" color="neutral-darken2">
                      {text}
                    </Typography>
                  </span>
                ))}
              </PageArea>
            </div>
          </div>
        </div>
      </div>

      <OnboardingTour steps={LAYOUT_TOUR_STEPS} open={tourOpen} current={tourStep} onChange={changeTourStep} onClose={closeTour} />
    </HrdLayout>
  )
}
