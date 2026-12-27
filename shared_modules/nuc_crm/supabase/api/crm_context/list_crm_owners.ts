import type { SupabaseClient } from '@supabase/supabase-js'

import { displayName } from './display_name'

import { CRM_UNASSIGNED_OWNER } from '../../../constants/crm'

/** Team members who hold any admin role, as owner labels. */
export async function listCrmOwners(supabase: SupabaseClient) {
  const { data: roleRows } = await supabase.from('user_roles').select('user_id')
  const ids = [...new Set((roleRows ?? []).map((row) => String(row.user_id)))]
  if (!ids.length) return [CRM_UNASSIGNED_OWNER]
  const { data: profiles } = await supabase
    .from('user_profiles')
    .select('id,name,email')
    .in('id', ids)
  const names = (profiles ?? [])
    .map((row) => displayName(row as Record<string, unknown>))
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b))
  return [CRM_UNASSIGNED_OWNER, ...new Set(names)]
}
