import {
  DASHBOARD_WIDGET_META,
  type DashboardWidgetId,
} from '../../../../utils/dashboard_layout'

export function widgetTitle(id: DashboardWidgetId) {
  return DASHBOARD_WIDGET_META[id].title
}
