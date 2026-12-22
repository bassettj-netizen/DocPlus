import { useEffect } from 'react'
import { constants, ProgressIndicator, Typography } from '@goat-ui/goat-ui-core'
import { guideStore } from './guideStore'
import { FLOWS, type GoalFlow } from './flows'
import { useHelpers } from './paths'

const { colorPalette } = constants

// Sampled from the Figma "onb/GoalBar" strip — a pale primary tint, not one of the named tokens.
const GOAL_BAR_COLOR = '#EEF2FC'

/**
 * The Figma "onb/GoalBar": the strip under the header that shows where the
 * user is in a setup goal's flow — creating their first document, or (not in
 * the Figma, built the same way) a company template or the company layout. `current` is the step
 * in progress; the number of steps marks every step done.
 */
export default function GoalBar({ current, flow = 'document' }: { current: number; flow?: GoalFlow }) {
  const { floating, stepBar } = useHelpers()
  const { label, steps } = FLOWS[flow]

  // With the floating guide (versions 10 and 11) the guide shows the steps, so the bar just tells it where the user
  // is. Version 9 has no step bar at all.
  useEffect(() => {
    if (floating) guideStore.report(flow, current)
  }, [floating, flow, current])
  useEffect(() => {
    if (floating) return () => guideStore.report(null, 0)
  }, [floating])

  if (!stepBar) return null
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
