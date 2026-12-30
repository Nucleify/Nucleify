import { CRM_OVERVIEW_PERIODS } from '@shared_modules'

export const CRM_PERIOD_OPTIONS = CRM_OVERVIEW_PERIODS.map((p) => ({
  label: p.label,
  value: p.value,
}))

export const CRM_DRAFT_LOCALE_OPTIONS = [
  { label: 'Match the lead', value: 'auto' },
  { label: 'Always English', value: 'en' },
  { label: 'Always Polish', value: 'pl' },
]
