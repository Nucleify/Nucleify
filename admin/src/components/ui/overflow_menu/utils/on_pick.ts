import type { AdminAction } from '../../../../types/actions'
import type { Ctx } from '../types'

export async function onPick(ctx: Ctx, action: AdminAction) {
  if (action.disabled) return
  ctx.open.value = false
  await action.onClick()
}
