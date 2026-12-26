import type { Section } from '../index.vue'
import type { Ctx } from './context'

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
