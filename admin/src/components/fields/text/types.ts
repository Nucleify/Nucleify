export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export interface FieldTextProps {
  label: string
  description: string
  error: string
  type: string
  placeholder: string
  autocomplete?: string
  autoComplete?: string
  modelValue?: string
  /** @deprecated use modelValue */
  value?: string
  disabled: boolean
  size: 'small' | 'large' | ''
  /** Match admin control height token inside nui shadow input. */
  dense: boolean
}

export type FieldTextEmit = {
  (event: 'update:modelValue', value: string): void
}
