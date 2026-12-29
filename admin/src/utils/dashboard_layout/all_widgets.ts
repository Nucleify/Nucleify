import { DASHBOARD_WIDGET_META } from './constants/dashboard_meta'
import { defaultSpan } from './default_span'
import type { DashboardWidget, DashboardWidgetId } from './types'
import { widget } from './widget'

export function allWidgets(visible: DashboardWidget[]): DashboardWidget[] {
  const seen = new Set(visible.map((w) => w.id))
  const extra = (Object.keys(DASHBOARD_WIDGET_META) as DashboardWidgetId[])
    .filter((id) => !seen.has(id))
    .map((id) => widget(id, defaultSpan(id), true))
  return [...visible, ...extra]
}
