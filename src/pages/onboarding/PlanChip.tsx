import { Chip, chipStyles, chipVariants, iconType } from '@goat-ui/goat-ui-core'
import type { ChipStyleValue } from '@goat-ui/goat-ui-core'
import { PLAN_LABELS, type Plan } from './plans'

const PLAN_CHIP: Record<Plan, { style: ChipStyleValue; icon: string }> = {
  basic: { style: chipStyles.ACCENT_BLUE, icon: iconType.CopyOutlined },
  collaborate: { style: chipStyles.ACCENT_CYAN, icon: iconType.CopyOutlined },
  automate: { style: chipStyles.ACCENT_ORANGE, icon: iconType.CompassOutlined },
  partner: { style: chipStyles.ACCENT_PURPLE, icon: iconType.CopyOutlined },
}

/**
 * The Figma "Product version" chips (Onboarding file): the HR Dokumente plan a user has, or a feature needs — Basic
 * blue, Collaborate cyan, Automate orange, Partner purple. Basic, Collaborate and Partner carry the product's
 * overlapping squares (GOAT-UI's Copy icon), Automate the compass. These hues belong to the plans, so the setup
 * goals' colours (GOAL_COLORS) keep clear of them.
 */
export default function PlanChip({ plan }: { plan: Plan }) {
  const { style, icon } = PLAN_CHIP[plan]
  return <Chip label={PLAN_LABELS[plan]} chipStyle={style} variant={chipVariants.SUBTLE} leftIcon={icon} uppercase={false} />
}
