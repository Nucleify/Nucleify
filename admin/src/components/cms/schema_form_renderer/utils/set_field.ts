import type { Ctx } from '../types'

export function setField(ctx: Ctx, name: string, value: unknown) {
  ctx.emit('update:modelValue', { ...ctx.props.modelValue, [name]: value })
}
