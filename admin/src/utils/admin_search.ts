import { adminNavIconSvg } from './admin_nav_icons'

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

type NavDest = {
  label: string
  path: string
  group: string
  keywords?: string[]
}

const NAV_DESTINATIONS: NavDest[] = [
  { label: 'Dashboard', path: '', group: 'Navigate' },
  {
    label: 'Pages',
    path: '/collections/pages',
    group: 'Collections',
    keywords: ['page', 'pages'],
  },
  {
    label: 'Media',
    path: '/collections/media',
    group: 'Collections',
    keywords: ['image', 'images', 'file', 'files', 'library'],
  },
  { label: 'Menus', path: '/collections/menus', group: 'Collections' },
  {
    label: 'Redirects',
    path: '/collections/redirects',
    group: 'Collections',
  },
  { label: 'Activity', path: '/activity', group: 'Collections' },
  { label: 'Users', path: '/collections/users', group: 'Collections' },
  { label: 'Roles', path: '/roles', group: 'Collections' },
  {
    label: 'CRM overview',
    path: '/crm',
    group: 'CRM',
    keywords: ['crm', 'leads', 'pipeline', 'sales'],
  },
  {
    label: 'Kanban',
    path: '/crm/kanban',
    group: 'CRM',
    keywords: ['leads', 'board', 'deals', 'pipeline'],
  },
  {
    label: 'Funnel report',
    path: '/crm/funnel',
    group: 'CRM',
    keywords: ['utm', 'sources', 'attribution'],
  },
  {
    label: 'Documents',
    path: '/crm/documents',
    group: 'CRM',
    keywords: ['templates', 'estimate', 'pdf'],
  },
  {
    label: 'CRM settings',
    path: '/crm/settings',
    group: 'CRM',
    keywords: ['sla', 'kpi', 'knowledge', 'reply'],
  },
  {
    label: 'Contact',
    path: '/crm/contact',
    group: 'CRM',
    keywords: ['inbox', 'messages', 'form'],
  },
  {
    label: 'Posts',
    path: '/collections/posts',
    group: 'Blog',
    keywords: ['post', 'posts', 'blog'],
  },
  {
    label: 'Comments',
    path: '/collections/comments',
    group: 'Blog',
  },
  {
    label: 'Categories',
    path: '/collections/posts',
    group: 'Blog',
    keywords: ['category', 'categories', 'taxonomy', 'term', 'terms'],
  },
  { label: 'Header', path: '/globals/header', group: 'Globals' },
  { label: 'Footer', path: '/globals/footer', group: 'Globals' },
  {
    label: 'Account',
    path: '/settings',
    group: 'Globals',
    keywords: ['settings', 'profile'],
  },
]

const COLLECTION_BADGE: Record<string, string> = {
  pages: 'Page',
  posts: 'Post',
  media: 'Media',
}

const COLLECTION_ICON: Record<string, string> = {
  pages: 'Pages',
  posts: 'Posts',
  media: 'Media',
}

function taxonomyBadge(taxonomy: string): string {
  if (taxonomy === 'category') return 'Category'
  if (taxonomy === 'tag') return 'Tag'
  if (!taxonomy) return 'Term'
  return taxonomy.charAt(0).toUpperCase() + taxonomy.slice(1)
}

function taxonomyIcon(taxonomy: string): string {
  if (taxonomy === 'tag') return 'Tag'
  return 'Category'
}

export function matchNavDestinations(
  lang: string,
  query: string
): AdminSearchHit[] {
  const needle = query.trim().toLowerCase()
  if (!needle) return []
  return NAV_DESTINATIONS.filter((dest) => {
    const hay = [
      dest.label,
      dest.group,
      ...(dest.keywords ?? []),
    ]
      .join(' ')
      .toLowerCase()
    return hay.includes(needle) || dest.label.toLowerCase().startsWith(needle)
  }).map((dest) => ({
    id: `nav:${dest.path || 'dashboard'}`,
    kind: 'navigate' as const,
    title: dest.label,
    badge: dest.group,
    icon: adminNavIconSvg(dest.label),
    to: `/${lang}${dest.path}`,
  }))
}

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

export function visibleApiMatch(row: AdminSearchApiRow, q: string): boolean {
  const needle = q.toLowerCase()
  const title = String(row.title ?? row.name ?? '').toLowerCase()
  const slug = String(row.slug ?? '').toLowerCase()
  const filename = String(row.filename ?? '').toLowerCase()
  const alt = String(row.alt ?? '').toLowerCase()
  return (
    title.includes(needle) ||
    slug.includes(needle) ||
    filename.includes(needle) ||
    alt.includes(needle)
  )
}

/** Merge nav shortcuts first, then API hits (dedupe by to+title for nav). */
export function mergeSearchHits(
  nav: AdminSearchHit[],
  api: AdminSearchHit[],
  limit = 24
): AdminSearchHit[] {
  const seen = new Set<string>()
  const out: AdminSearchHit[] = []
  for (const hit of [...nav, ...api]) {
    const key =
      hit.kind === 'navigate'
        ? `nav:${hit.to}`
        : `${hit.kind}:${hit.id}`
    if (seen.has(key)) continue
    seen.add(key)
    out.push(hit)
    if (out.length >= limit) break
  }
  return out
}
