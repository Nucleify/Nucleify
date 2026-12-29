import type { Component } from 'vue'

import type { FieldConfig } from '../fields/types'

export type WidgetPropSchema = Record<
  string,
  {
    type: 'string' | 'number' | 'boolean' | 'array' | 'object'
    required?: boolean
  }
>

export type WidgetDefinition = {
  type: string
  label: string
  webComponentKey: string
  propsSchema: WidgetPropSchema
  /** Typed admin form (tabs / arrays / groups). Preferred over propsSchema mapping. */
  adminFields?: FieldConfig[]
  /** Fresh props when adding a section in the layout editor. */
  defaultProps?: () => Record<string, unknown>
}

export type SectionDefinition = WidgetDefinition & {
  component: Component
}
