import { navigateTo } from '#imports'
import type { Ctx } from '../types'

export function go(ctx: Ctx, to: string) {
  ctx.open.value = false
  void navigateTo(to)
}
