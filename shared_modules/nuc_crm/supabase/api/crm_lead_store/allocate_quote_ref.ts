import type { SupabaseClient } from '@supabase/supabase-js'

export async function allocateQuoteRef(
  supabase: SupabaseClient
): Promise<string> {
  const { data } = await supabase.rpc('crm_allocate_quote_reference')
  if (typeof data === 'string' && data) return data
  const suffix = String(Math.floor(Math.random() * 9000) + 1000)
  return `NQ-${new Date().getUTCFullYear()}-${suffix}`
}
