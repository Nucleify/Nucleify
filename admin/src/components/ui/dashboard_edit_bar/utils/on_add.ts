import type { DashboardWidgetId } from '../../../../utils/dashboard_layout'
import type { Ctx } from './context'

export function onAdd(ctx: Ctx, id: DashboardWidgetId) {
  ctx.emit('add', id)
  ctx.addOpen.value = false
}
