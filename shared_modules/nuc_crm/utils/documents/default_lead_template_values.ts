import type { NucCrmLeadInterface } from '../../types/crm'

export function defaultLeadTemplateValues(
  lead: Pick<
    NucCrmLeadInterface,
    'name' | 'email' | 'company' | 'quote_ref' | 'size' | 'answers'
  >,
  now = new Date()
): Record<string, string> {
  const today = now.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
  return {
    name: lead.name || '',
    client: lead.name || '',
    email: lead.email || '',
    company: lead.company || '',
    quote_ref: lead.quote_ref || '',
    reference: lead.quote_ref || '',
    size: lead.size || '',
    source: lead.answers?.source || '',
    target: lead.answers?.target || '',
    date: today,
  }
}
