import type { ApiContext } from 'nuc_api'

import { LEAD_COLUMNS } from '../crm_context'

import type { NucCrmLeadInterface } from '../../../types/crm'

export async function loadActiveLeads(ctx: ApiContext) {
  const { data, error } = await ctx.supabase
    .from('crm_leads')
    .select(LEAD_COLUMNS)
    .not('stage', 'in', '(won,lost)')
    .limit(2000)
  return {
    leads: (data ?? []) as unknown as NucCrmLeadInterface[],
    error,
  }
}
