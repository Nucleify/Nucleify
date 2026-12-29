import { escapeCsvCell } from './escape_csv_cell'

import type { NucCrmLeadInterface } from '../../types/crm'

export function buildLeadsCsv(leads: NucCrmLeadInterface[]): string {
  const headers = [
    'created_at',
    'stage',
    'lane',
    'size',
    'owner',
    'name',
    'email',
    'company',
    'quote_ref',
    'next_action_at',
    'utm_source',
    'utm_angle',
  ]
  const rows = leads.map((lead) =>
    [
      lead.created_at,
      lead.stage,
      lead.lane,
      lead.size ?? '',
      lead.owner,
      lead.name,
      lead.email,
      lead.company ?? '',
      lead.quote_ref ?? '',
      lead.next_action_at ?? '',
      lead.utm?.utm_source ?? '',
      lead.utm?.angle ?? '',
    ]
      .map((cell) => escapeCsvCell(String(cell)))
      .join(',')
  )
  return [headers.join(','), ...rows].join('\n')
}
