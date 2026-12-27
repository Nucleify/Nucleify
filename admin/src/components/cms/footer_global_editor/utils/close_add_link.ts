import type { Ctx } from '../types'

export function closeAddLink(ctx: Ctx) {
  ctx.addOpen.value = false
}
