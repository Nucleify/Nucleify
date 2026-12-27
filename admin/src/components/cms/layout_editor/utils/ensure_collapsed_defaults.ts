import type { Section } from '../types'
import type { Ctx } from '../types'

export function ensureCollapsedDefaults(ctx: Ctx, list: Section[]) {
  let changed = false
  const next = { ...ctx.collapsed.value }
  for (const section of list) {
    if (next[section.id] === undefined) {
      next[section.id] = true
      changed = true
    }
  }
  if (changed) ctx.collapsed.value = next
}
