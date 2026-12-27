import { annularSector } from './annular_sector'
import { NUC_INVESTOR_SHELLS } from './constants'
import type { NucInvestorShellArc } from './types'

/** Equal framework slices for the thesis donut (home pillars kinship). */
export function nucInvestorShellArcs(): NucInvestorShellArc[] {
  const cx = 50
  const cy = 50
  const radius = 46
  const innerRadius = 28
  const gapDeg = 3
  const count = NUC_INVESTOR_SHELLS.length
  const sweep = 360 / count
  let cursor = -90
  return NUC_INVESTOR_SHELLS.map((shell) => {
    const pad = Math.min(gapDeg / 2, sweep / 6)
    const start = cursor + pad
    const end = cursor + sweep - pad
    cursor += sweep
    return {
      id: shell.id,
      label: shell.label,
      d: annularSector(cx, cy, innerRadius, radius, start, end),
      color: shell.color,
    }
  })
}
