export const PAGES_LIST_COLUMNS = [
  { key: 'title', label: 'Title', link: true, sortable: true },
  { key: 'slug', label: 'Slug', muted: true, sortable: true },
  { key: 'locale', label: 'Locale', muted: true },
  { key: 'status', label: 'Status', badge: true },
  { key: 'updated_at', label: 'Updated', muted: true, sortable: true },
]

export const PAGES_STATUS_FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Draft', value: 'draft' },
  { label: 'Published', value: 'published' },
  { label: 'Scheduled', value: 'scheduled' },
  { label: 'Trash', value: 'trash' },
]
