import type { Ctx } from '../types'

export function openAddLink(ctx: Ctx) {
  ctx.draftLabel.value = ''
  ctx.draftHref.value = ''
  ctx.addOpen.value = true
}
