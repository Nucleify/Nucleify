import type { Ctx } from '../types'

export function removeAt(ctx: Ctx, index: number) {
  ctx.removeIndex.value = index
}
