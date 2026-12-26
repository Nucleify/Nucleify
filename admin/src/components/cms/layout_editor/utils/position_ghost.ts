import type { Ctx } from './context'

export function positionGhost(ctx: Ctx, clientX: number, clientY: number) {
  if (!ctx.dragGhostEl) return
  ctx.dragGhostEl.style.left = `${clientX - ctx.dragOffsetX}px`
  ctx.dragGhostEl.style.top = `${clientY - ctx.dragOffsetY}px`
}
