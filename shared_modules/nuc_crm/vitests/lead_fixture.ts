import type { NucCrmLeadInterface } from '../types/crm'

export function makeLead(
  patch: Partial<NucCrmLeadInterface> = {}
): NucCrmLeadInterface {
  return {
    id: 'lead-1',
    created_at: '2026-12-21T10:00:00.000Z',
    lane: 'contact',
    name: 'Alex',
    email: 'alex@example.com',
    company: null,
    sender_type: null,
    message: '',
    answers: {},
    utm: {},
    consent_at: null,
    consent_version: null,
    stage: 'new',
    size: null,
    budget_gap: false,
    quote_ref: null,
    estimate_path: null,
    estimate_email_sent_at: null,
    owner: 'Unassigned',
    next_action_at: null,
    lost_reason: null,
    ...patch,
  }
}
