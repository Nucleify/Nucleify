import type { CrmStage } from '../../types/crm'

export const DAY_MS = 86_400_000
export const FOLLOWUP_STAGES = new Set<CrmStage>(['new', 'replied'])
