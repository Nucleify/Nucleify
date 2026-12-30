import {
  DASHBOARD_WIDGET_META,
  type DashboardWidgetId,
} from '@admin'

export function widgetTitle(id: DashboardWidgetId) {
  return DASHBOARD_WIDGET_META[id].title
}
