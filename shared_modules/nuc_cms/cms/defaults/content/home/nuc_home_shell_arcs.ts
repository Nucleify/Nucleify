import { annularSector } from './annular_sector'
import { NUC_HOME_SHELLS } from './constants'
import type { NucHomeShellArc } from './types'

export function nucHomeShellArcs(): NucHomeShellArc[] {
  const cx = 50
  const cy = 50
  const radius = 46
  const innerRadius = 28
  const gapDeg = 3
  const sweep = 360 / NUC_HOME_SHELLS.length
  let cursor = -90
  return NUC_HOME_SHELLS.map((shell) => {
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
