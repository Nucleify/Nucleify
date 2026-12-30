import type { CrmLostReason } from '@shared_modules'

export interface CrmLostDialogProps {
  open: boolean
}

export type CrmLostDialogEmit = {
  (event: 'confirm', reason: CrmLostReason): void
  (event: 'cancel'): void
}
