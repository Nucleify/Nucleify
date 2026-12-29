export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export interface FieldTextareaProps {
  label: string
  description: string
  error: string
  rows: number
  placeholder: string
  modelValue?: string
  /** @deprecated use modelValue */
  value?: string
}

export type FieldTextareaEmit = {
  (event: 'update:modelValue', value: string): void
}
