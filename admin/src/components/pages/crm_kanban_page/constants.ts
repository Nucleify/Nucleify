import { CRM_LANES, CRM_SIZES } from '@shared_modules'

export const CRM_KANBAN_LANE_OPTIONS = [
  { label: 'All lanes', value: 'all' },
  ...CRM_LANES.map((lane) => ({ label: lane, value: lane })),
]

export const CRM_KANBAN_SIZE_OPTIONS = [
  { label: 'All sizes', value: 'all' },
  { label: 'Not sized', value: 'none' },
  ...CRM_SIZES.map((size) => ({ label: size, value: size })),
]
