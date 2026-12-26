import type { Ctx } from './context'

export function setBrand(ctx: Ctx, value: string) {
  ctx.patchActive({ brand: value })
}
