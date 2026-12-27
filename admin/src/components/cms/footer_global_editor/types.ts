export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export interface FooterGlobalEditorProps {
  modelValue: Record<string, unknown>
  locale?: string
}

export type FooterGlobalEditorEmit = {
  (event: 'update:modelValue', value: Record<string, unknown>): void
}
