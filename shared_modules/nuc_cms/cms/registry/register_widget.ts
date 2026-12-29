import { byType, widgets } from './state'
import type { WidgetDefinition } from './types'

export function registerWidget(widget: WidgetDefinition): void {
  const existing = byType.get(widget.type)
  if (existing) {
    const idx = widgets.indexOf(existing)
    if (idx >= 0) widgets[idx] = widget
  } else {
    widgets.push(widget)
  }
  byType.set(widget.type, widget)
}
