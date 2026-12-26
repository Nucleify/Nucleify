import type { Ctx } from './context'

export function onSearch(ctx: Ctx, value: string) {
  ctx.search.value = value
  ctx.page.value = 1
  ctx.clearSelection()
  ctx.emit('search', value)
}
