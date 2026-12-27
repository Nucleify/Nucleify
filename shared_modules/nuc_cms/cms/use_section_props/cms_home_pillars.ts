import { coalesceArray } from '../merge_props'

import { NUC_HOME_PILLARS, type NucHomePillar } from '../defaults/content/home'

export function cmsHomePillars(cms: Record<string, unknown>): NucHomePillar[] {
  return coalesceArray(cms.items, NUC_HOME_PILLARS) as NucHomePillar[]
}
