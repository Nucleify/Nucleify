import type { DashboardLayout } from './types'

export function cloneLayout(layout: DashboardLayout): DashboardLayout {
  return {
    widgets: layout.widgets.map((w) => ({ ...w })),
    stats: layout.stats.map((s) => ({ ...s })),
  }
}
