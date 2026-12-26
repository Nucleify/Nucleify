import type { Ctx } from './context'

export function onPickWidget(ctx: Ctx, type: string) {
  ctx.addSection(type)
  ctx.pickerOpen.value = false
}
