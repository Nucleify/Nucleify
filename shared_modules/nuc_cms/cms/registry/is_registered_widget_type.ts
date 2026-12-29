import { byType } from './state'

export function isRegisteredWidgetType(type: string): boolean {
  return byType.has(type)
}
