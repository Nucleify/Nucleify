import { arcsFromSweeps } from './arcs_from_sweeps'
import type { DonutArc, WebShareGroup, WebShareSlice } from '../types'

/** Build SVG donut arcs from CMS share slices + groups. */
export function webShareArcsFrom(config: {
  cx: number
  cy: number
  radius: number
  innerRadius: number
  gapDeg: number
  slices: readonly WebShareSlice[]
  groups: readonly WebShareGroup[]
}): DonutArc[] {
  const byId = Object.fromEntries(config.slices.map((s) => [s.id, s]))
  const packed = config.groups.map((group) => ({
    group,
    weight: group.sliceIds.reduce((sum, id) => sum + (byId[id]?.pct ?? 0), 0),
  }))
  const total = packed.reduce((sum, item) => sum + item.weight, 0) || 1
  return arcsFromSweeps(
    packed.map(({ group, weight }) => ({
      id: group.id,
      label: group.label,
      color: group.color,
      sweep: (weight / total) * 360,
    })),
    config
  )
}
