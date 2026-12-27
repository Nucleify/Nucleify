export const COMMENT_STATUS_FILTERS = [
  { label: 'Pending', value: 'pending', icon: 'mdi:clock-outline' },
  { label: 'Approved', value: 'approved', icon: 'mdi:check-circle-outline' },
  { label: 'Spam', value: 'spam', icon: 'mdi:alert-octagon-outline' },
  { label: 'All', value: 'all', icon: 'mdi:forum-outline' },
]

export const COMMENT_COLUMNS = [
  { key: 'author_name', label: 'Author' },
  { key: 'author_email', label: 'Email', muted: true },
  { key: 'body', label: 'Body', muted: true },
  { key: 'status', label: 'Status', badge: true },
  { key: 'created_at', label: 'When', muted: true },
]
