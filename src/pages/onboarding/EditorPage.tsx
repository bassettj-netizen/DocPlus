import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ButtonGhost,
  ButtonPrimary,
  ButtonSecondary,
  constants,
  Icon,
  iconType,
  Segmented,
  Sidebar,
  toastPlacements,
  tourPlacements,
  Typography,
  useNotifications,
} from '@goat-ui/goat-ui-core'
import type { SidebarItem } from '@goat-ui/goat-ui-core'
import DocumentPreview from '../archiving/shared/DocumentPreview'
import { emptyFields, type DocumentFields } from '../archiving/shared/fields'
import { UpgradeDot, UpgradeModal } from '../archiving/shared/Upgrade'
import { ArchivingVersionContext, type ArchivingVersion } from '../archiving/shared/version'
import ExportPanel from '../archiving/version13/ExportPanel'
import GoalBar from './GoalBar'
import GoalModal from './GoalModal'
import { isOnboardingComplete } from './formRules'
import OnboardingForm from './OnboardingForm'
import OnboardingTour, { type OnboardingTourStep } from './OnboardingTour'
import { guideStore, useGuideTour } from './guideStore'
import { useBasePath, useHelpers } from './paths'
import { onboardingStore, useOnboarding } from './store'
import { findTemplate } from './templates'
import WorkAidWelcome, { WorkAidContextStrip } from './WorkAidWelcome'

const { colorPalette } = constants

// Sampled from the Figma canvas behind the document page, as in Archiving.
const PREVIEW_CANVAS_COLOR = '#F2F4F6'
const TOP_BAR_COLOR = '#2f384a'

// The Export panel as Archiving Version 14 draws it — archiving is an upgrade in the Basic plan and the document
// has no employee — with Version 16's Cancel button. Download closes it (see the editor).
const exportPanelVersion = (basePath: string): ArchivingVersion => ({ basePath, archivedTab: false, archiving: 'upgrade', noEmployee: true, exportModal: true })

const COMPANY_LAYOUT = 'Mustermann GmbH'

/** The editor's tour from the Figma: two steps on the preview, then two on the form. */
const EDITOR_TOUR: OnboardingTourStep[] = [
  {
    title: 'Document preview',
    description: 'As you fill in the document details in the Document Editor on the left hand side, they appear here — giving you a constant overview of the document you’re creating.',
    target: 'editor-preview',
    placement: tourPlacements.LEFT,
  },
  {
    title: 'Preview your document',
    description: 'Switch to PDF preview anytime to see exactly how the final document will look once your values are filled in.',
    target: 'editor-view-toggle',
    placement: tourPlacements.LEFT,
  },
  {
    title: 'Document structure',
    description: 'Your document is broken down into sections. Expand them to fill in the specific details for this employee.',
    target: 'editor-sections',
    placement: tourPlacements.RIGHT,
  },
  {
    title: 'Adding values',
    description: 'Whatever you enter here - answer to a question or an input value - is automatically applied to the document.',
    // The first section (Intro): the marker is in its header, the highlight is the whole section.
    target: 'editor-first-section',
    within: '.goat-collapse-item',
    placement: tourPlacements.RIGHT,
    finishLabel: 'Start filling in',
  },
]

const SAVE_TOUR: OnboardingTourStep[] = [
  {
    title: 'Save, share, or export',
    description: 'Once you’re happy with the document, save your changes, share it with a colleague for review, or export it as a final file.',
    target: 'editor-actions',
    placement: tourPlacements.BOTTOM_RIGHT,
    finishLabel: 'Got it',
  },
]

// The Figma onboarding "Editor": Archiving's document editor with the goal
// bar under its top bar, and the onboarding tours over it —
//  · on arrival (first time only), four steps through the preview and form;
//    from a Personal Office work aid, the welcome dialog comes first instead
//    (where they are, what's open, what to do), and its "Show me around"
//    starts the tour;
//  · once every field is filled in, "Save, share, or export" on the buttons.
// Export opens Archiving's panel; Download exports the document, completes
// the first goal and opens the goal achieved modal.
//
// From a work aid the editor also says where they came from (the strip under
// the top bar, with Back to work aid), its goal bar is about finishing that
// contract, and the goal achieved modal leads back to Personal Office. The
// compass on the left rail replays the tour.
//
// Company templates are adapted in the template editor instead (TemplateEditorPage).
export default function EditorPage() {
  const navigate = useNavigate()
  const basePath = useBasePath()
  const { templateId } = useParams()
  const [searchParams] = useSearchParams()
  const fromWorkAid = searchParams.get('from') === 'work-aid'
  const { notification } = useNotifications()
  const { done, seenTours, companyTemplates } = useOnboarding()
  const { tours, autoTours, floating } = useHelpers()

  const template = findTemplate(templateId, companyTemplates)
  const [fields, setFields] = useState<DocumentFields>(() => emptyFields(template.name))
  const [view, setView] = useState<string | number>('Editor view')
  const [openSections, setOpenSections] = useState<string[]>([])
  const complete = isOnboardingComplete(fields)
  const [exported, setExported] = useState(false)

  const [tour, setTour] = useState<'editor' | 'save' | null>(null)
  const [tourStep, setTourStep] = useState(0)
  const [exporting, setExporting] = useState(false)
  const [exportKey, setExportKey] = useState(0)
  const [goalOpen, setGoalOpen] = useState(false)
  const [upgradeOpen, setUpgradeOpen] = useState(false)
  // From a work aid, the welcome dialog first (once); its "Show me around" starts the tour.
  const [welcomeOpen, setWelcomeOpen] = useState(() => fromWorkAid && !seenTours.workAidWelcome)

  // Toasts render on <body>; Archiving's class drops them below the navy top bar.
  useEffect(() => {
    document.body.classList.add('archiving-editor')
    return () => document.body.classList.remove('archiving-editor')
  }, [])

  // The first-visit tour, once the page has laid out so its targets are there.
  useEffect(() => {
    if (!autoTours || welcomeOpen || seenTours.editor) return
    const timer = window.setTimeout(() => setTour('editor'), 400)
    return () => window.clearTimeout(timer)
    // Only on arrival: finishing the tour marks it seen, which mustn't restart it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // "Save, share, or export" the first time everything is filled in.
  const saveTourShown = useRef(false)
  useEffect(() => {
    // Only where tours start by themselves (version 9 and before); the floating guide moves on to Export instead.
    if (!autoTours || !complete || saveTourShown.current || tour) return
    saveTourShown.current = true
    setTourStep(0)
    setTour('save')
  }, [autoTours, complete, tour])

  const closeTour = () => {
    if (tour === 'editor') {
      onboardingStore.seeTour('editor')
      // "Start filling in" opens the first section, ready to type in.
      setOpenSections(['intro'])
    }
    setTour(null)
    setTourStep(0)
  }

  const startTour = () => {
    setTourStep(0)
    setTour('editor')
  }

  useGuideTour(tours ? startTour : undefined)

  // "Show me around" in the welcome: the editor tour, or – with no tours (version 10) – the floating guide's steps.
  const showAround = () => {
    onboardingStore.seeTour('workAidWelcome')
    setWelcomeOpen(false)
    if (!tours) {
      setOpenSections(['intro'])
      if (floating) guideStore.setOpen(true)
      return
    }
    // Once the dialog has gone, so the tour's first step isn't drawn under it.
    window.setTimeout(startTour, 300)
  }

  const startFillingIn = () => {
    onboardingStore.seeTour('workAidWelcome')
    setWelcomeOpen(false)
    setOpenSections(['intro'])
  }

  const save = () => notification.success({ title: 'Change saved!', placement: toastPlacements.TOP_RIGHT })

  const download = () => {
    setExporting(false)
    setExported(true)
    notification.success({ title: 'Document downloaded!', placement: toastPlacements.TOP_RIGHT })
    // The first export completes the first goal: the goal achieved modal follows the toast.
    if (!done.document) {
      onboardingStore.complete('document')
      window.setTimeout(() => setGoalOpen(true), 800)
    }
  }

  // The account has no layouts until the user imports their company's.
  const layouts = done.layout ? [{ label: COMPANY_LAYOUT, value: 'company' }] : []
  const documentName = fields.title || template.name
  // Fill in until every field is done, then Save; all done once it's exported.
  const goalStep = exported ? 3 : complete ? 2 : 1

  const railTop = [
    { key: 'edit', icon: <Icon type={iconType.EditOutlined} />, onClick: () => {} },
    { key: 'notes', icon: <Icon type={iconType.NoteSendOutlined} />, onClick: () => {} },
    { key: 'history', icon: <Icon type={iconType.HistoryOutlined} />, onClick: () => {} },
  ] as unknown as SidebarItem[]
  // The compass replays the tour, where there are tours.
  const railBottom = (tours ? [{ key: 'explore', icon: <Icon type={iconType.CompassOutlined} />, onClick: startTour }] : []) as unknown as SidebarItem[]

  const actions = (
    <>
      <ButtonSecondary onClick={save}>Save</ButtonSecondary>
      {/* Sharing isn't in the Basic plan: the upgrade dot, and the upgrade dialog. */}
      <UpgradeDot>
        <ButtonSecondary rightIcon={iconType.ChevronDownFilled} onClick={() => setUpgradeOpen(true)}>
          Share
        </ButtonSecondary>
      </UpgradeDot>
      <ButtonPrimary
        rightIcon={iconType.ChevronDownFilled}
        onClick={() => {
          setExportKey((key) => key + 1)
          setExporting(true)
        }}
      >
        Export
      </ButtonPrimary>
    </>
  )

  return (
    // overflow: clip, here and below, so the tours' scrolling to their targets can't shift the page (see OnboardingTour).
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'clip', backgroundColor: colorPalette.white }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: 16, backgroundColor: TOP_BAR_COLOR, flexShrink: 0 }}>
        <div style={{ flex: 1 }}>
          <ButtonGhost onClick={() => navigate(`${basePath}/home`)}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: colorPalette.neutral.lighten5 }}>
              <Icon type={iconType.ChevronLeftOutlined} color="neutral-lighten5" size={16} />
              Back to documents
            </span>
          </ButtonGhost>
        </div>
        <Typography as="span" weight="bold" color="neutral-lighten5">
          {documentName}
        </Typography>
        <div data-tour="editor-actions" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 16 }}>
          {actions}
        </div>
      </div>

      {fromWorkAid && <WorkAidContextStrip />}
      <GoalBar current={goalStep} flow={fromWorkAid ? 'workAid' : 'document'} />

      <div style={{ display: 'flex', flex: 1, minHeight: 0, overflow: 'clip' }}>
        <div style={{ flexShrink: 0 }}>
          <Sidebar mode="light" collapsed collapsible={false} topItems={railTop} bottomItems={railBottom} activeKeys={['edit']} />
        </div>

        <div data-tour="editor-form" style={{ width: 440, flexShrink: 0, minHeight: 0, overflowY: 'auto', borderRight: `1px solid ${colorPalette.neutral.lighten2}` }}>
          <OnboardingForm fields={fields} onChange={setFields} layouts={layouts} openSections={openSections} />
        </div>

        <div style={{ flex: 1, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '12px 16px', flexShrink: 0, backgroundColor: PREVIEW_CANVAS_COLOR }}>
            <span data-tour="editor-view-toggle">
              <Segmented options={['Editor view', 'PDF preview']} value={view} onChange={setView} />
            </span>
          </div>
          <div style={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex' }}>
            <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: 40, display: 'flex', justifyContent: 'center', backgroundColor: PREVIEW_CANVAS_COLOR }}>
              <DocumentPreview fields={fields} />
            </div>
            {/* What the preview's tour step points at: the document page alone (794px wide, centred, below the
                canvas's 40px padding), fixed over it so the tour doesn't scroll the document. */}
            <div
              data-tour="editor-preview"
              style={{ position: 'absolute', top: 40, bottom: 0, left: '50%', width: 794, maxWidth: 'calc(100% - 80px)', transform: 'translateX(-50%)', pointerEvents: 'none' }}
            />
          </div>
        </div>
      </div>

      <OnboardingTour
        steps={tour === 'save' ? SAVE_TOUR : EDITOR_TOUR}
        open={tour !== null}
        current={tourStep}
        onChange={setTourStep}
        onClose={closeTour}
      />

      <ArchivingVersionContext.Provider value={exportPanelVersion(basePath)}>
        <ExportPanel
          key={exportKey}
          visible={exporting}
          bulk={false}
          employees={[]}
          documentName={documentName}
          archivedEmployeeIds={[]}
          folder={template.archiveCategory}
          onDownload={download}
          onArchive={() => {}}
          onClose={() => setExporting(false)}
        />
      </ArchivingVersionContext.Provider>

      <GoalModal
        visible={goalOpen}
        documentName={documentName}
        fromWorkAid={fromWorkAid}
        onBackToHome={() => navigate(`${basePath}/home`)}
        onClose={() => setGoalOpen(false)}
      />
      <WorkAidWelcome visible={welcomeOpen} documentName={template.name} onShowAround={showAround} onStart={startFillingIn} />
      <UpgradeModal visible={upgradeOpen} onClose={() => setUpgradeOpen(false)} />
    </div>
  )
}
