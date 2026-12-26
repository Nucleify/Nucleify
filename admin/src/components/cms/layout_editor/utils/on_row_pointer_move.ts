import type { Ctx } from './context'

export function onRowPointerMove(ctx: Ctx, event: PointerEvent) {
  if (ctx.dragPointerId !== event.pointerId) return

  if (!ctx.dragArmed) {
    if (ctx.pendingIndex === null || !ctx.pendingRow) return
    const dx = event.clientX - ctx.startX
    const dy = event.clientY - ctx.startY
    if (dx * dx + dy * dy < ctx.DRAG_THRESHOLD_PX * ctx.DRAG_THRESHOLD_PX) return
    event.preventDefault()
    ctx.beginDrag(ctx.pendingIndex, ctx.pendingRow, event.clientX, event.clientY)
    return
  }

  if (ctx.dragIndex.value === null) return
  event.preventDefault()
  ctx.positionGhost(event.clientX, event.clientY)
  ctx.updateDropSlotFromPoint(event.clientY)
}
