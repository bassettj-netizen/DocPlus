import { useState } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import {
  avatarSizeEnum,
  HaufeLogo,
  haufeLogoVariants,
  Icon,
  iconType,
  Layout,
  ThemeProvider,
  themeVariant,
} from '@goat-ui/goat-ui-core'
import type { SidebarItem, ThemeVariantValue } from '@goat-ui/goat-ui-core'
import HomePage from './pages/HomePage'
import BulkApprovalsV1 from './pages/bulk-approvals/Version1'
import BulkApprovalsV2 from './pages/bulk-approvals/Version2'
import BulkApprovalsV3 from './pages/bulk-approvals/Version3'
import BulkApprovalsV4 from './pages/bulk-approvals/Version4'
import BulkApprovalsV5 from './pages/bulk-approvals/Version5'
import BulkApprovalsV6 from './pages/bulk-approvals/Version6'
import BulkApprovalsV7 from './pages/bulk-approvals/Version7'
import BulkApprovalsV8 from './pages/bulk-approvals/Version8'
import Approvals1 from './pages/bulk-approvals/Approvals1'
import Approvals2 from './pages/bulk-approvals/Approvals2'
import Approvals3 from './pages/bulk-approvals/Approvals3'
import Approvals4 from './pages/bulk-approvals/Approvals4'
import Approvals5 from './pages/bulk-approvals/Approvals5'
import LegalChanges from './pages/back-office/LegalChanges'
import ChangeLog from './pages/back-office/ChangeLog'
import Updates from './pages/back-office/Updates'
import InAppNotificationsV1 from './pages/in-app-notifications/Version1'
import InAppNotificationsV2 from './pages/in-app-notifications/Version2'
import InAppNotificationsV3 from './pages/in-app-notifications/Version3'
import InAppNotificationsV4 from './pages/in-app-notifications/Version4'
import ArchivingV1 from './pages/archiving/Version1'
import ArchivingV2 from './pages/archiving/Version2'
import ArchivingV3 from './pages/archiving/Version3'
import ArchivingV4 from './pages/archiving/Version4'
import ArchivingV5 from './pages/archiving/Version5'
import ArchivingV6 from './pages/archiving/Version6'
import ArchivingV7 from './pages/archiving/Version7'
import ArchivingV8 from './pages/archiving/Version8'
import ArchivingV9 from './pages/archiving/Version9'
import ArchivingV10 from './pages/archiving/Version10'
import ArchivingV11 from './pages/archiving/Version11'
import ArchivingV12 from './pages/archiving/Version12'
import ArchivingV13 from './pages/archiving/Version13'
import ArchivingV14 from './pages/archiving/Version14'
import ArchivingV15 from './pages/archiving/Version15'
import ArchivingV16 from './pages/archiving/Version16'
import SendViaEmailV1 from './pages/send-via-email/Version1'
import SendViaEmailV2 from './pages/send-via-email/Version2'
import OnboardingVersion from './pages/onboarding/Version'
import type { Helpers } from './pages/onboarding/paths'

// Onboarding versions 9–11 (see onboarding/Version): product tours alone, without the step bar; the floating guide
// alone; and the floating guide with the tours on demand. The guide shows the steps, so 10 and 11 have no step bar.
const PRODUCT_TOUR_HELPERS: Helpers = { tours: true, autoTours: true, floating: false, stepBar: false }
const FLOATING_HELPERS: Helpers = { tours: false, autoTours: false, floating: true, stepBar: false }
const FLOATING_AND_TOUR_HELPERS: Helpers = { tours: true, autoTours: false, floating: true, stepBar: false }

function AppShell() {
  const navigate = useNavigate()
  const location = useLocation()

  const activeKey = location.pathname === '/' ? 'home' : ''

  const sidebarTopItems = [
    {
      key: 'home',
      label: 'Home',
      icon: <Icon type={iconType.HouseFilled} />,
      onClick: () => navigate('/'),
    },
    {
      key: 'bulk-approvals',
      label: 'Bulk Approvals',
      icon: <Icon type={iconType.CheckDoubleFilled} />,
      onClick: () => navigate('/bulk-approvals/version-1'),
    },
  ] as unknown as SidebarItem[]

  return (
    <Layout
      header={{
        avatar: {
          srcPlaceholder: 'AM',
          size: avatarSizeEnum.SMALL,
          title: 'Alex Mustermensch',
        },
      }}
      sidebar={{
        topItems: sidebarTopItems,
        collapsible: true,
        activeKeys: [activeKey],
        mode: 'light',
        logoProps: {
          src: (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%', height: '100%' }}>
              <HaufeLogo variant={haufeLogoVariants.ICON} />
            </div>
          ),
        },
      }}
    >
      <Outlet />
    </Layout>
  )
}

function App() {
  const [selectedTheme] = useState<ThemeVariantValue>(themeVariant.BLUE)

  return (
    <ThemeProvider selectedTheme={selectedTheme}>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<HomePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>

        {/* Each Bulk Approvals version is a self-contained screen with its own
            header and sidebar per the Figma design — they own their full
            chrome here rather than nesting inside AppShell's Layout. */}
        <Route path="/bulk-approvals/version-1/*" element={<BulkApprovalsV1 />} />
        <Route path="/bulk-approvals/version-2/*" element={<BulkApprovalsV2 />} />
        <Route path="/bulk-approvals/version-3/*" element={<BulkApprovalsV3 />} />
        <Route path="/bulk-approvals/version-4/*" element={<BulkApprovalsV4 />} />
        <Route path="/bulk-approvals/version-5/*" element={<BulkApprovalsV5 />} />
        <Route path="/bulk-approvals/version-6/*" element={<BulkApprovalsV6 />} />
        <Route path="/bulk-approvals/version-7/*" element={<BulkApprovalsV7 />} />
        <Route path="/bulk-approvals/version-8/*" element={<BulkApprovalsV8 />} />
        <Route path="/bulk-approvals/approvals-1/*" element={<Approvals1 />} />
        <Route path="/bulk-approvals/approvals-2/*" element={<Approvals2 />} />
        <Route path="/bulk-approvals/approvals-3/*" element={<Approvals3 />} />
        <Route path="/bulk-approvals/approvals-4/*" element={<Approvals4 />} />
        <Route path="/bulk-approvals/approvals-5/*" element={<Approvals5 />} />

        {/* Back Office screens likewise own their full chrome per the Figma
            design, so they sit alongside AppShell rather than inside it. */}
        <Route path="/back-office/legal-changes/*" element={<LegalChanges />} />
        <Route path="/back-office/change-log/*" element={<ChangeLog />} />
        <Route path="/back-office/updates/*" element={<Updates />} />

        <Route path="/in-app-notifications/version-1/*" element={<InAppNotificationsV1 />} />
        <Route path="/in-app-notifications/version-2/*" element={<InAppNotificationsV2 />} />
        <Route path="/in-app-notifications/version-3/*" element={<InAppNotificationsV3 />} />
        <Route path="/in-app-notifications/version-4/*" element={<InAppNotificationsV4 />} />

        <Route path="/archiving/version-1/*" element={<ArchivingV1 />} />
        <Route path="/archiving/version-2/*" element={<ArchivingV2 />} />
        <Route path="/archiving/version-3/*" element={<ArchivingV3 />} />
        <Route path="/archiving/version-4/*" element={<ArchivingV4 />} />
        <Route path="/archiving/version-5/*" element={<ArchivingV5 />} />
        <Route path="/archiving/version-6/*" element={<ArchivingV6 />} />
        <Route path="/archiving/version-7/*" element={<ArchivingV7 />} />
        <Route path="/archiving/version-8/*" element={<ArchivingV8 />} />
        <Route path="/archiving/version-9/*" element={<ArchivingV9 />} />
        <Route path="/archiving/version-10/*" element={<ArchivingV10 />} />
        <Route path="/archiving/version-11/*" element={<ArchivingV11 />} />
        <Route path="/archiving/version-12/*" element={<ArchivingV12 />} />
        <Route path="/archiving/version-13/*" element={<ArchivingV13 />} />
        <Route path="/archiving/version-14/*" element={<ArchivingV14 />} />
        <Route path="/archiving/version-15/*" element={<ArchivingV15 />} />
        <Route path="/archiving/version-16/*" element={<ArchivingV16 />} />
        <Route path="/send-via-email/version-1/*" element={<SendViaEmailV1 />} />
        <Route path="/send-via-email/version-2/*" element={<SendViaEmailV2 />} />
        <Route path="/onboarding/version-1/*" element={<OnboardingVersion version={1} homeVisual={1} />} />
        <Route path="/onboarding/version-2/*" element={<OnboardingVersion version={2} homeVisual={2} />} />
        <Route path="/onboarding/version-3/*" element={<OnboardingVersion version={3} homeVisual={3} />} />
        <Route path="/onboarding/version-4/*" element={<OnboardingVersion version={4} homeVisual={4} />} />
        <Route path="/onboarding/version-5/*" element={<OnboardingVersion version={5} homeVisual={5} />} />
        <Route path="/onboarding/version-6/*" element={<OnboardingVersion version={6} homeVisual={6} />} />
        <Route path="/onboarding/version-7/*" element={<OnboardingVersion version={7} homeVisual={7} />} />
        <Route path="/onboarding/version-8/*" element={<OnboardingVersion version={8} homeVisual={8} />} />
        <Route path="/onboarding/version-9/*" element={<OnboardingVersion version={9} homeVisual={10} helpers={PRODUCT_TOUR_HELPERS} />} />
        <Route path="/onboarding/version-10/*" element={<OnboardingVersion version={10} homeVisual={9} helpers={FLOATING_HELPERS} />} />
        <Route path="/onboarding/version-11/*" element={<OnboardingVersion version={11} homeVisual={9} helpers={FLOATING_AND_TOUR_HELPERS} />} />
      </Routes>
    </ThemeProvider>
  )
}

export default App
