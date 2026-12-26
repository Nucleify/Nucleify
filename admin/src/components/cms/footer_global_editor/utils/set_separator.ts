import { isFooterSeparatorId } from '@shared_modules'
import type { Ctx } from './context'

export function setSeparator(ctx: Ctx, value: string) {
  if (!isFooterSeparatorId(value)) return
  ctx.patchActive({ separator: value })
}
