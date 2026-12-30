import { CRM_FRAMEWORKS, CRM_LANES, CRM_SIZES, CRM_STAGES } from '@shared_modules'

export const CRM_LANE_OPTIONS = CRM_LANES.map((lane) => ({
  label: lane.charAt(0).toUpperCase() + lane.slice(1),
  value: lane,
}))

export const CRM_OPEN_STAGE_OPTIONS = CRM_STAGES.filter(
  (stage) => stage.id !== 'lost'
).map((stage) => ({ label: stage.label, value: stage.id }))

export const CRM_SIZE_OPTIONS = [
  { label: 'Not sized', value: '' },
  ...CRM_SIZES.map((size) => ({ label: size, value: size })),
]

export const CRM_FRAMEWORK_OPTIONS = [
  { label: '—', value: '' },
  ...CRM_FRAMEWORKS.map((name) => ({ label: name, value: name })),
]
