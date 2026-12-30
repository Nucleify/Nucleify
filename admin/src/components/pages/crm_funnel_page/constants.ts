import { CRM_LANES } from '@shared_modules'

export const CRM_FUNNEL_LANE_OPTIONS = [
  { label: 'All lanes', value: 'all' },
  ...CRM_LANES.map((name) => ({ label: name, value: name })),
]
