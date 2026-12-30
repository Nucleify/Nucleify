import { CRM_LOST_REASONS, CRM_SIZES, CRM_STAGES } from '@shared_modules'

export const CRM_DRAWER_STAGE_OPTIONS = CRM_STAGES.map((s) => ({
  label: s.label,
  value: s.id,
}))

export const CRM_DRAWER_LOST_OPTIONS = CRM_LOST_REASONS.map((r) => ({
  label: r.label,
  value: r.value,
}))

export const CRM_DRAWER_SIZE_OPTIONS = [
  { label: 'Not sized', value: '' },
  ...CRM_SIZES.map((size) => ({ label: size, value: size })),
]

export const CRM_NOTE_KIND_OPTIONS = [
  { label: 'Internal note', value: 'note' },
  { label: 'Logged contact', value: 'contact' },
]

export const CRM_NOTE_METHOD_OPTIONS = [
  { label: 'Call', value: 'call' },
  { label: 'Email', value: 'email' },
  { label: 'Meeting', value: 'meeting' },
]
