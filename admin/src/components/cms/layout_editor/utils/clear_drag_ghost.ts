import type { Ctx } from './context'

export function clearDragGhost(ctx: Ctx) {
  ctx.dragGhostEl?.remove()
  ctx.dragGhostEl = null
}
