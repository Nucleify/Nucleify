import type { Ctx } from '../types'

export function setMenuSlug(ctx: Ctx, value: string) {
  ctx.emitNormalized({ menuSlug: value })
}
