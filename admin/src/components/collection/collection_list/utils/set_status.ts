import type { Ctx } from './context'

export function setStatus(ctx: Ctx, value: string) {
  if (ctx.status.value === value) return
  ctx.status.value = value
  ctx.page.value = 1
  ctx.clearSelection()
  ctx.emit('update:status', value)
}
