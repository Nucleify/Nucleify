import type { Ctx } from './context'

export function collapseAll(ctx: Ctx) {
  const next: Record<string, boolean> = {}
  for (const s of ctx.sections.value) next[s.id] = true
  ctx.collapsed.value = next
}
