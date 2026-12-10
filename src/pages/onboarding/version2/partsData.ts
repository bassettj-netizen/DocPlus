import { constants } from '@goat-ui/goat-ui-core'
import type { Goal } from '../store'

// What the home visuals (versions 2–7) say about each part, and the sizes and colours they share.

const { colorPalette } = constants

export const GREY = colorPalette.neutral.lighten3
export const MUTED = colorPalette.neutral.lighten2
// Sampled from the version 1 home: the tint behind the result.
export const RESULT_TINT = '#EAEFFA'

export const DOC_WIDTH = 236
export const DOC_HEIGHT = 312

export const PARTS: Record<Goal, { title: string; value: string; result: string; action: string; adds: string }> = {
  document: {
    title: 'Document',
    value: 'Haufe’s legally checked content, filled in with your employee’s details.',
    result: 'Your data',
    action: 'Create document',
    adds: 'Start with a Haufe document',
  },
  layout: {
    title: 'Layout',
    value: 'Your logo and footer on every page – set up once, applied everywhere.',
    result: 'Your brand',
    action: 'Create layout',
    adds: 'Add your layout',
  },
  template: {
    title: 'Company template',
    value: 'Your own wording of a Haufe template, reused for every new hire.',
    result: 'Your wording',
    action: 'Create company template',
    adds: 'Add your wording',
  },
}

/** Only this part's layer coloured. */
export const doneOnly = (goal: Goal): Record<Goal, boolean> => ({ document: goal === 'document', layout: goal === 'layout', template: goal === 'template' })

/** Every layer up to and including this part's, in the build-up order document → layout → template. */
export const upTo = (goal: Goal): Record<Goal, boolean> => ({ document: true, layout: goal === 'layout' || goal === 'template', template: goal === 'template' })
