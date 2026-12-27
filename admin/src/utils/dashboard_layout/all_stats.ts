import { DASHBOARD_STAT_ORDER } from './constants/dashboard_meta'
import type { DashboardStatTile } from './types'

export function allStats(): DashboardStatTile[] {
  return DASHBOARD_STAT_ORDER.map((id) => ({ id, hidden: false }))
}
