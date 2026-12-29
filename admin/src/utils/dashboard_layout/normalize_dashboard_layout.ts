import {
  CORE_WIDGET_IDS,
  DASHBOARD_STAT_ORDER,
  DASHBOARD_WIDGET_META,
} from './constants'
import { defaultSpan } from './default_span'
import type {
  DashboardLayout,
  DashboardStatId,
  DashboardStatTile,
  DashboardWidget,
  DashboardWidgetId,
} from './types'
import { widget } from './widget'

export function normalizeDashboardLayout(
  raw: unknown
): DashboardLayout | null {
  if (!raw || typeof raw !== 'object') return null
  const input = raw as Partial<DashboardLayout>
  if (!Array.isArray(input.widgets) || !Array.isArray(input.stats)) return null

  const seen = new Set<DashboardWidgetId>()
  const widgets: DashboardWidget[] = []
  for (const row of input.widgets) {
    if (!row || typeof row !== 'object') continue
    const id = row.id as DashboardWidgetId
    if (!(id in DASHBOARD_WIDGET_META) || seen.has(id)) continue
    seen.add(id)
    widgets.push({
      id,
      span: row.span === 'full' ? 'full' : 'half',
      hidden: Boolean(row.hidden),
    })
  }
  for (const id of Object.keys(DASHBOARD_WIDGET_META) as DashboardWidgetId[]) {
    if (seen.has(id)) continue
    widgets.push(widget(id, defaultSpan(id), !CORE_WIDGET_IDS.has(id)))
  }

  const seenStats = new Set<DashboardStatId>()
  const stats: DashboardStatTile[] = []
  for (const row of input.stats) {
    if (!row || typeof row !== 'object') continue
    const id = row.id as DashboardStatId
    if (!DASHBOARD_STAT_ORDER.includes(id) || seenStats.has(id)) continue
    seenStats.add(id)
    stats.push({ id, hidden: Boolean(row.hidden) })
  }
  for (const id of DASHBOARD_STAT_ORDER) {
    if (!seenStats.has(id)) stats.push({ id, hidden: false })
  }

  return { widgets, stats }
}
