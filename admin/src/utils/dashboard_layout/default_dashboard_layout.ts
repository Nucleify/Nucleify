import { cloneLayout } from './clone_layout'
import { DASHBOARD_PRESETS } from './constants'
import type { DashboardLayout } from './types'

export function defaultDashboardLayout(): DashboardLayout {
  return cloneLayout(DASHBOARD_PRESETS.default)
}
