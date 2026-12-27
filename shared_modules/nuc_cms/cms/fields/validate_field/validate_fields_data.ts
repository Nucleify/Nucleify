import type { FieldValidateResult } from './types'
import { validateFieldValue } from './validate_field_value'
import type { FieldConfig } from '../types'

export function validateFieldsData(
  fields: FieldConfig[],
  data: Record<string, unknown>
): FieldValidateResult {
  for (const field of fields) {
    if (field.type === 'tabs') {
      for (const tab of field.tabs) {
        const nested = validateFieldsData(tab.fields, data)
        if (!nested.ok) return nested
      }
      continue
    }
    if (field.type === 'row') {
      const nested = validateFieldsData(field.fields, data)
      if (!nested.ok) return nested
      continue
    }
    if (!('name' in field) || !field.name) continue
    const result = validateFieldValue(field, data[field.name])
    if (!result.ok) return result
  }
  return { ok: true }
}
