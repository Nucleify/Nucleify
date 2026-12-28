import { normalizeUuid } from './normalize_uuid'

import type { ApiContext } from '../../../types/context'

export async function fetchUserProfiles(
  supabase: ApiContext['supabase'],
  ids: string[],
  columns = 'id,name,email'
): Promise<Map<string, Record<string, unknown>>> {
  const uniq = [...new Set(ids.map(normalizeUuid).filter(Boolean))]
  if (uniq.length === 0) return new Map()
  const { data, error } = await supabase
    .from('user_profiles')
    .select(columns)
    .in('id', uniq)
  if (error || !data) return new Map()
  const map = new Map<string, Record<string, unknown>>()
  for (const row of data) {
    const r = row as unknown as Record<string, unknown>
    const id = normalizeUuid(r.id)
    if (id) map.set(id, r)
  }
  return map
}
