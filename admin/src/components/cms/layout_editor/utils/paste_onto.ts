import type { Ctx } from './context'

export function pasteOnto(ctx: Ctx, index: number) {
  if (!ctx.clipboard.value) return
  ctx.setProps(index, structuredClone(ctx.clipboard.value))
}
