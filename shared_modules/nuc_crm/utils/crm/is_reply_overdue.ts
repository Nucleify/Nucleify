import { replyDueAt } from './reply_due_at'

import { CRM_DEFAULT_SLA } from '../../constants/crm'
import type {
  NucCrmLeadInterface,
  NucCrmSlaSettingsInterface,
} from '../../types/crm'

export function isReplyOverdue(
  lead: Pick<NucCrmLeadInterface, 'created_at' | 'stage'>,
  now = new Date(),
  sla: NucCrmSlaSettingsInterface = CRM_DEFAULT_SLA
): boolean {
  return (
    lead.stage === 'new' &&
    now.getTime() > replyDueAt(lead.created_at, sla.replyOverdueDays).getTime()
  )
}
