import type { Action } from '@admin'
import type { Ctx } from '../types'

export async function onPick(ctx: Ctx, action: Action) {
  if (action.disabled) return
  ctx.open.value = false
  await action.onClick()
}
