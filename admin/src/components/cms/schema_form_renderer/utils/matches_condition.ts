import type { FieldConfig } from '@shared_modules'
import type { Ctx } from './context'

export function matchesCondition(ctx: Ctx, field: FieldConfig): boolean {
  const condition = field.admin?.condition
  if (!condition?.field) return true
  const actual = ctx.props.modelValue[condition.field]
  if (condition.equals === undefined) {
    return Boolean(actual)
  }
  return actual === condition.equals
}
