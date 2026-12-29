import { share } from './share'
import { crmSizeValue } from '../crm'

import { CRM_STAGE_COLORS, CRM_STAGES } from '../../constants/crm'
import type {
  NucCrmBreakdownItemInterface,
  NucCrmLeadInterface,
} from '../../types/crm'

export function buildStageBreakdown(
  leads: NucCrmLeadInterface[]
): NucCrmBreakdownItemInterface[] {
  return CRM_STAGES.map((stage) => {
    const matching = leads.filter((lead) => lead.stage === stage.id)
    return {
      key: stage.id,
      label: stage.label,
      count: matching.length,
      sharePct: share(matching.length, leads.length),
      color: CRM_STAGE_COLORS[stage.id],
      valueUsd: matching.reduce(
        (sum, lead) => sum + crmSizeValue(lead.size),
        0
      ),
    }
  })
}
