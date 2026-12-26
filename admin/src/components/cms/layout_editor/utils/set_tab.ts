import type { Ctx } from './context'

export function setTab(ctx: Ctx, id: string, tab: 'content' | 'advanced') {
  ctx.tabs.value = { ...ctx.tabs.value, [id]: tab }
}
