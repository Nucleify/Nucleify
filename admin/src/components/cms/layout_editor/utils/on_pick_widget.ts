import type { Ctx } from '../types'

export function onPickWidget(ctx: Ctx, type: string) {
  ctx.addSection(type)
  ctx.pickerOpen.value = false
}
