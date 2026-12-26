import type { FieldConfig } from '@shared_modules'
import type { Ctx } from './context'

export function fieldKey(ctx: Ctx, field: FieldConfig): string {
  if ('name' in field && field.name) return field.name
  const label = 'label' in field ? (field as any).label : undefined
  return `${field.type}-${label ?? 'anon'}`
}
