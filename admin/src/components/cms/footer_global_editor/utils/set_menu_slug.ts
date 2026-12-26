import type { Ctx } from './context'

export function setMenuSlug(ctx: Ctx, value: string) {
  ctx.emitNormalized({ menuSlug: value })
}
