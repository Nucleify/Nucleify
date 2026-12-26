import { nuiValueFromEvent } from '@admin'
import type { Ctx } from './context'

export function onInput(ctx: Ctx, event: Event) {
  const next = nuiValueFromEvent(event) ?? ''
  ctx.text.value = next
  if (!next.trim()) {
    ctx.localError.value = ''
    ctx.emit('update:modelValue', null)
    return
  }
  try {
    ctx.emit('update:modelValue', JSON.parse(next))
    ctx.localError.value = ''
  } catch {
    ctx.localError.value = 'Invalid JSON'
  }
}
