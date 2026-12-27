export const REDIRECT_STATUS_OPTIONS = [
  { label: '301', value: '301' },
  { label: '302', value: '302' },
  { label: '307', value: '307' },
  { label: '308', value: '308' },
]

export const REDIRECT_COLUMNS = [
  { key: 'from_path', label: 'From' },
  { key: 'to_path', label: 'To' },
  { key: 'status_code', label: 'Code', muted: true },
  { key: 'enabled_label', label: 'Enabled', badge: true },
]
