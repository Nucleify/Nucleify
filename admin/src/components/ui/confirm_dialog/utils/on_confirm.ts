import type { Ctx } from '../types'

export function onConfirm(ctx: Ctx) {
  ctx.closingViaConfirm = true
  ctx.emit('confirm')
}
