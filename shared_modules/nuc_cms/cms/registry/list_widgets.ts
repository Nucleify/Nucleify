import { widgets } from './state'
import type { WidgetDefinition } from './types'

export function listWidgets(): WidgetDefinition[] {
  return [...widgets]
}
