import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { avatarSizeEnum, ButtonPrimary, constants, Icon, iconType, Layout, Sidebar, Typography } from '@goat-ui/goat-ui-core'
import type { SidebarItem } from '@goat-ui/goat-ui-core'
import haufeWordmark from '../../assets/haufe-wordmark.svg'
import hrdLogo from '../../assets/hrd-product-logo.svg'
import { useBasePath } from './paths'
import PlanChip from './PlanChip'
import { CURRENT_PLAN } from './plans'

const { colorPalette } = constants

interface HrdLayoutProps {
  children: ReactNode
  /** The side menu item to highlight. */
  active: 'home' | 'documents' | 'admin'
  /** The compass ("Product tours") at the bottom of the menu: starts a tour of the current page. Left out, the item is hidden. */
  onTours?: () => void
}

// The HR Dokumente chrome from the onboarding Figma: navy side menu (Home,
// Documents, Admin; Settings and FAQ at the bottom) and the HAUFE header.
// The avatar opens the account menu from the Figma "Product version" frame:
// the user, their plan's chip with Upgrade (to Compare plans), and the
// account links (decorative). Home goes to the onboarding home; the compass ("Product tours") starts a
// tour of the current page (hidden where a page passes no onTours, as the
// home does for now); the other items are decorative.
export default function HrdLayout({ children, active, onTours }: HrdLayoutProps) {
  const navigate = useNavigate()
  const basePath = useBasePath()
  const [collapsed, setCollapsed] = useState(false)

  // The spans mark items for tour steps (see OnboardingTour's tourTarget).
  const topItems = [
    { key: 'home', label: 'Home', icon: <Icon type={iconType.HouseFilled} />, onClick: () => navigate(`${basePath}/home`) },
    {
      key: 'documents',
      label: 'Documents',
      icon: (
        <span data-tour="sidebar-documents">
          <Icon type={iconType.ArticleFilled} />
        </span>
      ),
      onClick: () => {},
    },
    { key: 'admin', label: 'Admin', icon: <Icon type={iconType.LockFilled} />, onClick: () => {} },
  ] as unknown as SidebarItem[]

  // The account menu's top: who's signed in, and their plan.
  const accountHeader = (
    // The dropdown's header sets its text in capitals; the account's name, email and plan keep their own case.
    <div style={{ width: 224, display: 'flex', flexDirection: 'column', textTransform: 'none' }}>
      <div style={{ padding: '8px 12px', borderBottom: `1px solid ${colorPalette.neutral.lighten3}` }}>
        <Typography weight="semibold">Lucy Clark</Typography>
        <Typography size="base-sm" color="neutral-darken2">
          lucy.clark@mustermann.de
        </Typography>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 8, padding: '8px 12px 12px' }}>
        <Typography size="base-sm" weight="semibold" color="primary-darken2">
          YOUR PLAN
        </Typography>
        <PlanChip plan={CURRENT_PLAN} />
        <div style={{ alignSelf: 'stretch', display: 'flex', flexDirection: 'column' }}>
          <ButtonPrimary leftIcon={iconType.CrownOutlined} onClick={() => navigate(`${basePath}/compare-plans`)}>
            Upgrade
          </ButtonPrimary>
        </div>
      </div>
    </div>
  )
  const accountItems = ['My account', 'Privacy policy', 'Terms and conditions', 'Settings', 'Log out'].map((label) => ({ key: label, label, onClick: () => {} }))

  const bottomItems = [
    ...(onTours ? [{ key: 'tours', label: 'Product tours', icon: <Icon type={iconType.CompassOutlined} />, onClick: onTours }] : []),
    { key: 'settings', label: 'Settings', icon: <Icon type={iconType.GearOutlined} />, onClick: () => {} },
    {
      key: 'faq',
      label: 'FAQ',
      icon: (
        <span data-tour="sidebar-faq">
          <Icon type={iconType.HelpCircleOutlined} />
        </span>
      ),
      onClick: () => {},
    },
  ] as unknown as SidebarItem[]

  return (
    <Layout
      header={{
        // Same sizing workaround as Archiving — the DS's <HaufeLogo> has no preset at the 10px height the design uses.
        leftItems: [
          <div key="haufe-logo" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
            <img src={haufeWordmark} alt="Haufe" style={{ height: 10, width: 'auto', display: 'block' }} />
          </div>,
        ],
        avatar: { srcPlaceholder: 'LC', size: avatarSizeEnum.MEDIUM, dropdown: { header: accountHeader, items: accountItems } },
      }}
      customSidebar={
        <Sidebar
          // Archiving's id, for the navy recolouring in index.css.
          id="archiving-sidebar"
          mode="dark"
          collapsed={collapsed}
          collapsible
          onCollapsedChange={setCollapsed}
          topItems={topItems}
          bottomItems={bottomItems}
          activeKeys={[active]}
          logoProps={{ label: 'HR Dokumente', src: <img src={hrdLogo} alt="" width={32} height={32} /> }}
        />
      }
    >
      {children}
    </Layout>
  )
}
