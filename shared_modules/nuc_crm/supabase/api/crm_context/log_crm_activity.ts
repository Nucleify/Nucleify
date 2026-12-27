import type { SupabaseClient } from '@supabase/supabase-js'

export async function logCrmActivity(
  supabase: SupabaseClient,
  leadId: string,
  type: string,
  author: string,
  payload: Record<string, unknown> = {}
): Promise<string | null> {
  const { error } = await supabase
    .from('crm_lead_activities')
    .insert({ lead_id: leadId, type, author, payload })
  return error?.message ?? null
}
