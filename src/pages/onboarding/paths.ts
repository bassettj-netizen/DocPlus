import { createContext, useContext } from 'react'

export type HomeVisual = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10

/**
 * How a version helps the user along:
 *  · tours – the pages have product tours ("Product tours" in the side menu, the compass in the editor);
 *  · autoTours – each tour starts by itself on the first visit;
 *  · floating – the "Getting started" button and panel in the bottom right (FloatingGuide);
 *  · stepBar – the goal's steps in a strip under the header (GoalBar).
 */
export interface Helpers {
  tours: boolean
  autoTours: boolean
  floating: boolean
  stepBar: boolean
}

/** Versions 1–8: product tours, started on the first visit, and the step bar. */
export const TOUR_HELPERS: Helpers = { tours: true, autoTours: true, floating: false, stepBar: true }

/** Which onboarding version is showing: its routes' base path, the home page's visual, and its helpers. */
export interface OnboardingVersion {
  basePath: string
  /** The home page's picture of the three parts: 1 the four building-block cards; 2–9 the explorations (see HomePage). */
  homeVisual: HomeVisual
  helpers: Helpers
}

export const OnboardingVersionContext = createContext<OnboardingVersion>({ basePath: '/onboarding/version-1', homeVisual: 1, helpers: TOUR_HELPERS })

export const useOnboardingVersion = () => useContext(OnboardingVersionContext)

/** The current version's base path, for links between its screens. */
export const useBasePath = () => useOnboardingVersion().basePath

/** The current version's helpers: product tours, the floating guide, or both. */
export const useHelpers = () => useOnboardingVersion().helpers

/** The Haufe template the Personal Office work aid opens — the contract the editor's preview shows. */
export const WORK_AID_TEMPLATE_ID = 't10'
