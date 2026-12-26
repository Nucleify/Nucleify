import type { Ctx } from './context'

export function goActive(ctx: Ctx) {
  const hit = ctx.hits.value[ctx.active.value]
  if (hit) ctx.go(hit)
}
