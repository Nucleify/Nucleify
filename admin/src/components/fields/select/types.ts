export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export type FieldSelectOption = { label: string; value: string }

export type FieldSelectEmit = {
  (event: 'update:modelValue', value: string): void
}
