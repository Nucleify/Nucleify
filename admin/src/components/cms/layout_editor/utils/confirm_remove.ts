import type { Ctx } from './context'

export function confirmRemove(ctx: Ctx) {
  if (ctx.removeIndex.value === null) return
  const list = [...ctx.sections.value]
  list.splice(ctx.removeIndex.value, 1)
  ctx.removeIndex.value = null
  ctx.emitOrdered(list)
}
