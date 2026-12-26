import type { Ctx } from './context'

/** Default collapsed — avoid expanded→collapsed jump on first paint / refresh. */
export function isCollapsed(ctx: Ctx, id: string) {
  return ctx.collapsed.value[id] !== false
}
