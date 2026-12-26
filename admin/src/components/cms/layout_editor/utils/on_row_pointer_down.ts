import type { Ctx } from './context'

export function onRowPointerDown(ctx: Ctx, index: number, event: PointerEvent) {
  if (event.button !== 0) return
  const row = event.currentTarget as HTMLElement
  if (!row.classList.contains('admin-layout-editor-row')) return

  ctx.dragMoved = false
  ctx.dragArmed = false
  ctx.dragPointerId = event.pointerId
  ctx.pendingIndex = index
  ctx.pendingRow = row
  ctx.startX = event.clientX
  ctx.startY = event.clientY
  const rect = row.getBoundingClientRect()
  ctx.dragOffsetX = event.clientX - rect.left
  ctx.dragOffsetY = event.clientY - rect.top

  window.addEventListener('pointermove', ctx.onRowPointerMove)
  window.addEventListener('pointerup', ctx.onRowPointerUp)
  window.addEventListener('pointercancel', ctx.onRowPointerUp)
}
