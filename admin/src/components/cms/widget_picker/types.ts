export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export interface WidgetPickerProps {
  allowedTypes?: string[]
}

export type WidgetPickerEmit = {
  (event: 'pick', type: string): void
}
