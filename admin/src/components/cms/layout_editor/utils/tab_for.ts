import type { Ctx } from '../types'

export function tabFor(ctx: Ctx, id: string) {
  return ctx.tabs.value[id] || 'content'
}
