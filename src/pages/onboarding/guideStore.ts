import { useEffect, useRef, useSyncExternalStore } from 'react'
import type { GoalFlow } from './flows'

// The floating guide's state (versions 10 and 11), shared between the pages and the guide drawn over them:
//  · flow and step – the goal flow the user is in and the step in progress, which the page's GoalBar reports
//    in the step bar's place (none on the home);
//  · open – whether the panel is out; it opens by itself when the user enters a flow;
//  · pageTour – the current page's tour, for the guide's "Show me around" (version 11); tourOpen – a tour is
//    showing, so the guide steps aside, and comes back afterwards if it launched the tour.
// Module-level, like the onboarding store: it survives moving between screens and resets on reload.

interface GuideState {
  flow: GoalFlow | null
  step: number
  open: boolean
  pageTour: (() => void) | null
  tourOpen: boolean
  /** The guide launched the showing tour, so it reopens when the tour closes. */
  reopenAfterTour: boolean
  /** The flow last entered since the home, so moving between its pages doesn't reopen a panel the user hid. */
  lastFlow: GoalFlow | null
  /** How far above the screen's foot the guide sits, so it clears a page's bottom toolbar (the template list's Continue). */
  lift: number
}

let state: GuideState = { flow: null, step: 0, open: false, pageTour: null, tourOpen: false, reopenAfterTour: false, lastFlow: null, lift: 0 }
const listeners = new Set<() => void>()

const update = (patch: Partial<GuideState>) => {
  state = { ...state, ...patch }
  listeners.forEach((listener) => listener())
}

export const guideStore = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  getSnapshot() {
    return state
  },
  /** A page's step bar reports where the user is; starting a flow (not just its next page) opens the panel. */
  report(flow: GoalFlow | null, step: number) {
    if (flow === state.flow && step === state.step) return
    const entering = flow !== null && flow !== state.lastFlow
    update({ flow, step, open: entering ? true : state.open, lastFlow: flow ?? state.lastFlow })
  },
  /** Back on the home: the next goal started opens the panel again. */
  atHome() {
    if (state.lastFlow !== null) update({ lastFlow: null })
  },
  setOpen(open: boolean) {
    update({ open })
  },
  setLift(lift: number) {
    if (lift !== state.lift) update({ lift })
  },
  setPageTour(pageTour: (() => void) | null) {
    update({ pageTour })
  },
  /** "Show me around": the panel steps aside for the page's tour, and comes back once it's done. */
  showAround() {
    const tour = state.pageTour
    if (!tour) return
    update({ open: false, reopenAfterTour: true })
    tour()
  },
  setTourOpen(tourOpen: boolean) {
    if (tourOpen === state.tourOpen) return
    if (!tourOpen && state.reopenAfterTour) update({ tourOpen, open: true, reopenAfterTour: false })
    else update({ tourOpen })
  },
}

export function useGuide() {
  return useSyncExternalStore(guideStore.subscribe, guideStore.getSnapshot)
}

/** Offers the page's tour to the guide's "Show me around" while the page is showing (none: no tour to offer). */
export function useGuideTour(start: (() => void) | undefined) {
  const latest = useRef(start)
  useEffect(() => {
    latest.current = start
  })
  const offered = Boolean(start)
  useEffect(() => {
    if (!offered) return
    guideStore.setPageTour(() => latest.current?.())
    return () => guideStore.setPageTour(null)
  }, [offered])
}

/** Lifts the guide clear of the page's bottom toolbar while the page is showing. */
export function useGuideLift(lift: number) {
  useEffect(() => {
    guideStore.setLift(lift)
    return () => guideStore.setLift(0)
  }, [lift])
}
