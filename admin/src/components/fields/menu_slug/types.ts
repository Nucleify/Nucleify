export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export type FieldMenuSlugEmit = {
  (event: 'update:modelValue', value: string): void
}
