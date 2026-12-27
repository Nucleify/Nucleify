import type { AdminSearchApiRow } from './types'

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
