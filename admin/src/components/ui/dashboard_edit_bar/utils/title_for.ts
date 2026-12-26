import { DASHBOARD_WIDGET_META } from '../../../../utils/dashboard_layout'
import type { DashboardWidgetId } from '../../../../utils/dashboard_layout'
import type { Ctx } from './context'

export function titleFor(ctx: Ctx, id: DashboardWidgetId) {
  return DASHBOARD_WIDGET_META[id].title
}
