import type { SupabaseClient } from '@supabase/supabase-js'

import { displayName } from './display_name'

export async function resolveAuthorName(
  supabase: SupabaseClient,
  userId: string
): Promise<string> {
  const { data } = await supabase
    .from('user_profiles')
    .select('name,email')
    .eq('id', userId)
    .maybeSingle()
  return displayName(data as Record<string, unknown> | null) || 'admin'
}
