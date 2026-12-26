import type { Ctx } from './context'

export function closeAddLink(ctx: Ctx) {
  ctx.addOpen.value = false
}
