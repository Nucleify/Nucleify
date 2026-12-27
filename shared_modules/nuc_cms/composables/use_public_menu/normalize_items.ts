import type { PublicMenuItem } from './types'

export function normalizeItems(raw: unknown): PublicMenuItem[] {
  if (!Array.isArray(raw)) return []
  const out: PublicMenuItem[] = []
  for (const row of raw) {
    if (!row || typeof row !== 'object' || Array.isArray(row)) continue
    const item = row as Record<string, unknown>
    const label = String(item.label || '').trim()
    const href = String(item.href || item.url || '').trim()
    if (!label || !href) continue
    const children = normalizeItems(item.children)
    out.push(children.length ? { label, href, children } : { label, href })
  }
  return out
}
