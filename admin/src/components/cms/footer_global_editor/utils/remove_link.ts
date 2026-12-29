import type { Ctx } from '../types'

export function removeLink(ctx: Ctx, index: number) {
  const links = [...ctx.activeLinks.value]
  links.splice(index, 1)
  ctx.patchActive({ links })
}
