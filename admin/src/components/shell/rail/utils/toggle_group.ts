import type { Ctx } from './context'

export function toggleGroup(ctx: Ctx, label: string) {
  ctx.groupCollapsed.value = {
    ...ctx.groupCollapsed.value,
    [label]: !ctx.groupCollapsed.value[label],
  }
  if (import.meta.client) {
    localStorage.setItem(
      'admin-rail-groups',
      JSON.stringify(ctx.groupCollapsed.value)
    )
  }
}
