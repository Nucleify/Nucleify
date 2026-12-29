import { adminNavIconSvg } from '../admin_nav_icons'
import { COLLECTION_BADGE, COLLECTION_ICON } from './constants'
import { taxonomyBadge } from './taxonomy_badge'
import { taxonomyIcon } from './taxonomy_icon'
import type { AdminSearchApiRow, AdminSearchHit } from './types'

export function mapApiSearchRow(
  lang: string,
  row: AdminSearchApiRow
): AdminSearchHit | null {
  const kind = String(row.kind || 'document')
  const id = String(row.id || '')
  if (!id) return null

  if (kind === 'term') {
    const taxonomy = String(row.taxonomy || 'category')
    const title = String(row.title || row.name || row.slug || 'Untitled')
    return {
      id,
      kind: 'term',
      title,
      badge: taxonomyBadge(taxonomy),
      icon: adminNavIconSvg(taxonomyIcon(taxonomy)),
      to: `/${lang}/collections/posts`,
      taxonomy,
      slug: row.slug ? String(row.slug) : undefined,
      locale: row.locale ? String(row.locale) : undefined,
    }
  }

  if (kind === 'media') {
    const title = String(
      row.title || row.filename || row.alt || row.slug || 'Untitled'
    )
    return {
      id,
      kind: 'media',
      title,
      badge: 'Media',
      icon: adminNavIconSvg('Media'),
      to: `/${lang}/collections/media`,
      filename: row.filename ? String(row.filename) : undefined,
      collection_slug: 'media',
    }
  }

  const collection = String(row.collection_slug || '')
  const title = String(row.title || row.slug || 'Untitled')
  return {
    id,
    kind: 'document',
    title,
    badge: COLLECTION_BADGE[collection] || collection || 'Document',
    icon: adminNavIconSvg(COLLECTION_ICON[collection] || 'Pages'),
    to: collection
      ? `/${lang}/collections/${collection}/${id}`
      : `/${lang}`,
    collection_slug: collection || undefined,
    slug: row.slug ? String(row.slug) : undefined,
    locale: row.locale ? String(row.locale) : undefined,
    status: row.status ? String(row.status) : undefined,
  }
}
