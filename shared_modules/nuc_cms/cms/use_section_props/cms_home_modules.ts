import { coalesceArray } from '../merge_props'

import { NUC_HOME_MODULES, type NucHomeModule } from '../defaults/content/home'

export function cmsHomeModules(cms: Record<string, unknown>): NucHomeModule[] {
  return coalesceArray(cms.modules, NUC_HOME_MODULES) as NucHomeModule[]
}
