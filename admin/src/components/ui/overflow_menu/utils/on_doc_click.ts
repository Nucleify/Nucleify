import type { Ctx } from './context'

export function onDocClick(ctx: Ctx, event: MouseEvent) {
  if (!ctx.open.value || !ctx.root.value) return
  if (!ctx.root.value.contains(event.target as Node)) ctx.open.value = false
}
