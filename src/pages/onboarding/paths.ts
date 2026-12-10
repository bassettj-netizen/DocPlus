import { createContext, useContext } from 'react'

export type HomeVisual = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8

/** Which onboarding version is showing: its routes' base path, and the home page's visual. */
export interface OnboardingVersion {
  basePath: string
  /** The home page's picture of the three parts: 1 the four building-block cards; 2–7 the explorations (see HomePage). */
  homeVisual: HomeVisual
}

export const OnboardingVersionContext = createContext<OnboardingVersion>({ basePath: '/onboarding/version-1', homeVisual: 1 })

export const useOnboardingVersion = () => useContext(OnboardingVersionContext)

/** The current version's base path, for links between its screens. */
export const useBasePath = () => useOnboardingVersion().basePath

/** The Haufe template the Personal Office work aid opens — the contract the editor's preview shows. */
export const WORK_AID_TEMPLATE_ID = 't10'
