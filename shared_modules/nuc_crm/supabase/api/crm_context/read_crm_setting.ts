import type { SupabaseClient } from '@supabase/supabase-js'

export async function readCrmSetting<T = unknown>(
  supabase: SupabaseClient,
  key: string
): Promise<T | null> {
  const { data } = await supabase
    .from('crm_settings')
    .select('value')
    .eq('key', key)
    .maybeSingle()
  return (data?.value as T | undefined) ?? null
}
