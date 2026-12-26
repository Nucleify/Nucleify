import type { Ctx } from './context'

export function onRowPointerUp(ctx: Ctx, event: PointerEvent) {
  if (ctx.dragPointerId !== null && event.pointerId !== ctx.dragPointerId) return

  const from = ctx.dragIndex.value
  const to = ctx.dropSlot.value
  const shouldCommit =
    ctx.dragArmed && ctx.dragMoved && from !== null && to !== null && from !== to

  if (ctx.dragArmed) ctx.suppressNextClick()
  ctx.teardownDrag()

  if (!shouldCommit || from === null || to === null) return
  const list = [...ctx.sections.value]
  const [row] = list.splice(from, 1)
  if (!row) return
  list.splice(to, 0, row)
  ctx.emitOrdered(list)
}
