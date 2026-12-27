export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export type FieldNumberEmit = {
  (event: 'update:modelValue', value: number | null): void
}
