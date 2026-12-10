import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ButtonPrimary, constants, Icon, iconType } from '@goat-ui/goat-ui-core'
import hrdLogo from '../../assets/hrd-product-logo.svg'
import { useBasePath, WORK_AID_TEMPLATE_ID } from './paths'

const { colorPalette } = constants

// Haufe Personal Office, the two places the onboarding flow starts from:
// its homepage (HR Documents Basic → the HR Dokumente home) and a work aid
// (In HR Dokumente bearbeiten → the editor, with a welcome dialog). Only
// those links work; the rest is there for the look. Colours sampled from the Figma.
const PO_SIDEBAR = '#F0F3FA'
const PO_CARD_HEADER = '#D9E1F7'
const PO_ACTIVE = '#DCE3F7'
const PO_LINK = colorPalette.blue.base

function SearchPill({ search, copilot, placeholder }: { search: string; copilot: string; placeholder: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: 576, padding: '4px 12px 4px 6px', borderRadius: 20, border: `1px solid ${colorPalette.neutral.base}` }}>
      <span style={{ padding: '2px 6px', borderRadius: 10, backgroundColor: PO_ACTIVE, fontSize: 12, color: PO_LINK }}>{search}</span>
      <span style={{ padding: '2px 6px', borderRadius: 10, backgroundColor: colorPalette.neutral.lighten4, fontSize: 12 }}>{copilot}</span>
      <span style={{ flex: 1, fontStyle: 'italic', color: colorPalette.neutral.darken2, fontSize: 14 }}>{placeholder}</span>
      <Icon type={iconType.ZoomInOutlined} size={20} />
    </div>
  )
}

function Wordmark() {
  return (
    <div>
      <div style={{ fontWeight: 700, fontSize: 16, letterSpacing: 0.5, color: colorPalette.neutral.darken5 }}>HAUFE</div>
      <div style={{ fontSize: 18, color: colorPalette.neutral.darken5 }}>Personal Office Standard</div>
    </div>
  )
}

function Avatar({ children, color }: { children: ReactNode; color: string }) {
  return <span style={{ width: 84, height: 84, borderRadius: '50%', backgroundColor: color, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{children}</span>
}

function WatchNow({ label = 'Watch now', onClick }: { label?: string; onClick?: () => void }) {
  return (
    <a
      href="#"
      onClick={(event) => {
        event.preventDefault()
        onClick?.()
      }}
      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: PO_LINK, fontWeight: 600, fontSize: 13, textDecoration: 'none' }}
    >
      {label}
      <Icon type={iconType.ChevronRightOutlined} size={12} color="primary-base" />
    </a>
  )
}

function PoCard({ title, subtitle, children, links = [] }: { title: string; subtitle?: string; children?: ReactNode; links?: string[] }) {
  return (
    <div style={{ backgroundColor: colorPalette.white, marginBottom: 10 }}>
      <div style={{ padding: '10px 16px', backgroundColor: PO_CARD_HEADER }}>
        <div style={{ fontSize: 14, fontWeight: 500 }}>{title}</div>
        {subtitle && <div style={{ fontSize: 11, color: colorPalette.neutral.darken2 }}>{subtitle}</div>}
      </div>
      {children && <div style={{ padding: 16 }}>{children}</div>}
      {links.map((link) => (
        <div key={link} style={{ padding: '10px 20px', fontSize: 13, borderTop: `1px solid ${colorPalette.neutral.lighten3}` }}>
          {link}
        </div>
      ))}
    </div>
  )
}

function Feature({ media, title, text, action }: { media: ReactNode; title: string; text: string; action: ReactNode }) {
  return (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      {media}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ fontSize: 13 }}>{title}</div>
        <div style={{ fontSize: 11, color: colorPalette.neutral.darken2 }}>{text}</div>
        {action}
      </div>
    </div>
  )
}

const NAV = [
  'Homepage',
  'Co-pilot',
  'My favorites',
  '—',
  'Current information',
  'Topic pages',
  'Work aids',
  'Smart applications',
  'dictionary',
  'Articles',
  'Comments',
  'Legal sources',
  'Court decisions',
  'Staff magazine',
  'Online training & videos',
]

/** The Figma "Personal Office Standard · Homepage". HR Documents Basic's Watch now opens HR Dokumente. */
export function PersonalOfficeHome() {
  const navigate = useNavigate()
  const basePath = useBasePath()
  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: "'Open Sans', sans-serif", backgroundColor: PO_SIDEBAR }}>
      <aside style={{ width: 294, flexShrink: 0, display: 'flex', flexDirection: 'column', padding: '10px 4px' }}>
        <div style={{ padding: '0 48px 12px' }}>
          <Wordmark />
        </div>
        {NAV.map((item, index) =>
          item === '—' ? (
            <hr key={index} style={{ border: 0, borderTop: `1px solid ${colorPalette.neutral.lighten2}`, margin: '6px 0' }} />
          ) : (
            <div
              key={item}
              style={{ display: 'flex', alignItems: 'center', gap: 22, padding: '8px 14px', borderRadius: 2, fontSize: 13, backgroundColor: index === 0 ? PO_ACTIVE : 'transparent', color: index === 0 ? PO_LINK : 'inherit' }}
            >
              <Icon type={index === 0 ? iconType.HouseFilled : iconType.ArticleOutlined} size={20} color={index === 0 ? 'primary-base' : 'neutral-darken3'} />
              {item}
            </div>
          ),
        )}
      </aside>

      <main style={{ flex: 1, backgroundColor: colorPalette.white, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: 10, position: 'relative' }}>
          <SearchPill search="Search" copilot="Co-pilot" placeholder="Search keyword" />
          <span style={{ position: 'absolute', right: 16, width: 34, height: 34, borderRadius: '50%', border: `2px solid ${PO_LINK}` }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, padding: 10, alignItems: 'start', backgroundColor: PO_SIDEBAR, flex: 1 }}>
          <div>
            <PoCard title="Seminar at the turn of the year 2026/2027" subtitle="Live online seminar">
              <Feature
                media={<Avatar color={colorPalette.neutral.lighten3}><Icon type={iconType.UsersOutlined} size={32} /></Avatar>}
                title="New Year's Eve 2026/2027 – Personnel Update"
                text="Friday, January 8, 2027 | 9:00 AM"
                action={<WatchNow label="Learn more and register now" />}
              />
            </PoCard>
            <PoCard title="Top 5 calculators" links={['Other applications and computers', 'All work aids A – Z']}>
              <Feature media={<Avatar color={colorPalette.neutral.darken5}>{null}</Avatar>} title="Salary and wage calculator" text="Prepare a salary statement including all statutory deductions." action={<WatchNow />} />
            </PoCard>
            <PoCard title="Tips & Tricks: Training for Haufe Personal Office" links={['All dates and recordings', 'Overview of the key product components', 'Explainer videos about your product']}>
              <Feature media={<Avatar color={colorPalette.neutral.darken5}><Icon type={iconType.CompassOutlined} size={40} color="white" /></Avatar>} title="How to successfully manage the year-end in payroll accounting" text="Wed, 2.12.2026, 10:00 – 10:30 am" action={<WatchNow />} />
            </PoCard>
          </div>

          <div>
            <PoCard title="CoPilot HR – now with all updates for the turn of the year" links={['Tips for beginners & FAQ', 'HR CoPilot Training (Video)']}>
              <Feature media={<Avatar color={colorPalette.white}><Icon type={iconType.PlusCircleFilled} size={48} color="cyan-base" /></Avatar>} title="" text="Ask the AI chatbot your HR question. His answers are based on the extensive expertise of the Haufe Personal Office." action={<WatchNow label="Chat now!" />} />
            </PoCard>
            <PoCard title="Don't miss a thing">
              <Feature media={<Avatar color={colorPalette.neutral.darken5}><Icon type={iconType.BellOutlined} size={40} color="white" /></Avatar>} title="Legal radar" text="Current status of national and European legislative proposals" action={<WatchNow />} />
            </PoCard>
            <PoCard title="Document generator">
              <Feature
                media={
                  <span style={{ width: 84, display: 'flex', justifyContent: 'center' }}>
                    <span style={{ width: 60, height: 60, borderRadius: 6, backgroundColor: colorPalette.neutral.darken5, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <img src={hrdLogo} alt="HRD" width={36} height={36} />
                    </span>
                  </span>
                }
                title="HR Documents Basic"
                text="Easily create documents and design your own templates"
                action={<WatchNow label="Try now" onClick={() => navigate(`${basePath}/home`)} />}
              />
            </PoCard>
          </div>

          <div>
            <PoCard title="Focus topic: New Year's Eve 2026/2027" links={['All the important content for the turn of the year']}>
              <Feature media={<Avatar color={colorPalette.blue.darken2}><span style={{ color: 'white', fontWeight: 700 }}>2027</span></Avatar>} title="Changes to income tax" text="Overview article" action={<WatchNow />} />
            </PoCard>
            <PoCard title="Current topics" links={['New and revised documents for your product', 'All "To the Point" videos']}>
              <Feature media={<Avatar color={colorPalette.neutral.lighten3}><Icon type={iconType.UserCircleOutlined} size={40} /></Avatar>} title="Advent calendar" text="Open the door & enter the competition!" action={<WatchNow />} />
            </PoCard>
            <PoCard title="Daily news" links={['All news']}>
              <Feature media={<Avatar color={colorPalette.pink.lighten2}>{null}</Avatar>} title="Recognizing AI competence in job interviews" text="December 2, 2026" action={<WatchNow />} />
            </PoCard>
          </div>
        </div>
      </main>
    </div>
  )
}

const TOC = ['Kurzbeschreibung', 'Das regelt der Vertrag (Vertragszweck)', 'Auf diese Tücken müssen Sie achten', 'Vertrag']

/**
 * The Figma "Personal Office · Arbeitshilfe" page: a work aid with its
 * contract. The Figma's is the Arbeitsvertrag, befristet; this one is the
 * Fortbildungsvertrag, so the contract it opens matches the editor's text. In
 * HR Dokumente bearbeiten opens it in the HR Dokumente editor, where the
 * welcome dialog explains where they are; the note under the button says
 * beforehand that it opens HR Dokumente.
 */
export function WorkAidPage() {
  const navigate = useNavigate()
  const basePath = useBasePath()
  const link = (text: string) => <span style={{ color: PO_LINK }}>{text}</span>
  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: "'Open Sans', sans-serif", backgroundColor: colorPalette.white }}>
      <aside style={{ width: 47, flexShrink: 0, backgroundColor: PO_SIDEBAR, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, paddingTop: 58 }}>
        <Icon type={iconType.HouseFilled} size={20} color="primary-base" />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
          <Icon key={i} type={iconType.ArticleOutlined} size={20} color="primary-base" />
        ))}
      </aside>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <header style={{ padding: '10px 16px 8px', borderBottom: `1px solid ${colorPalette.neutral.lighten3}`, boxShadow: '0 2px 4px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ width: 360 }}>
              <Wordmark />
            </div>
            <SearchPill search="Suche" copilot="CoPilot" placeholder="Stichwort suchen" />
            <span style={{ flex: 1 }} />
            <Icon type={iconType.UserCircleOutlined} size={32} color="primary-base" />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 6, fontSize: 13 }}>
            <span style={{ padding: '2px 10px', borderRadius: 12, border: `1px solid ${PO_LINK}`, color: PO_LINK }}>‹ Zurück</span>
            {link('Arbeitshilfen')} › {link('Arbeitshilfen von A-Z')} › <span>Vertrag: Fortbildungsvertrag mit Rückzahlungsklausel</span>
          </div>
        </header>

        <div style={{ display: 'flex', flex: 1 }}>
          <nav style={{ width: 360, padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 18, fontSize: 13 }}>
            <div style={{ fontWeight: 600 }}>Inhaltsverzeichnis</div>
            {TOC.map((item) => (
              <div key={item} style={{ paddingLeft: 8 }}>
                {item}
              </div>
            ))}
          </nav>

          <article style={{ width: 600, padding: '24px 0', display: 'flex', flexDirection: 'column', gap: 20, fontSize: 13, lineHeight: 1.45 }}>
            <h1 style={{ fontSize: 21, fontWeight: 600, margin: 0 }}>Fortbildungsvertrag mit Rückzahlungsklausel</h1>
            <h2 style={{ fontSize: 17, fontWeight: 600, margin: 0 }}>Kurzbeschreibung</h2>
            <div style={{ display: 'flex', gap: 24 }}>
              <p style={{ flex: 1, margin: 0 }}>
                Übernimmt der Arbeitgeber die Kosten einer Fortbildung, kann er mit einer Rückzahlungsklausel vereinbaren, dass die Arbeitnehmerin die Kosten anteilig erstattet, wenn sie das Unternehmen vor Ablauf einer Bindungsfrist verlässt.
              </p>
              <div style={{ width: 288, padding: 14, backgroundColor: PO_CARD_HEADER, display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
                <div style={{ fontWeight: 500 }}>Vertrag</div>
                <ButtonPrimary rightIcon={iconType.UploadOutlined}>Herunterladen</ButtonPrimary>
                <ButtonPrimary rightIcon={iconType.ExternalLinkOutlined} onClick={() => navigate(`${basePath}/editor/${WORK_AID_TEMPLATE_ID}?from=work-aid`)}>
                  In HR Dokumente bearbeiten
                </ButtonPrimary>
                <div style={{ fontSize: 12, color: colorPalette.neutral.darken2 }}>Online ausfüllen und exportieren – HR Dokumente ist in Ihrem Personal Office enthalten.</div>
              </div>
            </div>
            <h2 style={{ fontSize: 17, fontWeight: 600, margin: '24px 0 0' }}>Das regelt der Vertrag (Vertragszweck)</h2>
            <p style={{ fontWeight: 600, margin: 0 }}>Wann kann dieses Vertragsmuster genutzt werden?</p>
            <p style={{ margin: 0 }}>
              Ein {link('Arbeitnehmer')} nimmt auf Kosten des Arbeitgebers an einer {link('Fortbildung')} teil. Der Vertrag regelt Art und Dauer der Fortbildung, die{' '}
              <b>Freistellung und Vergütung</b> während des Lehrgangs, die Übernahme der Lehrgangskosten und deren {link('Rückzahlung')} bei vorzeitigem Ausscheiden.
            </p>
            <p style={{ margin: 0 }}>
              Darauf sollten Sie achten:
            </p>
            <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <li>Die {link('Bindungsdauer')} muss in einem angemessenen Verhältnis zur Dauer der Fortbildung stehen.</li>
              <li>Der Rückzahlungsbetrag sollte sich für jeden Monat der Betriebstreue anteilig verringern.</li>
              <li>Eine Rückzahlung ist unzulässig, wenn das Arbeitsverhältnis aus Gründen endet, die der Arbeitgeber zu vertreten hat.</li>
              <li>Die Fortbildung muss für den Arbeitnehmer einen {link('geldwerten Vorteil')} bringen, etwa am Arbeitsmarkt.</li>
            </ul>
          </article>

          <aside style={{ flex: 1, padding: '28px 20px 0 50px', borderLeft: `1px solid ${colorPalette.neutral.lighten3}`, marginLeft: 16, display: 'flex', flexDirection: 'column', gap: 16, fontSize: 13 }}>
            <div style={{ fontWeight: 600 }}>Informationen</div>
            <div style={{ color: PO_LINK, fontWeight: 600 }}>22.06.2026 | Haufe Redaktion</div>
            <div style={{ fontWeight: 600, marginTop: 12 }}>Weitere Inhalte zum Thema</div>
            <div style={{ padding: '8px 12px', backgroundColor: PO_ACTIVE, color: PO_LINK }}>⌄ Lexikonstichwörter</div>
            {['Fortbildung', 'Rückzahlungsklausel (Arbeitsrecht)', 'Bindungsdauer', 'Arbeitsvertrag (Arbeitsrecht)'].map((item) => (
              <div key={item} style={{ paddingLeft: 22, fontSize: 12 }}>
                {item}
              </div>
            ))}
            <div>› Fachbeiträge</div>
          </aside>
        </div>
      </div>
    </div>
  )
}
