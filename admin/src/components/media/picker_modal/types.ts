export type Ctx = {
  // Component state shared with extracted functions.
  [key: string]: any
}

export type MediaRow = {
  id: string
  filename: string
  alt?: string
  mime?: string
  storage_path?: string
  public_url?: string
}

export interface MediaPickerModalProps {
  open: boolean
  modelValue?: string
}

export type MediaPickerModalEmit = {
  (event: 'close'): void
  (event: 'select', id: string): void
}
