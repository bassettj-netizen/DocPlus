/** The steps for each goal that has its own flow: the first document (also from a work aid), a company template, and the layout. */
export const FLOWS = {
  document: { label: 'Create a document', steps: ['Select template', 'Fill in', 'Save'] },
  template: { label: 'Create a company template', steps: ['Select template', 'Adapt', 'Save'] },
  layout: { label: 'Create your company layout', steps: ['Add logo', 'Add footer', 'Save'] },
  // Arriving from a Personal Office work aid: the template was chosen there.
  workAid: { label: 'Finish your contract', steps: ['Template chosen', 'Fill in', 'Export'] },
}

export type GoalFlow = keyof typeof FLOWS
