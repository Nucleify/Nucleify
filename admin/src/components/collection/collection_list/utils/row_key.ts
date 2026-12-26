import type { Ctx } from './context'

export function rowKey(ctx: Ctx, row: Record<string, unknown>): string {
  const key = ctx.props.rowIdKey || 'id'
  return String(row[key] ?? JSON.stringify(row))
}
