import type { Ctx } from './context'

export function onDocClick(ctx: Ctx, event: MouseEvent) {
  if (!ctx.rootEl.value?.contains(event.target as Node)) ctx.open.value = false
}
