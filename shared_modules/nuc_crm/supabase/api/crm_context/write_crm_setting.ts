import type { SupabaseClient } from '@supabase/supabase-js'

export async function writeCrmSetting(
  supabase: SupabaseClient,
  key: string,
  value: unknown,
  author: string
): Promise<string | null> {
  const { error } = await supabase.from('crm_settings').upsert({
    key,
    value,
    updated_by: author,
    updated_at: new Date().toISOString(),
  })
  return error?.message ?? null
}
