import { getWidget, getPostBlock } from '@shared_modules'
import type { Ctx } from './context'

export function resolveWidget(ctx: Ctx, type: string) {
  return getWidget(type) || getPostBlock(type)
}
