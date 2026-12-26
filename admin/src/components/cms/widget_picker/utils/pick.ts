import type { Ctx } from './context'

export function pick(ctx: Ctx, type: string) {
  const next = [type, ...ctx.recentTypes.value.filter((t: string) => t !== type)].slice(
    0,
    8
  )
  ctx.recentTypes.value = next
  if (import.meta.client) {
    localStorage.setItem('admin-widget-recent', JSON.stringify(next))
  }
  ctx.emit('pick', type)
}
