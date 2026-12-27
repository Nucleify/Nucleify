import type { Ctx } from '../types'

export function onDocClick(ctx: Ctx, event: MouseEvent) {
  if (!ctx.rootEl.value?.contains(event.target as Node)) ctx.open.value = false
}
