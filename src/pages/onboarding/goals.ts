import { constants } from '@goat-ui/goat-ui-core'
import type { Goal } from './store'

const { colorPalette } = constants

/** Each goal's colour: its dot here, and its part of the illustrations on the home page. */
export const GOAL_COLORS: Record<Goal, string> = { document: colorPalette.yellow.base, layout: colorPalette.purple.base, template: colorPalette.blue.base }

/** Each goal's line in the setup checklist. */
export const GOAL_COPY: Record<Goal, { section: string; title: string; description: string }> = {
  document: { section: 'DOCUMENT', title: 'Create your first document', description: 'Pick a Haufe template, fill in the fields and export it.' },
  layout: { section: 'LAYOUT', title: 'Set up your company layout', description: 'Add your logo and footer – they appear on every document.' },
  template: { section: 'TEMPLATE', title: 'Save your first company template', description: 'Adapt a Haufe template once and reuse it for every new hire.' },
}
