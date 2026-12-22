import OnboardingRoutes from './OnboardingRoutes'
import { OnboardingVersionContext, TOUR_HELPERS, type Helpers, type HomeVisual } from './paths'

// An onboarding version: the same flow (OnboardingRoutes) under its own base path. Versions 1–8 differ only in the
// home page's picture of the three parts —
//  · 1: the Figma's four building-block cards;
//  · 2: one connected visual, the parts flowing into the company document;
//  · 3: a build-up strip, the page gaining each part's layer from left to right;
//  · 4: a setup map, the checklist's steps joined to the document in one card;
//  · 5: exploded layers, the document's three sheets in perspective;
//  · 6: a progress ring of the three parts around the document, beside the steps;
//  · 7: a timeline from a Haufe document to your company document, in the checklist's place.
//  · 8: version 2's visual with the setup checklist and the other plans' features folded into it.
// Versions 9–11 share one home (visual 9: the Figma "Combination" board's two start pages in one — any layer, in
// any order, each adding to the company document) and differ in how they help (Helpers):
//  · 9: product tours on every page, started on the first visit, without the step bar;
//  · 10: the floating "Getting started" guide in the bottom right, and no tours;
//  · 11: the floating guide, whose "Show me around" runs the page's tour on demand.
export default function OnboardingVersion({ version, homeVisual, helpers = TOUR_HELPERS }: { version: number; homeVisual: HomeVisual; helpers?: Helpers }) {
  return (
    <OnboardingVersionContext.Provider value={{ basePath: `/onboarding/version-${version}`, homeVisual, helpers }}>
      <OnboardingRoutes />
    </OnboardingVersionContext.Provider>
  )
}
