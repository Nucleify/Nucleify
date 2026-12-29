import { coalesceStringRows } from '../merge_props'

import { NUC_HOME_PULSE_SHELLS } from '../defaults/content/home'

export function cmsHomePulseShells(cms: Record<string, unknown>): string[] {
  return coalesceStringRows(cms.shells, NUC_HOME_PULSE_SHELLS)
}
