import type { Goal } from '../store'

// What versions 9–11 (their home, and the floating guide) say about each part: Option 1's "What would you like to do
// first?" choices, each told by the value it adds to every document (Option 2's layers, without counting them).
//  · value – the benefit's short name: the card's tag and the document's legend, which together read
//    "Legally sound, on brand, in your words";
//  · benefit – the same value in a sentence, under the floating guide's title while that part is in progress.
export const LAYER_COPY: Record<Goal, { title: string; description: string; action: string; value: string; benefit: string; again: string }> = {
  document: {
    title: 'Create a document now',
    description: 'Start from a Haufe template checked by legal experts, add your employee’s details and export a finished document in minutes.',
    action: 'Create document',
    value: 'Legally sound',
    benefit: 'Legally checked content, filled in with your employee’s details',
    again: 'Create another',
  },
  layout: {
    title: 'Set up my company layout',
    description: 'Your logo and footer on every page, so each document looks like it comes from your company.',
    action: 'Set up layout',
    value: 'On brand',
    benefit: 'Your logo and footer on every document you create',
    again: 'Edit layout',
  },
  template: {
    title: 'Build my company template',
    description: 'Put a Haufe template into your company’s own words – write it once, reuse it for every new hire.',
    action: 'Build a template',
    value: 'In your words',
    benefit: 'Your company’s wording, ready to reuse for every new hire',
    again: 'Build another',
  },
}

/** The values done so far, as the company document's caption: "Legally sound, on brand, in your words" once all are done. */
export const sentence = (values: string[]) => values.map((value, index) => (index === 0 ? value : value.toLowerCase())).join(', ')
