import type { NucCrmLeadInterface, NucCrmReplyDraftInterface } from 'nuc_crm'

export type CrmLeadReplyBusy = '' | 'create' | 'save' | 'copy' | 'send'

export interface CrmLeadReplyProps {
  lead: NucCrmLeadInterface
  drafts: NucCrmReplyDraftInterface[]
  canWrite: boolean
  canSend: boolean
  defaultLocale: 'auto' | 'en' | 'pl'
}

export type CrmLeadReplyEmit = {
  (event: 'changed'): void
}
