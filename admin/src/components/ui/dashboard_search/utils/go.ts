import { navigateTo } from '#imports'
import type { Ctx } from './context'

export function go(ctx: Ctx, to: string) {
  ctx.open.value = false
  void navigateTo(to)
}
