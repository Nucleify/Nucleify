import type { Ctx } from '../types'

export function onHide(ctx: Ctx) {
  if (ctx.closingViaConfirm) {
    ctx.closingViaConfirm = false
    return
  }
  ctx.emit('cancel')
}
