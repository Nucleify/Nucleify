import { postBlockWidgets } from './constants'
import type { WidgetDefinition } from '../registry'

export function getPostBlock(type: string): WidgetDefinition | undefined {
  return postBlockWidgets.find((w) => w.type === type)
}
