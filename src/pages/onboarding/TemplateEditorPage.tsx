import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ButtonGhost,
  ButtonPrimary,
  ButtonSecondary,
  Chip,
  chipStyles,
  constants,
  Dropdown,
  Icon,
  iconType,
  Input,
  Select,
  Tabs,
  toastPlacements,
  tourPlacements,
  Typography,
  useNotifications,
} from '@goat-ui/goat-ui-core'
import DocumentPreview from '../archiving/shared/DocumentPreview'
import GoalBar from './GoalBar'
import HrdLayout from './HrdLayout'
import OnboardingTour, { type OnboardingTourStep } from './OnboardingTour'
import { useGuideTour } from './guideStore'
import { useBasePath, useHelpers } from './paths'
import { onboardingStore, useOnboarding } from './store'
import { findTemplate } from './templates'

const { colorPalette } = constants

// Sampled from the Figma template editor: the grey panel behind the blocks, and the blue canvas behind the page.
const PANEL_COLOR = '#F5F7FC'
const CANVAS_COLOR = '#DEE9FF'
// The HR Dokumente header's height: the page fills the window below it, so the window never scrolls.
const HEADER_HEIGHT = 80

const COMPANY_LAYOUT = 'Mustermann GmbH'

type Tab = 'structure' | 'fields' | 'logic'

interface Block {
  id: string
  name: string
  /** The logic question that decides whether the block is shown. */
  logic?: number
}

// The Fortbildungsvertrag's text blocks — the document every editor in this prototype previews.
const INITIAL_BLOCKS: Block[] = [
  { id: 'title', name: 'Vertragstitel' },
  { id: 'parties', name: 'Vertragsparteien' },
  { id: 's1', name: '§ 1 Art und Dauer der Fortbildung' },
  { id: 's2', name: '§ 2 Freistellung und Vergütung' },
  { id: 's3', name: '§ 3 Lehrgangskosten' },
  { id: 's4', name: '§ 4 Rückerstattung bei Ausscheiden vor Abschluss der Fortbildung', logic: 1 },
  { id: 's4b', name: '§ 4 Keine Rückerstattung', logic: 1 },
  { id: 's5', name: '§ 5 Abtretung' },
  { id: 's6', name: '§ 6 Schlussbestimmungen / Nebenabreden / Schriftform' },
  { id: 'signatures', name: 'Unterschriften' },
]

const FIELD_TYPES = [
  { label: 'Text', value: 'text' },
  { label: 'Amount', value: 'amount' },
  { label: 'Date', value: 'date' },
  { label: 'Number', value: 'number' },
]

const INITIAL_FIELDS = [
  { name: 'Arbeitgeber', type: 'text' },
  { name: 'Vorname Arbeitnehmerin', type: 'text' },
  { name: 'Nachname Arbeitnehmerin', type: 'text' },
  { name: 'Total', type: 'amount' },
  { name: 'Kostenübernahme Betrag', type: 'amount' },
  { name: 'Unterrichtskosten Betrag', type: 'amount' },
  { name: 'Vergütungsfortzahlung', type: 'amount' },
  { name: 'Fahrt- und Übernachtungskosten Betrag', type: 'amount' },
]

const QUESTIONS = [
  {
    number: 1,
    question: 'Auf wessen Wunsch erfolgt die Teilnahme an der Fortbildung?',
    answers: ['Auf Wunsch des Arbeitgebers', 'Auf Wunsch der Arbeitnehmerin'],
    effect: 'Decides which § 4 is shown: repayment only applies when the employee asked for the training.',
  },
  {
    number: 2,
    question: 'Geschlecht der Arbeitnehmerin / des Arbeitnehmers',
    answers: ['männlich', 'weiblich', 'divers'],
    effect: 'Chooses the gendered wording throughout the text.',
  },
]

/** The Figma "Company templates tour", without its welcome step: the editor's parts, its actions, then where to go next. */
const TEMPLATE_TOUR_STEPS: OnboardingTourStep[] = [
  {
    title: 'Add new text blocks',
    description: 'Create new template content by adding text blocks.',
    target: 'template-add-block',
    placement: tourPlacements.RIGHT,
  },
  {
    title: 'Text editor',
    description: 'Add or change the text as you like here, including special fields such as input fields and gendered wording.',
    target: 'template-text',
    placement: tourPlacements.LEFT_TOP,
  },
  {
    title: 'Input fields tab',
    description: 'Give your input fields a type and add hints that help whoever fills in a document later.',
    target: 'template-tab-fields',
    placement: tourPlacements.RIGHT,
  },
  {
    title: 'Logic tab',
    description: 'The questions that make your template smart. Instead of keeping several versions of a template, define a question here — its answer decides which text blocks are shown.',
    target: 'template-tab-logic',
    placement: tourPlacements.RIGHT,
  },
  {
    title: 'Actions',
    description: 'Rename, move, save as a copy or delete your template — depending on your permissions and plan.',
    target: 'template-actions',
    placement: tourPlacements.RIGHT,
  },
  {
    title: 'Template ownership',
    description: 'Check who can edit this template, and change it if it’s yours.',
    target: 'template-ownership',
    placement: tourPlacements.LEFT,
  },
  {
    title: 'Save your changes',
    description: 'Once you’ve made changes to your template, don’t forget to save them here.',
    target: 'template-save',
    placement: tourPlacements.LEFT,
  },
  {
    title: 'Documents',
    description: 'When your template is ready, create documents from it here.',
    target: 'sidebar-documents',
    placement: tourPlacements.RIGHT,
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

/** Which tab each tour step needs open, so the step points at what it describes. */
const TAB_FOR_STEP: Partial<Record<number, Tab>> = { 0: 'structure', 1: 'structure' }

function Card({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 16, borderRadius: 8, border: `1px solid ${colorPalette.neutral.lighten3}`, backgroundColor: colorPalette.white }}>
      {children}
    </div>
  )
}

// The Figma "Company templates tour" screens: the template editor in HR
// Dokumente's admin area, where a Haufe template is adapted into a company
// template. Template structure (text blocks), Input fields and Logic tabs on
// the left, the template's text on the right, with its fields highlighted —
// editable in place. The goal bar shows the company template flow. On the
// first visit a nine-step tour runs over it; the compass in the side menu
// replays it. Save stores it in My company, completing the company
// template goal, and goes back home.
export default function TemplateEditorPage() {
  const navigate = useNavigate()
  const basePath = useBasePath()
  const { templateId } = useParams()
  const { notification } = useNotifications()
  const { seenTours, companyTemplates } = useOnboarding()
  const template = findTemplate(templateId, companyTemplates)

  const [name, setName] = useState(`${template.name} – ${COMPANY_LAYOUT}`)
  const [renaming, setRenaming] = useState(false)
  const [owner, setOwner] = useState<string | number>('everyone')
  const [tab, setTab] = useState<Tab>('structure')
  const [blocks, setBlocks] = useState(INITIAL_BLOCKS)
  const [addedCount, setAddedCount] = useState(0)
  const [fields, setFields] = useState(INITIAL_FIELDS.map((field) => ({ ...field, hint: '' })))

  const [tourOpen, setTourOpen] = useState(false)
  const [tourStep, setTourStep] = useState(0)
  const { tours, autoTours } = useHelpers()

  // The first-visit tour, once the page has laid out so its targets are there.
  useEffect(() => {
    if (!autoTours || seenTours.templateEditor) return
    const timer = window.setTimeout(() => setTourOpen(true), 400)
    return () => window.clearTimeout(timer)
    // Only on arrival: finishing the tour marks it seen, which mustn't restart it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const changeTourStep = (step: number) => {
    const needed = TAB_FOR_STEP[step]
    if (needed) setTab(needed)
    setTourStep(step)
  }

  const closeTour = () => {
    onboardingStore.seeTour('templateEditor')
    setTourOpen(false)
    setTourStep(0)
  }

  const replayTour = () => {
    setTab('structure')
    setTourStep(0)
    setTourOpen(true)
  }
  useGuideTour(tours ? replayTour : undefined)

  const addBlock = () => {
    const number = addedCount + 1
    setAddedCount(number)
    setBlocks((current) => [...current.slice(0, -1), { id: `new-${number}`, name: `Neuer Textblock ${number}` }, current[current.length - 1]])
  }

  const save = () => {
    onboardingStore.saveCompanyTemplate(name.trim() || template.name, template)
    notification.success({ title: 'Company template saved!', placement: toastPlacements.TOP_RIGHT })
    navigate(`${basePath}/home`)
  }

  const structurePanel = (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px' }}>
        <Typography weight="semibold">Content blocks</Typography>
        <span data-tour="template-add-block">
          <ButtonSecondary leftIcon={iconType.PlusOutlined} onClick={addBlock}>
            Add text block
          </ButtonSecondary>
        </span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {blocks.map((block) => (
          <div key={block.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 4 }}>
            <Icon type={iconType.DragOutlined} size={16} color="neutral-darken1" />
            <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              <Typography as="span">{block.name}</Typography>
            </span>
            {block.logic && <Chip label={`LOGIK ${block.logic}`} chipStyle={chipStyles.ACCENT_PURPLE} />}
            <Dropdown
              items={[
                { key: 'rename', label: 'Rename' },
                { key: 'duplicate', label: 'Duplicate' },
                { key: 'delete', label: 'Delete', onClick: () => setBlocks((current) => current.filter((b) => b.id !== block.id)) },
              ]}
            >
              <ButtonGhost ariaLabel={`Actions for ${block.name}`}>
                <Icon type={iconType.ThreeDotsHorOutlined} />
              </ButtonGhost>
            </Dropdown>
          </div>
        ))}
      </div>
    </>
  )

  const fieldsPanel = (
    <>
      <Typography color="neutral-darken2">Each field in the text is filled in per document. Give it a type and a hint for whoever fills it in.</Typography>
      {fields.map((field, index) => (
        <Card key={field.name}>
          <Typography weight="semibold">{`{${field.name}}`}</Typography>
          <Select
            name={`field-type-${index}`}
            label="Type"
            options={FIELD_TYPES}
            value={field.type}
            onChange={(value) => setFields((current) => current.map((f, i) => (i === index ? { ...f, type: String(value) } : f)))}
          />
          <Input
            name={`field-hint-${index}`}
            label="Hint"
            placeholder="e.g. as on the employment contract"
            value={field.hint}
            onChange={(event) => setFields((current) => current.map((f, i) => (i === index ? { ...f, hint: event.target.value } : f)))}
          />
        </Card>
      ))}
    </>
  )

  const logicPanel = (
    <>
      <Typography color="neutral-darken2">Questions asked when a document is created. Their answers decide which text is shown.</Typography>
      {QUESTIONS.map((question) => (
        <Card key={question.number}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Chip label={`LOGIK ${question.number}`} chipStyle={chipStyles.ACCENT_PURPLE} />
          </div>
          <Typography weight="semibold">{question.question}</Typography>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {question.answers.map((answer) => (
              <Chip key={answer} label={answer} chipStyle={chipStyles.ACCENT_NEUTRAL} />
            ))}
          </div>
          <Typography size="base-sm" color="neutral-darken2">
            {question.effect}
          </Typography>
        </Card>
      ))}
    </>
  )

  return (
    <HrdLayout active="admin" onTours={tours ? replayTour : undefined}>
      {/* overflow: clip, here and below, so the tour's scrolling to its targets can't shift the page (see OnboardingTour). */}
      <div style={{ display: 'flex', flexDirection: 'column', height: `calc(100vh - ${HEADER_HEIGHT}px)`, overflow: 'clip', backgroundColor: colorPalette.white }}>
        <GoalBar current={1} flow="template" />

        <div style={{ padding: '16px 32px 0', flexShrink: 0 }}>
          <ButtonGhost leftIcon={iconType.ChevronLeftOutlined} onClick={() => navigate(`${basePath}/new/template?goal=template`)}>
            Back to templates
          </ButtonGhost>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '8px 32px 0', flexShrink: 0 }}>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            {renaming ? (
              <div style={{ width: 480 }}>
                <Input
                  name="template-name"
                  label="Template name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  onBlur={() => {
                    if (!name.trim()) setName(template.name)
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
              <span data-tour="template-actions">
                <Dropdown
                  items={[
                    { key: 'rename', label: 'Rename', onClick: () => setRenaming(true) },
                    { key: 'move', label: 'Move' },
                    { key: 'save-as', label: 'Save as copy' },
                    { key: 'delete', label: 'Delete', onClick: () => navigate(`${basePath}/home`) },
                  ]}
                >
                  <ButtonGhost ariaLabel="Template actions">
                    <Icon type={iconType.ThreeDotsHorOutlined} />
                  </ButtonGhost>
                </Dropdown>
              </span>
            )}
          </div>
          <div data-tour="template-ownership" style={{ width: 240 }}>
            <Select
              name="template-ownership"
              options={[
                { label: 'Allow editing', value: 'everyone' },
                { label: 'Only the owner can edit', value: 'owner' },
              ]}
              value={owner}
              onChange={(value) => setOwner(value as string)}
            />
          </div>
          <span data-tour="template-save">
            <ButtonPrimary onClick={save}>Save</ButtonPrimary>
          </span>
        </div>

        <div style={{ padding: '0 32px', flexShrink: 0 }}>
          <Tabs
            activeKey={tab}
            onChange={(key: string) => setTab(key as Tab)}
            options={[
              { key: 'structure', label: 'Template structure', uppercase: true, content: null },
              { key: 'fields', label: <span data-tour="template-tab-fields">Input fields</span>, uppercase: true, content: null },
              { key: 'logic', label: <span data-tour="template-tab-logic">Logic</span>, uppercase: true, content: null },
            ]}
          />
        </div>

        <div style={{ display: 'flex', gap: 16, flex: 1, minHeight: 0, padding: '0 32px 16px', overflow: 'clip' }}>
          <div
            style={{
              width: 460,
              flexShrink: 0,
              minHeight: 0,
              overflowY: 'auto',
              padding: 16,
              borderRadius: 8,
              backgroundColor: PANEL_COLOR,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            {tab === 'structure' ? structurePanel : tab === 'fields' ? fieldsPanel : logicPanel}
          </div>

          <div style={{ position: 'relative', flex: 1, minWidth: 0, minHeight: 0, display: 'flex' }}>
            <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: 32, borderRadius: 8, backgroundColor: CANVAS_COLOR }}>
              {/* The text is editable in place, as in the product's template editor. */}
              <div contentEditable suppressContentEditableWarning spellCheck={false} style={{ outline: 'none', display: 'flex', flexDirection: 'column', gap: 24 }}>
                <DocumentPreview />
                {blocks
                  .filter((block) => block.id.startsWith('new-'))
                  .map((block) => (
                    <div
                      key={block.id}
                      style={{ width: '100%', maxWidth: 794, margin: '0 auto', padding: '32px 64px', backgroundColor: colorPalette.white, border: `1px solid ${colorPalette.neutral.lighten2}` }}
                    >
                      <Typography weight="semibold">{block.name}</Typography>
                      <Typography color="neutral-darken1">Insert text</Typography>
                    </div>
                  ))}
              </div>
            </div>
            {/* What the text editor's tour step points at: the whole pane, fixed over it so the tour doesn't scroll the text. */}
            <div data-tour="template-text" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
          </div>
        </div>
      </div>

      <OnboardingTour steps={TEMPLATE_TOUR_STEPS} open={tourOpen} current={tourStep} onChange={changeTourStep} onClose={closeTour} />
    </HrdLayout>
  )
}
