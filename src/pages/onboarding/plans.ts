/** HR Dokumente's plans, as the plan chips (PlanChip) and Compare plans name them. The prototype's user is on Basic. */
export type Plan = 'basic' | 'collaborate' | 'automate' | 'partner'

export const PLAN_LABELS: Record<Plan, string> = { basic: 'Basic', collaborate: 'Collaborate', automate: 'Automate', partner: 'Partner' }

export const CURRENT_PLAN: Plan = 'basic'

/** The features from other plans that the homes offer as upgrades (versions 8 and 9). */
export const UPGRADES: { title: string; description: string; plan: Plan }[] = [
  { title: 'Invite colleagues and share templates', description: 'Work together on documents and templates.', plan: 'collaborate' },
  { title: 'Fill documents with employee data from CoreConnect', description: 'Names, dates and salaries are filled in automatically.', plan: 'automate' },
]
