export const CRM_CONTACT_STATUS_FILTERS = [
  { label: 'All', value: 'all', icon: 'mdi:inbox-outline' },
  { label: 'New', value: 'new', icon: 'mdi:email-outline' },
  { label: 'Read', value: 'read', icon: 'mdi:email-open-outline' },
  { label: 'Archived', value: 'archived', icon: 'mdi:archive-outline' },
]

export const CRM_CONTACT_COLUMNS = [
  { key: 'email', label: 'Email' },
  { key: 'name', label: 'Name', muted: true },
  { key: 'type', label: 'Type', muted: true },
  { key: 'status', label: 'Status', badge: true },
  { key: 'lead', label: 'Lead', muted: true },
  { key: 'message', label: 'Message', muted: true },
  { key: 'created_at', label: 'When', muted: true },
]
