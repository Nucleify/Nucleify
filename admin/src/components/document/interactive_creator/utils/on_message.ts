import { isPreviewReadyMessage } from '@shared_modules'
import type { Ctx } from './context'

export function onMessage(ctx: Ctx, event: MessageEvent) {
  if (ctx.resolvedOrigin.value !== '*' && event.origin !== ctx.resolvedOrigin.value) {
    return
  }
  if (!isPreviewReadyMessage(event.data)) return
  ctx.frameListening.value = true
  ctx.framePainted.value = true
  ctx.pushLiveUpdate()
}
