import { GOAL_TINTS } from '../goals'
import type { Goal } from '../store'
import { MiniPage } from '../version2/parts'

interface LayerBandProps {
  goal: Goal
  done: boolean
  height: number
  /** Leave out to fill the width it's given. */
  width?: number
  /** The page's size in the band. */
  scale?: number
}

/**
 * A layer's illustration: its colour's palest tint, Option 1's two hills along the foot, and the layer's own page
 * (grey and dashed until it's done, then outlined in its colour) in the middle. The hills are traced from Option 1's illustration (232 × 126):
 * behind, a hill peaking on the left and swelling again on the right; in front, a hollow rising to both edges.
 */
export default function LayerBand({ goal, done, height, width, scale = 1.2 }: LayerBandProps) {
  const [light, deep] = GOAL_TINTS[goal]
  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        flexShrink: 0,
        borderRadius: 4,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: light,
      }}
    >
      <svg viewBox="0 0 232 126" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-hidden>
        <path d="M0 85 C 30 76, 50 72, 66 73 C 90 74, 110 88, 135 89 C 155 90, 165 84, 185 83 C 205 82, 220 84, 232 85 L 232 126 L 0 126 Z" fill={deep} opacity={0.6} />
        <path d="M0 86 C 30 92, 70 104, 100 103 C 125 102, 140 94, 165 93 C 195 92, 215 88, 232 87 L 232 126 L 0 126 Z" fill={deep} />
      </svg>
      <div style={{ position: 'relative', transform: `scale(${scale})` }}>
        <MiniPage goal={goal} done={done} outline />
      </div>
    </div>
  )
}
