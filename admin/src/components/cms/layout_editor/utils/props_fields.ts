import { fieldsFromPropsSchema } from '../../../../utils/widget_props_fields'
import type { Ctx } from './context'

export function propsFields(ctx: Ctx, type: string) {
  const widget = ctx.resolveWidget(type)
  if (!widget) return []
  if (widget.adminFields?.length) return widget.adminFields
  return fieldsFromPropsSchema(widget.propsSchema)
}
