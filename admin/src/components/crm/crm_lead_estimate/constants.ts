import { CRM_FRAMEWORKS, CRM_QUOTE_RANGES, CRM_SIZES } from '@shared_modules'

export const CRM_ESTIMATE_FRAMEWORK_OPTIONS = [
  { label: '—', value: '' },
  ...CRM_FRAMEWORKS.map((name) => ({ label: name, value: name })),
]

export const CRM_ESTIMATE_SIZE_OPTIONS = CRM_SIZES.map((size) => ({
  label: `${size} · ${CRM_QUOTE_RANGES[size].price}`,
  value: size,
}))
