export type AdminSearchKind =
  | 'navigate'
  | 'document'
  | 'media'
  | 'term'

export type AdminSearchHit = {
  id: string
  kind: AdminSearchKind
  title: string
  badge: string
  icon: string
  to: string
  /** Raw API fields kept for collection-scoped filters */
  collection_slug?: string
  taxonomy?: string
  slug?: string
  filename?: string
  locale?: string
  status?: string
}

export type AdminSearchApiRow = {
  id?: string
  kind?: string
  title?: string
  name?: string
  slug?: string
  filename?: string
  alt?: string
  collection_slug?: string
  taxonomy?: string
  locale?: string
  status?: string
}

export type NavDest = {
  label: string
  path: string
  group: string
  keywords?: string[]
}
