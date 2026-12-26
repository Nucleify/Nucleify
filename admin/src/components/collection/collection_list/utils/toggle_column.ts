import type { Ctx } from './context'

export function toggleColumn(ctx: Ctx, key: string, checked?: boolean) {
  const next =
    typeof checked === 'boolean' ? checked : !ctx.visibleKeys.value.includes(key)
  if (!next) {
    if (ctx.visibleKeys.value.length <= 1) return
    ctx.visibleKeys.value = ctx.visibleKeys.value.filter((k: string) => k !== key)
    return
  }
  if (!ctx.visibleKeys.value.includes(key)) {
    ctx.visibleKeys.value = [...ctx.visibleKeys.value, key]
  }
}
