import { HOLO_CUBE_LANES } from './constants'
import type { HoloCubeFace } from './types'

import type { NucHomeModuleLaneId } from '../../cms/defaults/content/home'

/** Build cube face labels from a lane → string map (CMS / copy bags). */
export function holoCubeFaces(
  labels: Partial<Record<NucHomeModuleLaneId, string>>
): HoloCubeFace[] {
  return HOLO_CUBE_LANES.map((id) => ({
    id,
    label: labels[id] ?? id,
  }))
}
