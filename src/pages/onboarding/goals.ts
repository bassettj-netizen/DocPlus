import type { Goal } from './store'

/**
 * Each goal's colour: its dot here, and its part of the illustrations on the home page. Chosen for the goals rather
 * than taken from the palette: they sit in the hue gaps the plan chips leave (Basic blue, Collaborate cyan, Automate
 * orange, Partner purple – see PlanChip), clear of the semantic colours, at the palette's saturation so they still
 * look like GOAT-UI. Violet for the document (legally sound), emerald for the layout (on brand), rose for the company
 * template (in your words).
 */
export const GOAL_COLORS: Record<Goal, string> = { document: '#7558F2', layout: '#1E9E6A', template: '#E5487D' }

/** Each goal's palest tints, light then deeper (its colour mixed with 90% and 78% white): the backgrounds behind its illustrations. */
export const GOAL_TINTS: Record<Goal, [string, string]> = {
  document: ['#F1EEFE', '#E1DAFC'],
  layout: ['#E8F5F0', '#CEEADE'],
  template: ['#FCEDF2', '#F9D7E2'],
}

/** Each goal's line in the setup checklist. */
export const GOAL_COPY: Record<Goal, { section: string; title: string; description: string }> = {
  document: { section: 'DOCUMENT', title: 'Create your first document', description: 'Pick a Haufe template, fill in the fields and export it.' },
  layout: { section: 'LAYOUT', title: 'Set up your company layout', description: 'Add your logo and footer – they appear on every document.' },
  template: { section: 'TEMPLATE', title: 'Save your first company template', description: 'Adapt a Haufe template once and reuse it for every new hire.' },
}
