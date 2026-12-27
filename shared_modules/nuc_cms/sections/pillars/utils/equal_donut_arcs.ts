import { arcsFromSweeps } from './arcs_from_sweeps'
import type { DonutArc } from '../types'

/** Equal framework slices for the pillars / thesis donut. */
export function equalDonutArcs(
  shells: readonly { id: string; label: string; color: string }[],
  layout = { cx: 50, cy: 50, radius: 46, innerRadius: 28, gapDeg: 3 }
): DonutArc[] {
  const sweep = 360 / Math.max(shells.length, 1)
  return arcsFromSweeps(
    shells.map((shell) => ({ ...shell, sweep })),
    layout
  )
}
