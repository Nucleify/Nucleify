import type { FieldConfig } from '@shared_modules'
import type { DocumentFormModel } from '@admin'

export interface DocumentFormProps {
  fields: FieldConfig[]
  modelValue: DocumentFormModel
  collection?: string
}

export type DocumentFormEmit = {
  (event: 'update:modelValue', value: DocumentFormModel): void
}
