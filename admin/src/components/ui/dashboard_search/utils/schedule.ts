import type { Ctx } from './context'

export function schedule(ctx: Ctx) {
  if (ctx.timer) clearTimeout(ctx.timer)
  ctx.timer = setTimeout(() => {
    void ctx.runSearch()
  }, 220)
}
