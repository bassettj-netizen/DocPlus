import { useEffect, type ComponentProps, type ReactNode } from 'react'
import { ButtonPrimary, buttonVariants, Tour } from '@goat-ui/goat-ui-core'
import type { ButtonConfig } from '@goat-ui/goat-ui-core'
import { guideStore } from './guideStore'

type TourPlacement = NonNullable<ComponentProps<typeof Tour>['placement']>

export interface OnboardingTourStep {
  title: string
  description: ReactNode
  /** The data-tour value of the element the step points at; none centres the step on the screen. */
  target?: string
  /**
   * A selector for the element around the target to highlight instead – for parts of GOAT-UI components that take
   * no data attributes, such as one section of a Collapsible (the marker sits in its header).
   */
  within?: string
  /** Where the popover sits around the target, as in the Figma. */
  placement?: TourPlacement
  /** The last step's button; "Next" on the others. */
  finishLabel?: string
}

interface OnboardingTourProps {
  steps: OnboardingTourStep[]
  open: boolean
  current: number
  onChange: (current: number) => void
  /** Closing with the cross, or finishing on the last step. */
  onClose: () => void
}

/**
 * Points a tour step at the element marked data-tour="key" — or, when that's a marker inside a menu item (the
 * Sidebar's items take no data attributes), at the whole item.
 */
const tourTarget = (key: string, within?: string) => () => {
  const element = document.querySelector<HTMLElement>(`[data-tour="${key}"]`)
  if (within) return element?.closest<HTMLElement>(within) ?? element
  return element?.closest<HTMLElement>('li') ?? element
}

// The Figma "Tour" popovers: title, description, the "n / m" counter (GOAT-UI's
// Tour draws it) and Previous / Next, over a mask that cuts out the element
// it describes.
//
// The Tour scrolls each target into view, so targets should be small and on
// screen already, inside containers that can't scroll (overflow: clip) —
// otherwise the page shifts under the mask.
export default function OnboardingTour({ steps, open, current, onChange, onClose }: OnboardingTourProps) {
  // Tours render on <body>; this class lets index.css narrow them to the Figma's 450px.
  useEffect(() => {
    document.body.classList.add('onboarding-tour')
    return () => document.body.classList.remove('onboarding-tour')
  }, [])

  // The floating guide (versions 10 and 11) steps aside while a tour is showing.
  useEffect(() => {
    guideStore.setTourOpen(open)
  }, [open])
  useEffect(() => () => guideStore.setTourOpen(false), [])

  const tourSteps = steps.map((step, index) => {
    const last = index === steps.length - 1
    const actions: ButtonConfig[] = [
      ...(index > 0 ? [{ variant: buttonVariants.TERTIARY, props: { children: 'Previous', onClick: () => onChange(index - 1) } }] : []),
      {
        variant: buttonVariants.PRIMARY,
        props: { children: last ? (step.finishLabel ?? 'Got it') : 'Next', onClick: () => (last ? onClose() : onChange(index + 1)) },
      },
    ]
    return {
      title: step.title,
      // GOAT-UI's Tour leaves out the footer (and so the buttons) when there's only one step, so a lone step
      // carries its button in the body instead.
      description:
        steps.length === 1 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {step.description}
            <div style={{ alignSelf: 'flex-end' }}>
              <ButtonPrimary onClick={onClose}>{step.finishLabel ?? 'Got it'}</ButtonPrimary>
            </div>
          </div>
        ) : (
          step.description
        ),
      target: step.target ? tourTarget(step.target, step.within) : undefined,
      actions,
    }
  })

  return <Tour steps={tourSteps} open={open} current={current} placement={steps[current]?.placement} onClose={onClose} />
}
