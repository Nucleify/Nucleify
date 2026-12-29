import { annularSector } from './annular_sector'
import type { ArcInput, DonutArc } from '../types'

export function arcsFromSweeps(
  items: readonly ArcInput[],
  layout: {
    cx: number
    cy: number
    radius: number
    innerRadius: number
    gapDeg: number
  }
): DonutArc[] {
  const { cx, cy, radius, innerRadius, gapDeg } = layout
  let cursor = -90
  return items.map((item) => {
    const pad = Math.min(gapDeg / 2, item.sweep / 6)
    const start = cursor + pad
    const end = cursor + item.sweep - pad
    cursor += item.sweep
    return {
      id: item.id,
      label: item.label,
      d: annularSector(cx, cy, innerRadius, radius, start, end),
      color: item.color,
    }
  })
}
