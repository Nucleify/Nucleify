import type { Ctx } from './context'

export function rowLink(ctx: Ctx, row: Record<string, unknown>): string {
  return ctx.props.linkForRow?.(row) ?? ''
}
