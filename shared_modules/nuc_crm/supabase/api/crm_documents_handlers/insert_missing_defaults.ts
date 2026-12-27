import type { SupabaseClient } from '@supabase/supabase-js'

import { loadDefaultDocuments } from './load_default_documents'

export async function insertMissingDefaults(
  supabase: SupabaseClient
): Promise<{ restored: number; total: number; error: string | null }> {
  const defaults = await loadDefaultDocuments()
  const { data, error } = await supabase.from('crm_documents').select('title')
  if (error)
    return { restored: 0, total: defaults.length, error: error.message }
  const existing = new Set((data ?? []).map((row) => String(row.title)))
  const missing = defaults.filter((doc) => !existing.has(doc.title))
  if (missing.length) {
    const insert = await supabase.from('crm_documents').insert(missing)
    if (insert.error) {
      return {
        restored: 0,
        total: defaults.length,
        error: insert.error.message,
      }
    }
  }
  return { restored: missing.length, total: defaults.length, error: null }
}
