import type { FieldConfig } from '@shared_modules'
import type { Ctx } from './context'

export function checkboxValue(ctx: Ctx, field: FieldConfig): boolean {
  if (!('name' in field) || !field.name) return false
  const v = ctx.props.modelValue[field.name]
  if (v !== undefined) return Boolean(v)
  if ('defaultValue' in field && field.defaultValue !== undefined) {
    return Boolean(field.defaultValue)
  }
  return false
}
