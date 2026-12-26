import type { Ctx } from './context'

export function expandAll(ctx: Ctx) {
  const next: Record<string, boolean> = {}
  for (const s of ctx.sections.value) next[s.id] = false
  ctx.collapsed.value = next
}
