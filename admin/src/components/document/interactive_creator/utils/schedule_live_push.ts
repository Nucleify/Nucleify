import type { Ctx } from './context'

export function scheduleLivePush(ctx: Ctx) {
  if (ctx.pushTimer) clearTimeout(ctx.pushTimer)
  ctx.pushTimer = setTimeout(() => {
    ctx.pushTimer = null
    // Keep focus in the admin field — iframe updates must not steal it.
    const active = document.activeElement as HTMLElement | null
    ctx.pushLiveUpdate()
    if (
      active &&
      typeof active.focus === 'function' &&
      document.contains(active) &&
      document.activeElement !== active
    ) {
      active.focus({ preventScroll: true })
    }
  }, 220)
}
