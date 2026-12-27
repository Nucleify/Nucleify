import { byType } from './state'
import type { WidgetDefinition } from './types'

export function getWidget(type: string): WidgetDefinition | undefined {
  return byType.get(type)
}
