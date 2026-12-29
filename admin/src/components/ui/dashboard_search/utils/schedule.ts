import type { Ctx } from '../types'

export function schedule(ctx: Ctx) {
  if (ctx.timer) clearTimeout(ctx.timer)
  ctx.timer = setTimeout(() => {
    void ctx.runSearch()
  }, 220)
}
