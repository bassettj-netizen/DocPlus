import { useSyncExternalStore } from 'react'
import { formatDate, type Template } from '../archiving/shared/data'

// The onboarding prototype's state: which of the three setup goals are done,
// the company templates the user has saved, and which product tours they've
// already seen (each shows once). The account starts empty — no company
// templates and no layout — as for a customer who has just got HR Dokumente. A
// module-level store like the other prototypes', so it survives moving
// between screens but resets on reload.

export type Goal = 'document' | 'layout' | 'template'

export const GOALS: Goal[] = ['document', 'layout', 'template']

export type TourKey = 'templates' | 'companyTemplateList' | 'editor' | 'layout' | 'templateEditor' | 'workAidWelcome'

interface OnboardingState {
  done: Record<Goal, boolean>
  /** Saved through the company template goal; they appear in the template list's My company folder. */
  companyTemplates: Template[]
  seenTours: Record<TourKey, boolean>
}

const initialState = (): OnboardingState => ({
  done: { document: false, layout: false, template: false },
  companyTemplates: [],
  seenTours: { templates: false, companyTemplateList: false, editor: false, layout: false, templateEditor: false, workAidWelcome: false },
})

let state = initialState()
const listeners = new Set<() => void>()

const update = (next: OnboardingState) => {
  state = next
  listeners.forEach((listener) => listener())
}

export const onboardingStore = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  getSnapshot() {
    return state
  },
  complete(goal: Goal) {
    if (state.done[goal]) return
    update({ ...state, done: { ...state.done, [goal]: true } })
  },
  /** Saves an adapted Haufe template as a company template, completing the template goal. Returns its id. */
  saveCompanyTemplate(name: string, base: Template) {
    const template: Template = {
      id: `company-${state.companyTemplates.length + 1}`,
      name,
      source: 'my-company',
      folder: base.folder,
      author: 'Lucy',
      updated: formatDate(new Date()),
      archiveCategory: base.archiveCategory,
    }
    update({ ...state, companyTemplates: [...state.companyTemplates, template], done: { ...state.done, template: true } })
    return template.id
  },
  seeTour(tour: TourKey) {
    if (state.seenTours[tour]) return
    update({ ...state, seenTours: { ...state.seenTours, [tour]: true } })
  },
  /** Back to a first visit: nothing done, every tour unseen. */
  reset() {
    update(initialState())
  },
}

export function useOnboarding() {
  return useSyncExternalStore(onboardingStore.subscribe, onboardingStore.getSnapshot)
}

export function doneCount(done: Record<Goal, boolean>) {
  return GOALS.filter((goal) => done[goal]).length
}
