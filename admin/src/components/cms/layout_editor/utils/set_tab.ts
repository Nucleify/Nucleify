import type { Ctx } from '../types'

export function setTab(ctx: Ctx, id: string, tab: 'content' | 'advanced') {
  ctx.tabs.value = { ...ctx.tabs.value, [id]: tab }
}
