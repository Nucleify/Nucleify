export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export type Section = {
  id: string
  type: string
  order: number
  props: Record<string, unknown>
}

export type DisplayItem =
  | { kind: 'section'; key: string; section: Section; sourceIndex: number }
  | { kind: 'placeholder'; key: string }

export interface LayoutEditorProps {
  label?: string
  description?: string
  error?: string
  modelValue?: Section[]
  allowedTypes?: string[]
}

export type LayoutEditorEmit = {
  (event: 'update:modelValue', value: Section[]): void
}
