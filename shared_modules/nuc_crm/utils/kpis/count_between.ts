import type { NucCrmLeadInterface } from '../../types/crm'

export function countBetween(
  leads: NucCrmLeadInterface[],
  start: number,
  end: number
): number {
  return leads.filter((lead) => {
    const t = new Date(lead.created_at).getTime()
    return t >= start && t < end
  }).length
}
