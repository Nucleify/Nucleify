import type { Ctx } from '../types'

export function rowLink(ctx: Ctx, row: Record<string, unknown>): string {
  return ctx.props.linkForRow?.(row) ?? ''
}
