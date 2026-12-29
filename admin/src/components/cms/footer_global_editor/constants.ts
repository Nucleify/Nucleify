import { FOOTER_SEPARATOR_OPTIONS } from '@shared_modules'

export const FOOTER_SEPARATOR_SELECT_OPTIONS = FOOTER_SEPARATOR_OPTIONS.map(
  (row) => ({
    label: row.label,
    value: row.value,
  })
)
