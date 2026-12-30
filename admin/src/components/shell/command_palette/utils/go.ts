import type { AdminSearchHit } from '@admin'
import { navigateTo } from '#imports'
import type { Ctx } from '../types'

export async function go(ctx: Ctx, hit: AdminSearchHit) {
  ctx.emit('close')
  await navigateTo(hit.to)
}
