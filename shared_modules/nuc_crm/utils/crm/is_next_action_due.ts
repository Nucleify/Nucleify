import type { NucCrmLeadInterface } from '../../types/crm'

export function isNextActionDue(
  lead: Pick<NucCrmLeadInterface, 'stage'> & {
    next_action_at?: string | null
  },
  now = new Date()
): boolean {
  return (
    Boolean(lead.next_action_at) &&
    lead.stage !== 'won' &&
    lead.stage !== 'lost' &&
    new Date(lead.next_action_at as string).getTime() <= now.getTime()
  )
}
