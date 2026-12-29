import { registerWidget } from './register_widget'
import { componentsByType } from './state'
import type { SectionDefinition } from './types'

export function registerSection(def: SectionDefinition): void {
  const { component, ...widget } = def
  registerWidget(widget)
  componentsByType.set(widget.type, component)
}
