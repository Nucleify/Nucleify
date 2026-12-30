import { DASHBOARD_WIDGET_META, type DashboardWidgetId } from '@admin'
import type { Ctx } from '../types'

export function titleFor(ctx: Ctx, id: DashboardWidgetId) {
  return DASHBOARD_WIDGET_META[id].title
}
