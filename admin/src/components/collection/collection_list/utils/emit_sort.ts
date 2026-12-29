import type { Ctx } from '../types'

export function emitSort(ctx: Ctx, key: string) {
  if (ctx.sortKey.value === key) {
    ctx.sortDir.value = ctx.sortDir.value === 'asc' ? 'desc' : 'asc'
  } else {
    ctx.sortKey.value = key
    ctx.sortDir.value = 'asc'
  }
}
