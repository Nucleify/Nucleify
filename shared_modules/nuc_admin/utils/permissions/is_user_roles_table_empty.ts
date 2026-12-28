import type { SupabaseClient } from '@supabase/supabase-js'

import { BOOTSTRAP_TTL_MS } from './constants'
import { permissionsState } from './state'

export async function isUserRolesTableEmpty(
  supabase: SupabaseClient
): Promise<boolean> {
  if (
    permissionsState.bootstrapEmpty &&
    permissionsState.bootstrapEmpty.expiresAt > Date.now()
  ) {
    return permissionsState.bootstrapEmpty.empty
  }
  const { count, error } = await supabase
    .from('user_roles')
    .select('user_id', { count: 'exact', head: true })
  if (error) throw new Error(error.message)
  const empty = (count ?? 0) === 0
  permissionsState.bootstrapEmpty = {
    expiresAt: Date.now() + BOOTSTRAP_TTL_MS,
    empty,
  }
  return empty
}
