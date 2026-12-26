import type { Ctx } from './context'

export function openAddLink(ctx: Ctx) {
  ctx.draftLabel.value = ''
  ctx.draftHref.value = ''
  ctx.addOpen.value = true
}
