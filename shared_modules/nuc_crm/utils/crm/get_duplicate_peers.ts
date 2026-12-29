import { normalizeLeadEmail } from './normalize_lead_email'

import type { NucCrmLeadInterface } from '../../types/crm'

export function getDuplicatePeers(
  lead: NucCrmLeadInterface,
  allLeads: NucCrmLeadInterface[]
): NucCrmLeadInterface[] {
  const key = normalizeLeadEmail(lead.email)
  if (!key) return []
  return allLeads
    .filter(
      (other) => other.id !== lead.id && normalizeLeadEmail(other.email) === key
    )
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
}
