export const CRM_DOCUMENT_KIND_OPTIONS = [
  { label: 'All types', value: 'all' },
  { label: 'HTML templates', value: 'html' },
  { label: 'PDF files', value: 'pdf' },
]

export const CRM_DOCUMENT_LOCALE_OPTIONS = [
  { label: 'All languages', value: 'all' },
  { label: 'English', value: 'en' },
  { label: 'Polski', value: 'pl' },
]

export const CRM_DOCUMENTS_COLUMNS = [
  { key: 'title', label: 'Title' },
  { key: 'kind', label: 'Type', badge: true },
  { key: 'locale', label: 'Lang', muted: true },
  { key: 'placeholdersLabel', label: 'Placeholders', muted: true },
  { key: 'updated', label: 'Updated', muted: true },
]
