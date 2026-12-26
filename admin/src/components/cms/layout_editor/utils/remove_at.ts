import type { Ctx } from './context'

export function removeAt(ctx: Ctx, index: number) {
  ctx.removeIndex.value = index
}
