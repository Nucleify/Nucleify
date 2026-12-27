import { groupDuplicateLeads } from './group_duplicate_leads'
import { isLeadActionable } from './is_lead_actionable'
import { normalizeLeadEmail } from './normalize_lead_email'

import { CRM_DEFAULT_SLA } from '../../constants/crm'
import type {
  NucCrmFiltersInterface,
  NucCrmLeadInterface,
  NucCrmSlaSettingsInterface,
} from '../../types/crm'

export function filterCrmLeads(
  leads: NucCrmLeadInterface[],
  filters: NucCrmFiltersInterface,
  options: { now?: Date; sla?: NucCrmSlaSettingsInterface } = {}
): NucCrmLeadInterface[] {
  const now = options.now ?? new Date()
  const sla = options.sla ?? CRM_DEFAULT_SLA
  const query = filters.search.trim().toLowerCase()
  const duplicateKeys = filters.duplicatesOnly
    ? new Set(groupDuplicateLeads(leads).keys())
    : null
  return leads.filter((lead) => {
    if (filters.actionableOnly && !isLeadActionable(lead, now, sla)) {
      return false
    }
    if (duplicateKeys && !duplicateKeys.has(normalizeLeadEmail(lead.email))) {
      return false
    }
    if (filters.lane !== 'all' && lead.lane !== filters.lane) return false
    if (filters.size !== 'all' && (lead.size ?? 'none') !== filters.size) {
      return false
    }
    if (filters.owner !== 'all' && lead.owner !== filters.owner) return false
    if (
      filters.source !== 'all' &&
      (lead.utm?.utm_source || 'none') !== filters.source
    ) {
      return false
    }
    if (
      filters.angle !== 'all' &&
      (lead.utm?.angle || 'none') !== filters.angle
    ) {
      return false
    }
    const day = lead.created_at.slice(0, 10)
    if (filters.from && day < filters.from) return false
    if (filters.to && day > filters.to) return false
    if (
      query &&
      ![lead.name, lead.email, lead.company ?? '', lead.quote_ref ?? ''].some(
        (value) => value.toLowerCase().includes(query)
      )
    ) {
      return false
    }
    return true
  })
}
