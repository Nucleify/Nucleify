import { nuiValueFromEvent } from '@admin'
import type { Ctx } from './context'

export function onInput(ctx: Ctx, event: Event) {
  const next = nuiValueFromEvent(event)
  if (next !== null) ctx.emit('update:modelValue', next)
}
