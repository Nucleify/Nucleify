import { previewUpdateMessage } from '@shared_modules'
import type { Ctx } from './context'

export function pushLiveUpdate(ctx: Ctx) {
  const win = ctx.frameEl.value?.contentWindow
  const payload = ctx.props.livePayload
  if (!win || !payload || !ctx.frameListening.value) return
  // Prefer concrete origin; fall back to * when local ports drift.
  const target = ctx.resolvedOrigin.value || '*'
  win.postMessage(previewUpdateMessage(payload), target)
}
