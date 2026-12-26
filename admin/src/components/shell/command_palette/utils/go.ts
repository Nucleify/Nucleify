import type { AdminSearchHit } from '../../../../utils/admin_search'
import { navigateTo } from '#imports'
import type { Ctx } from './context'

export async function go(ctx: Ctx, hit: AdminSearchHit) {
  ctx.emit('close')
  await navigateTo(hit.to)
}
