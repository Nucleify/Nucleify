import type { Ctx, DashboardWidgetFrameEmit } from '../types'
import { onDragStart as onDragStartUtil } from './on_drag_start'

export function useDashboardWidgetFrame(emit: DashboardWidgetFrameEmit) {
  const ctx: Ctx = {
    emit,
    onDragStart,
  }

  function onDragStart(event: DragEvent) {
    return onDragStartUtil(ctx, event)
  }

  return { onDragStart }
}
