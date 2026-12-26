import type { Ctx } from './context'

export function onFrameLoad(ctx: Ctx) {
  ctx.frameListening.value = true
  ctx.pushLiveUpdate()
}
