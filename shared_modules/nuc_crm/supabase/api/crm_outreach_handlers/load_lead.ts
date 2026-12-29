import type { ApiContext } from 'nuc_api'

import { LEAD_COLUMNS } from '../crm_context'

import type { NucCrmLeadInterface } from '../../../types/crm'

export async function loadLead(ctx: ApiContext, id: string) {
  const { data } = await ctx.supabase
    .from('crm_leads')
    .select(LEAD_COLUMNS)
    .eq('id', id)
    .maybeSingle()
  return (data as unknown as NucCrmLeadInterface | null) ?? null
}
