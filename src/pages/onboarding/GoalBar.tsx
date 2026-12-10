import { constants, ProgressIndicator, Typography } from '@goat-ui/goat-ui-core'

const { colorPalette } = constants

/** The steps for each goal that has its own flow: the first document (also from a work aid), a company template, and the layout. */
const FLOWS = {
  document: { label: 'Create a document', steps: ['Select template', 'Fill in', 'Save'] },
  template: { label: 'Create a company template', steps: ['Select template', 'Adapt', 'Save'] },
  layout: { label: 'Create your company layout', steps: ['Add logo', 'Add footer', 'Save'] },
  // Arriving from a Personal Office work aid: the template was chosen there.
  workAid: { label: 'Finish your contract', steps: ['Template chosen', 'Fill in', 'Export'] },
}

// Sampled from the Figma "onb/GoalBar" strip — a pale primary tint, not one of the named tokens.
const GOAL_BAR_COLOR = '#EEF2FC'

/**
 * The Figma "onb/GoalBar": the strip under the header that shows where the
 * user is in a setup goal's flow — creating their first document, or (not in
 * the Figma, built the same way) a company template or the company layout. `current` is the step
 * in progress; the number of steps marks every step done.
 */
export default function GoalBar({ current, flow = 'document' }: { current: number; flow?: keyof typeof FLOWS }) {
  const { label, steps } = FLOWS[flow]
  return (
    <div
      className="onboarding-goal-bar"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '8px 32px',
        backgroundColor: GOAL_BAR_COLOR,
        borderBottom: `1px solid ${colorPalette.neutral.lighten3}`,
        flexShrink: 0,
      }}
    >
      <Typography as="span" color="neutral-darken2">
        {label}
      </Typography>
      <div style={{ width: 480 }}>
        {/* Centred on the label and each other by .onboarding-goal-bar in index.css. */}
        <ProgressIndicator items={steps.map((title) => ({ title }))} current={current} />
      </div>
    </div>
  )
}
