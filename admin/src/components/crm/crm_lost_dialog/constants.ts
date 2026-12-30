import { CRM_LOST_REASONS } from '@shared_modules'

export const CRM_LOST_REASON_OPTIONS = CRM_LOST_REASONS.map((r) => ({
  label: r.label,
  value: r.value,
}))
