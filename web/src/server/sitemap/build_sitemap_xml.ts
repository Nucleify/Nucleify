import { escapeXml } from './escape_xml'
import { formatLastmod } from './format_lastmod'
import type { SitemapEntry } from './types'

/** Serializes entries into XML format. */
export function buildSitemapXml(
  entries: SitemapEntry[],
  origin: string
): string {
  const cleanOrigin = origin.replace(/\/+$/, '')
  const items = entries.map((entry) => {
    const rawPath = entry.path.startsWith('/') ? entry.path : `/${entry.path}`
    const loc = escapeXml(`${cleanOrigin}${rawPath}`)
    const lastmod = formatLastmod(entry.updated_at)
    const changefreq = entry.changefreq
      ? `<changefreq>${entry.changefreq}</changefreq>`
      : ''
    const priority =
      typeof entry.priority === 'number'
        ? `<priority>${entry.priority.toFixed(1)}</priority>`
        : ''
    return `  <url><loc>${loc}</loc>${lastmod}${changefreq}${priority}</url>`
  })

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${items.join('\n')}
</urlset>`
}
