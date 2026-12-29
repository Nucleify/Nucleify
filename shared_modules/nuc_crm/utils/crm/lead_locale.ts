import type { NucCrmLeadInterface } from '../../types/crm'

export function leadLocale(lead: Pick<NucCrmLeadInterface, 'answers'>) {
  return lead.answers?.locale === 'pl' ? 'pl' : 'en'
}
