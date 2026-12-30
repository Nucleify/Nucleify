import { fieldsFromPropsSchema } from '@admin'
import type { Ctx } from '../types'

export function propsFields(ctx: Ctx, type: string) {
  const widget = ctx.resolveWidget(type)
  if (!widget) return []
  if (widget.adminFields?.length) return widget.adminFields
  return fieldsFromPropsSchema(widget.propsSchema)
}
