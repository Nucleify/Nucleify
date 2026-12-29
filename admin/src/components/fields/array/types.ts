export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export type FieldArrayEmit = {
  (event: 'update:modelValue', value: Record<string, unknown>[]): void
}
