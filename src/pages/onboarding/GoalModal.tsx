import { useNavigate } from 'react-router-dom'
import { ButtonGhost, ButtonPrimary, constants, Icon, iconType, Modal, Typography } from '@goat-ui/goat-ui-core'
import { useBasePath } from './paths'
import SetupChecklist from './SetupChecklist'
import { useOnboarding } from './store'
import useGoalStarter from './useGoalStarter'

const { colorPalette } = constants

interface GoalModalProps {
  visible: boolean
  documentName: string
  /** Arrived from a Personal Office work aid: lead back there, with HR Dokumente's next steps as the extra. */
  fromWorkAid?: boolean
  onBackToHome: () => void
  onClose: () => void
}

// The Figma "Modal · goal achieved": shown once the first document is
// exported. The setup checklist again, with what's left to do next; starting
// a goal leaves the editor for that goal's page. After a work aid, the main
// way on is back to Personal Office, and the checklist is offered as more
// that HR Dokumente can do.
export default function GoalModal({ visible, documentName, fromWorkAid = false, onBackToHome, onClose }: GoalModalProps) {
  const navigate = useNavigate()
  const basePath = useBasePath()
  const { done } = useOnboarding()
  const start = useGoalStarter()

  return (
    <Modal
      visible={visible}
      onClose={onClose}
      minWidth={920}
      withIcon={false}
      footer={{
        content: (
          fromWorkAid ? (
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
              <ButtonGhost onClick={onClose}>Stay in the editor</ButtonGhost>
              <div style={{ display: 'flex', gap: 16 }}>
                <ButtonGhost onClick={onBackToHome}>Explore HR Dokumente</ButtonGhost>
                <ButtonPrimary onClick={() => navigate(`${basePath}/work-aid`)}>Back to Personal Office</ButtonPrimary>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
              <ButtonGhost onClick={onBackToHome}>Back to home</ButtonGhost>
              <ButtonGhost onClick={onClose}>I’ll decide later</ButtonGhost>
            </div>
          )
        ),
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, padding: '8px 16px 0' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Icon type={iconType.CheckCircleFilled} color="success-base" size={48} />
          <Typography size="heading-xl" weight="bold">
            Your document is ready
          </Typography>
          <Typography>{documentName}</Typography>
        </div>
        <div style={{ borderTop: `1px solid ${colorPalette.neutral.lighten2}`, paddingTop: 24 }}>
          <SetupChecklist heading={fromWorkAid ? 'There’s more you can do in HR Dokumente' : 'What would you like to do next?'} done={done} onStart={start} />
        </div>
      </div>
    </Modal>
  )
}
