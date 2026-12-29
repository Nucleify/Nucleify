export const ACTIVITY_FILTERS = [
  { label: 'all', value: 'all', icon: 'mdi:history' },
  { label: 'publish', value: 'publish', icon: 'mdi:publish' },
  { label: 'save', value: 'save', icon: 'mdi:content-save-outline' },
  { label: 'trash', value: 'trash', icon: 'mdi:trash-can-outline' },
]

export const ACTIVITY_COLUMNS = [
  { key: 'action', label: 'Action' },
  { key: 'entity_type', label: 'Entity', muted: true },
  { key: 'entity_id', label: 'ID', muted: true },
  { key: 'created_at', label: 'When', muted: true },
]
