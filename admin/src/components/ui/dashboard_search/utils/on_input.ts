import { nuiValueFromEvent } from '@admin'
import type { Ctx } from '../types'

export function onInput(ctx: Ctx, event: Event) {
  ctx.query.value = nuiValueFromEvent(event) ?? ''
  ctx.schedule()
}
