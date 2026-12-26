import type { Ctx } from './context'

export function tabFor(ctx: Ctx, id: string) {
  return ctx.tabs.value[id] || 'content'
}
