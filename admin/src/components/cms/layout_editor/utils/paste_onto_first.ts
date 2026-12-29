import type { Ctx } from '../types'

export function pasteOntoFirst(ctx: Ctx) {
  if (!ctx.sections.value.length) return
  ctx.pasteOnto(0)
}
