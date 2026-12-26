import type { Ctx } from './context'

export function listRoot(ctx: Ctx): HTMLElement | null {
  const el = ctx.listEl.value
  if (!el) return null
  if (el instanceof HTMLElement) return el
  return el.$el ?? null
}
