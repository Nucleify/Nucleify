import type { FieldConfig } from '@shared_modules'

export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export interface SchemaFormRendererProps {
  fields: FieldConfig[]
  modelValue: Record<string, unknown>
  position?: 'main' | 'sidebar' | 'all'
}

export type SchemaFormRendererEmit = {
  (event: 'update:modelValue', value: Record<string, unknown>): void
}
