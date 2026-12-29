import { share } from './share'
import { crmSizeValue } from '../crm'
import { scoreCrmLead } from '../lead_score'

import type {
  NucCrmLeadInterface,
  NucCrmPipelineSummaryInterface,
} from '../../types/crm'

export function buildPipelineSummary(
  leads: NucCrmLeadInterface[]
): NucCrmPipelineSummaryInterface {
  const active = leads.filter((lead) => lead.stage !== 'lost')
  const won = leads.filter((lead) => lead.stage === 'won')
  const closed = leads.filter(
    (lead) => lead.stage === 'won' || lead.stage === 'lost'
  )
  const progressed = leads.filter((lead) => lead.stage !== 'new')
  const sumValue = (list: NucCrmLeadInterface[]) =>
    list.reduce((sum, lead) => sum + crmSizeValue(lead.size), 0)
  return {
    activePipelineUsd: sumValue(active),
    wonValueUsd: sumValue(won),
    winRatePct: share(won.length, closed.length),
    replyRatePct: share(progressed.length, leads.length),
    avgScore:
      leads.length > 0
        ? Math.round(
            leads.reduce((sum, lead) => sum + scoreCrmLead(lead).score, 0) /
              leads.length
          )
        : 0,
    activeCount: active.length,
    wonCount: won.length,
  }
}
