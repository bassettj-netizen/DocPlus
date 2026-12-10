import { useState } from 'react'
import OnboardingTour, { type OnboardingTourStep } from './OnboardingTour'

/**
 * A tour for a page with no first-visit tour of its own (the home and Compare plans pages), started from the
 * side menu's "Product tours". Steps whose target isn't on the page are left out when it starts, so one list
 * serves every version's home.
 */
export default function usePageTour(steps: OnboardingTourStep[]) {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState(0)
  const [shown, setShown] = useState<OnboardingTourStep[]>([])

  const start = () => {
    setShown(steps.filter((step) => !step.target || document.querySelector(`[data-tour="${step.target}"]`)))
    setCurrent(0)
    setOpen(true)
  }

  const tour = <OnboardingTour steps={shown} open={open} current={current} onChange={setCurrent} onClose={() => setOpen(false)} />
  return { start, tour }
}
