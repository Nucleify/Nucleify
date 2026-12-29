import type { Ctx } from '../types'

export function toggleCollapsed(ctx: Ctx, id: string) {
  ctx.collapsed.value = { ...ctx.collapsed.value, [id]: !ctx.isCollapsed(id) }
}
