export const DOC_SELECT =
  'id, collection_slug, locale, title, slug, status, published_at, data, draft_data, created_at, updated_at, template, translation_group, deleted_at'

export const ALLOWED_STATUSES = new Set([
  'draft',
  'published',
  'scheduled',
  'trash',
])
