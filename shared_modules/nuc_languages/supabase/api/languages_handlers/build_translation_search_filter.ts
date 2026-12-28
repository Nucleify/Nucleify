import { escapeIlike } from 'nuc_api'

export function buildTranslationSearchFilter(search: string): string | null {
  const term = search.trim().slice(0, 200)
  if (!term) return null
  const esc = escapeIlike(term)
  return `key.ilike.%${esc}%,value.ilike.%${esc}%`
}
