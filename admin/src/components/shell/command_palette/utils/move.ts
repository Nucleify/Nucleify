import type { Ctx } from './context'

export function move(ctx: Ctx, delta: number) {
  if (!ctx.hits.value.length) return
  ctx.active.value = (ctx.active.value + delta + ctx.hits.value.length) % ctx.hits.value.length
}
