import type { AdminAction } from '../../../../types/admin_actions'
import type { Ctx } from './context'

export async function onPick(ctx: Ctx, action: AdminAction) {
  if (action.disabled) return
  ctx.open.value = false
  await action.onClick()
}
