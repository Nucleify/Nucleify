import { coalesceStringRows } from '../merge_props'

import { NUC_HOME_INSTALL_STEPS } from '../defaults/content/home'

export function cmsHomeInstallSteps(cms: Record<string, unknown>): string[] {
  return coalesceStringRows(cms.installSteps, NUC_HOME_INSTALL_STEPS)
}
