import { localStorageSetItem } from '@shared_modules'
import type { Ctx } from '../types'

export function pick(ctx: Ctx, type: string) {
  const next = [type, ...ctx.recentTypes.value.filter((t: string) => t !== type)].slice(
    0,
    8
  )
  ctx.recentTypes.value = next
  localStorageSetItem('admin-widget-recent', JSON.stringify(next))
  ctx.emit('pick', type)
}
