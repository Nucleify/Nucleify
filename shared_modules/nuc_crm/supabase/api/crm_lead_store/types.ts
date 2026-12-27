import type { CrmLane, CrmLeadSize, CrmStage } from '../../../types/crm'

export interface CrmLeadInput {
  name: string
  email: string
  company?: string | null
  senderType?: string | null
  lane?: CrmLane
  stage?: CrmStage
  owner?: string
  size?: CrmLeadSize | null
  message?: string
  answers?: Record<string, string>
  utm?: Record<string, string>
  nextActionAt?: string | null
  consentVersion?: string
  contactSubmissionId?: string | null
}
