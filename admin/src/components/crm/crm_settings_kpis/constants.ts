import { CRM_KPI_METRIC_META } from '@shared_modules'

export const CRM_KPI_METRIC_OPTIONS = Object.entries(CRM_KPI_METRIC_META).map(
  ([value, meta]) => ({ label: meta.label, value })
)

export const CRM_KPI_OPERATOR_OPTIONS = [
  { label: 'At least', value: 'gte' },
  { label: 'At most', value: 'lte' },
]
