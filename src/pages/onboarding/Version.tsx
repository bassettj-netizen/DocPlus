import OnboardingRoutes from './OnboardingRoutes'
import { OnboardingVersionContext, type HomeVisual } from './paths'

// An onboarding version: the same flow (OnboardingRoutes) under its own base path, differing only in the home
// page's picture of the three parts —
//  · 1: the Figma's four building-block cards;
//  · 2: one connected visual, the parts flowing into the company document;
//  · 3: a build-up strip, the page gaining each part's layer from left to right;
//  · 4: a setup map, the checklist's steps joined to the document in one card;
//  · 5: exploded layers, the document's three sheets in perspective;
//  · 6: a progress ring of the three parts around the document, beside the steps;
//  · 7: a timeline from a Haufe document to your company document, in the checklist's place.
//  · 8: version 2's visual with the setup checklist and the other plans' features folded into it.
export default function OnboardingVersion({ version }: { version: HomeVisual }) {
  return (
    <OnboardingVersionContext.Provider value={{ basePath: `/onboarding/version-${version}`, homeVisual: version }}>
      <OnboardingRoutes />
    </OnboardingVersionContext.Provider>
  )
}
