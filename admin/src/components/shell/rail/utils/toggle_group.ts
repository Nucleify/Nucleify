import { localStorageSetItem } from '@shared_modules'
import type { Ctx } from '../types'

export function toggleGroup(ctx: Ctx, label: string) {
  ctx.groupCollapsed.value = {
    ...ctx.groupCollapsed.value,
    [label]: !ctx.groupCollapsed.value[label],
  }
  localStorageSetItem(
    'admin-rail-groups',
    JSON.stringify(ctx.groupCollapsed.value)
  )
}
