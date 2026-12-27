import type { FooterLink } from './types'

export function readLinks(raw: unknown): FooterLink[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((row) => {
      if (!row || typeof row !== 'object') return null
      const item = row as Record<string, unknown>
      const label = String(item.label || '').trim()
      const href = String(item.href || '').trim()
      if (!label || !href) return null
      return { label, href }
    })
    .filter((row): row is FooterLink => Boolean(row))
}
