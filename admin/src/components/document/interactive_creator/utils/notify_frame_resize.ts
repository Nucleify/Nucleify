import type { Ctx } from './context'

/** Notify the iframe of a soft resize without remounting (keeps motion state). */
export function notifyFrameResize(ctx: Ctx) {
  const win = ctx.frameEl.value?.contentWindow
  if (!win || !ctx.frameListening.value) return
  if (ctx.resizeTimer) clearTimeout(ctx.resizeTimer)
  // Match `.admin-creator-frame` max-width transition so the iframe
  // settles on the final width, not a mid-tween size.
  ctx.resizeTimer = setTimeout(() => {
    ctx.resizeTimer = null
    try {
      win.dispatchEvent(new Event('resize'))
      // matchMedia('change') fires from the iframe viewport width change;
      // an extra resize helps scroll/snap gates re-sync without replaying reveals.
    } catch {
      // cross-origin preview — CSS media queries still apply inside the frame
    }
  }, 240)
}
