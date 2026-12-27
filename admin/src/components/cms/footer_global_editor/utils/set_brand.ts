import type { Ctx } from '../types'

export function setBrand(ctx: Ctx, value: string) {
  ctx.patchActive({ brand: value })
}
