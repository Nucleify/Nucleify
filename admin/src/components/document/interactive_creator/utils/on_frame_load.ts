import type { Ctx } from '../types'

export function onFrameLoad(ctx: Ctx) {
  ctx.frameListening.value = true
  ctx.pushLiveUpdate()
}
