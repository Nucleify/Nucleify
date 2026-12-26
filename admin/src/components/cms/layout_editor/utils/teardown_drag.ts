import type { Ctx } from './context'

export function teardownDrag(ctx: Ctx) {
  window.removeEventListener('pointermove', ctx.onRowPointerMove)
  window.removeEventListener('pointerup', ctx.onRowPointerUp)
  window.removeEventListener('pointercancel', ctx.onRowPointerUp)
  ctx.clearDragGhost()
  ctx.dragPointerId = null
  ctx.dragMoved = false
  ctx.dragArmed = false
  ctx.pendingIndex = null
  ctx.pendingRow = null
  ctx.dragIndex.value = null
  ctx.dropSlot.value = null
}
