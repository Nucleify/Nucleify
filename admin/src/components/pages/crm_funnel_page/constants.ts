import { CRM_LANES } from 'nuc_crm'

export const CRM_FUNNEL_LANE_OPTIONS = [
  { label: 'All lanes', value: 'all' },
  ...CRM_LANES.map((name) => ({ label: name, value: name })),
]
