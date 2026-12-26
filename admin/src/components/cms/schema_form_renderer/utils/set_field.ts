import type { Ctx } from './context'

export function setField(ctx: Ctx, name: string, value: unknown) {
  ctx.emit('update:modelValue', { ...ctx.props.modelValue, [name]: value })
}
