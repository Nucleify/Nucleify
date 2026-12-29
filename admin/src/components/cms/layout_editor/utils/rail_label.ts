import type { Section } from '../types'
import type { Ctx } from '../types'

export function railLabel(ctx: Ctx, section: Section): string {
  const rail = section.props?.railLabel
  if (typeof rail === 'string' && rail.trim()) return rail
  return ctx.labelFor(section.type)
}
