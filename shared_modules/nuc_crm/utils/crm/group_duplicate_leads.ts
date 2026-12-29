import { normalizeLeadEmail } from './normalize_lead_email'

import type { NucCrmLeadInterface } from '../../types/crm'

export function groupDuplicateLeads(
  leads: NucCrmLeadInterface[]
): Map<string, NucCrmLeadInterface[]> {
  const buckets = new Map<string, NucCrmLeadInterface[]>()
  for (const lead of leads) {
    const key = normalizeLeadEmail(lead.email)
    if (!key) continue
    const list = buckets.get(key)
    if (list) list.push(lead)
    else buckets.set(key, [lead])
  }
  const duplicates = new Map<string, NucCrmLeadInterface[]>()
  for (const [key, list] of buckets) {
    if (list.length >= 2) {
      duplicates.set(
        key,
        [...list].sort((a, b) => a.created_at.localeCompare(b.created_at))
      )
    }
  }
  return duplicates
}
