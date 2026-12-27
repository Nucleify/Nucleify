export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export type FieldJsonEmit = {
  (event: 'update:modelValue', value: unknown): void
}
