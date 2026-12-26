import type { Ctx } from './context'

export function emitSort(ctx: Ctx, key: string) {
  if (ctx.sortKey.value === key) {
    ctx.sortDir.value = ctx.sortDir.value === 'asc' ? 'desc' : 'asc'
  } else {
    ctx.sortKey.value = key
    ctx.sortDir.value = 'asc'
  }
}
