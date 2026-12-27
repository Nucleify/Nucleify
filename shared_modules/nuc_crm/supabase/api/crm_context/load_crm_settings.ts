import type { SupabaseClient } from '@supabase/supabase-js'

import { CRM_SETTINGS_KEYS } from '../../../constants/crm'
import type { NucCrmSettingsInterface } from '../../../types/crm'
import {
  normalizeCrmKpis,
  normalizeCrmPreferences,
  normalizeCrmSla,
} from '../../../utils/settings'

export async function loadCrmSettings(
  supabase: SupabaseClient
): Promise<NucCrmSettingsInterface> {
  const { data } = await supabase
    .from('crm_settings')
    .select('key,value')
    .in('key', [
      CRM_SETTINGS_KEYS.sla,
      CRM_SETTINGS_KEYS.preferences,
      CRM_SETTINGS_KEYS.kpis,
    ])
  const byKey = new Map(
    (data ?? []).map((row) => [String(row.key), row.value as unknown])
  )
  return {
    sla: normalizeCrmSla(byKey.get(CRM_SETTINGS_KEYS.sla)),
    preferences: normalizeCrmPreferences(
      byKey.get(CRM_SETTINGS_KEYS.preferences)
    ),
    kpis: normalizeCrmKpis(byKey.get(CRM_SETTINGS_KEYS.kpis)),
  }
}
