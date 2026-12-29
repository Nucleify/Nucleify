import { stringRecord } from './string_record'
import type { CrmLeadInput } from './types'

/** Contact-form submission → CRM lead in the `contact` lane. */
export function contactSubmissionToLead(row: {
  id?: string | null
  name?: string | null
  email: string
  type?: string | null
  message?: string | null
  meta?: Record<string, unknown> | null
}): CrmLeadInput {
  const email = row.email.trim().toLowerCase()
  const answers: Record<string, string> = {}
  if (row.type) answers.contact_type = row.type
  return {
    name: row.name?.trim() || email,
    email,
    lane: 'contact',
    message: row.message ?? '',
    answers,
    utm: stringRecord(row.meta?.utm),
    consentVersion: 'contact-form',
    contactSubmissionId: row.id ?? null,
  }
}
