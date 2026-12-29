import { CRM_STAGES } from '../../constants/crm'

export function crmStageLabel(stage: string): string {
  return CRM_STAGES.find((s) => s.id === stage)?.label ?? stage
}
