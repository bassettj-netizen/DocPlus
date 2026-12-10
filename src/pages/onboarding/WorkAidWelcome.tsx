import { buttonVariants, constants, Modal, Typography } from '@goat-ui/goat-ui-core'
import { useNavigate } from 'react-router-dom'
import hrdLogo from '../../assets/hrd-product-logo.svg'
import { useBasePath } from './paths'

const { colorPalette } = constants

// Sampled from the HR Dokumente side menu, behind the product logo.
const LOGO_TILE_COLOR = '#2F384A'

const STEPS = [
  { title: 'Fill in the details', text: 'On the left. Your answers appear in the document straight away.' },
  { title: 'Check the preview', text: 'On the right, or switch to PDF preview to see the final layout.' },
  { title: 'Export', text: 'Download the finished contract when you’re happy with it.' },
]

interface WorkAidWelcomeProps {
  visible: boolean
  documentName: string
  /** Starts the editor tour. */
  onShowAround: () => void
  /** Closes the dialog, ready to type in. */
  onStart: () => void
}

/**
 * Shown on arriving in the editor from a Personal Office work aid (once): where
 * they are — HR Dokumente, part of their Personal Office plan — what's open,
 * and the three steps to a finished contract. They can take the editor tour or
 * start filling in straight away.
 */
export default function WorkAidWelcome({ visible, documentName, onShowAround, onStart }: WorkAidWelcomeProps) {
  return (
    <Modal
      visible={visible}
      onClose={onStart}
      minWidth={560}
      withIcon={false}
      footer={{
        buttons: [
          { variant: buttonVariants.SECONDARY, props: { children: 'Show me around', onClick: onShowAround } },
          { variant: buttonVariants.PRIMARY, props: { children: 'Start filling in', onClick: onStart } },
        ],
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, padding: '8px 8px 0' }}>
        <span style={{ width: 48, height: 48, borderRadius: 8, backgroundColor: LOGO_TILE_COLOR, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <img src={hrdLogo} alt="" width={30} height={30} />
        </span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Typography size="heading-lg" weight="bold">
            Welcome to HR Dokumente
          </Typography>
          <Typography color="neutral-darken2">
            You’ve opened <b>{documentName}</b> from your Personal Office work aid. HR Dokumente is included in your Personal Office plan.
          </Typography>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 16, borderRadius: 8, backgroundColor: colorPalette.neutral.lighten5 }}>
          <Typography size="base-sm" weight="semibold" color="neutral-darken2">
            HOW IT WORKS
          </Typography>
          {STEPS.map((step, index) => (
            <div key={step.title} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: colorPalette.blue.base,
                  color: colorPalette.white,
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                {index + 1}
              </span>
              <div>
                <Typography weight="semibold">{step.title}</Typography>
                <Typography color="neutral-darken2">{step.text}</Typography>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  )
}

/**
 * The strip under the editor's top bar after arriving from a work aid: says
 * which product they're in and where they came from, with the way back. (The
 * top bar already names the document.)
 */
export function WorkAidContextStrip() {
  const navigate = useNavigate()
  const basePath = useBasePath()
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '6px 32px',
        backgroundColor: colorPalette.neutral.lighten5,
        borderBottom: `1px solid ${colorPalette.neutral.lighten3}`,
        flexShrink: 0,
      }}
    >
      <span style={{ width: 20, height: 20, borderRadius: 4, backgroundColor: LOGO_TILE_COLOR, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <img src={hrdLogo} alt="" width={14} height={14} />
      </span>
      <Typography as="span" size="base-sm" color="neutral-darken2">
        <>
          You’re in <b>HR Dokumente</b> · Opened from your Personal Office work aid
        </>
      </Typography>
      <span style={{ flex: 1 }} />
      <a
        href={`${basePath}/work-aid`}
        onClick={(event) => {
          event.preventDefault()
          navigate(`${basePath}/work-aid`)
        }}
        style={{ fontSize: 12, fontWeight: 600, color: colorPalette.blue.base, textDecoration: 'none' }}
      >
        Back to work aid
      </a>
    </div>
  )
}
