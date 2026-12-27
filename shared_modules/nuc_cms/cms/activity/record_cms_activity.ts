import type { SupabaseClient } from '@supabase/supabase-js'

export async function recordCmsActivity(
  supabase: SupabaseClient,
  input: {
    actorId?: string | null
    action: string
    entityType?: string
    entityId?: string | null
    meta?: Record<string, unknown>
  }
): Promise<void> {
  try {
    await supabase.from('cms_activity').insert({
      actor_id: input.actorId ?? null,
      action: input.action,
      entity_type: input.entityType ?? 'document',
      entity_id: input.entityId ?? null,
      meta: input.meta ?? {},
    })
  } catch {
    // Activity must never break the primary write path.
  }
}
