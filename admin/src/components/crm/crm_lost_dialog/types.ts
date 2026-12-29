import type { CrmLostReason } from 'nuc_crm'

export interface CrmLostDialogProps {
  open: boolean
}

export type CrmLostDialogEmit = {
  (event: 'confirm', reason: CrmLostReason): void
  (event: 'cancel'): void
}
