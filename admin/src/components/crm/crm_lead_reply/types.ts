import type { NucCrmLeadInterface, NucCrmReplyDraftInterface } from '@shared_modules'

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
