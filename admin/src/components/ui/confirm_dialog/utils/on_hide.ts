import type { Ctx } from './context'

export function onHide(ctx: Ctx) {
  if (ctx.closingViaConfirm) {
    ctx.closingViaConfirm = false
    return
  }
  ctx.emit('cancel')
}
