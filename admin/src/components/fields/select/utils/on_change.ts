import { nuiValueFromEvent } from '@admin'
import type { Ctx } from '../types'

export function onChange(ctx: Ctx, event: Event) {
  const next = nuiValueFromEvent(event)
  if (next !== null) ctx.emit('update:modelValue', next)
}
