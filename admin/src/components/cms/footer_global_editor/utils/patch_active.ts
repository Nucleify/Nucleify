import type { FooterLink, FooterSeparatorId } from '@shared_modules'
import type { Ctx } from './context'

export function patchActive(ctx: Ctx, next: {
  brand?: string
  links?: FooterLink[]
  separator?: FooterSeparatorId
}) {
  const current = ctx.templates.value[ctx.activeId.value]
  ctx.emitNormalized({
    templates: {
      ...ctx.templates.value,
      [ctx.activeId.value]: {
        brand: next.brand ?? current.brand,
        links: next.links ?? current.links,
        separator: next.separator ?? current.separator,
      },
    },
  })
}
