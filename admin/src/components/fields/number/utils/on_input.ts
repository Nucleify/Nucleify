import { nuiValueFromEvent } from '@admin'
import type { Ctx } from './context'

export function onInput(ctx: Ctx, event: Event) {
  const raw = nuiValueFromEvent(event)
  if (raw === null || raw === '') {
    ctx.emit('update:modelValue', null)
    return
  }
  const n = Number(raw)
  ctx.emit('update:modelValue', Number.isFinite(n) ? n : null)
}
