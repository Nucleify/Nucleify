import { CRM_LOST_REASONS } from 'nuc_crm'

export const CRM_LOST_REASON_OPTIONS = CRM_LOST_REASONS.map((r) => ({
  label: r.label,
  value: r.value,
}))
