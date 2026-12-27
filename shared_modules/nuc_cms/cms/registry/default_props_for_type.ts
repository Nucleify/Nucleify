import { byType } from './state'

export function defaultPropsForType(type: string): Record<string, unknown> {
  const widget = byType.get(type)
  if (widget?.defaultProps) return widget.defaultProps()
  return {}
}
