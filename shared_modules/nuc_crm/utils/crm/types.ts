import type { NucCrmLeadInterface } from '../../types/crm'

export type LeadTiming = Pick<NucCrmLeadInterface, 'created_at' | 'stage'> & {
  next_action_at?: string | null
  estimate_email_sent_at?: string | null
}
