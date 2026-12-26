import { defaultPropsForType, getPostBlock } from '@shared_modules'
import type { Ctx } from './context'

export function addSection(ctx: Ctx, type: string) {
  const id = `sec_${Date.now().toString(36)}`
  ctx.collapsed.value = { ...ctx.collapsed.value, [id]: false }
  ctx.emitOrdered([
    ...ctx.sections.value,
    {
      id,
      type,
      order: ctx.sections.value.length,
      props:
        defaultPropsForType(type) ||
        getPostBlock(type)?.defaultProps?.() ||
        {},
    },
  ])
}
