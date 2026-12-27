import type { DashboardSpan, DashboardWidget, DashboardWidgetId } from './types'

export function widget(
  id: DashboardWidgetId,
  span: DashboardSpan,
  hidden = false
): DashboardWidget {
  return { id, span, hidden }
}
