import { isFooterSeparatorId } from './is_footer_separator_id'
import { readLinks } from './read_links'
import type { FooterTemplateData } from './types'

export function readTemplate(
  raw: unknown,
  fallback: FooterTemplateData
): FooterTemplateData {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return structuredClone(fallback)
  }
  const data = raw as Record<string, unknown>
  const brand = String(data.brand || '').trim() || fallback.brand
  const links = readLinks(data.links)
  const separator = isFooterSeparatorId(data.separator)
    ? data.separator
    : fallback.separator
  return {
    brand,
    links: links.length ? links : structuredClone(fallback.links),
    separator,
  }
}
