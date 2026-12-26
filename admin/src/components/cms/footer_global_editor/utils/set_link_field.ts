import type { FooterLink } from '@shared_modules'
import type { Ctx } from './context'

export function setLinkField(
  ctx: Ctx,
  index: number,
  key: 'label' | 'href',
  value: string
) {
  const links = ctx.activeLinks.value.map((row: FooterLink) => ({ ...row }))
  const row = links[index]
  if (!row) return
  row[key] = value
  ctx.patchActive({ links })
}
