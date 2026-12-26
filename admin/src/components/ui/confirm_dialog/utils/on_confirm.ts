import type { Ctx } from './context'

export function onConfirm(ctx: Ctx) {
  ctx.closingViaConfirm = true
  ctx.emit('confirm')
}
