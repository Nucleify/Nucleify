import { INTENT_KEYWORDS, LANE_POINTS, STAGE_POINTS } from './constants'
import { crmSizeValue } from '../crm'

import { CRM_SIZE_VALUE_USD } from '../../constants/crm'
import type {
  NucCrmLeadInterface,
  NucCrmLeadScoreInterface,
} from '../../types/crm'

/** Internal prioritisation score, 0–100. Won = 100, lost = 0. */
export function scoreCrmLead(
  lead: Pick<NucCrmLeadInterface, 'stage' | 'lane' | 'message' | 'size'>
): NucCrmLeadScoreInterface {
  if (lead.stage === 'won') return { score: 100, tier: 'hot', tags: ['Won'] }
  if (lead.stage === 'lost') return { score: 0, tier: 'cold', tags: ['Lost'] }
  const tags: string[] = []
  let score = (STAGE_POINTS[lead.stage] ?? 10) + (LANE_POINTS[lead.lane] ?? 5)
  if (lead.lane === 'referral') tags.push('Referral')
  const text = (lead.message ?? '').toLowerCase()
  if (INTENT_KEYWORDS.some((word) => text.includes(word))) {
    score += 15
    tags.push('Buying intent')
  }
  if (crmSizeValue(lead.size) >= CRM_SIZE_VALUE_USD.XL) {
    score += 10
    tags.push('Large budget')
  }
  if (lead.stage !== 'new') score += 5
  const capped = Math.min(95, score)
  return {
    score: capped,
    tier: capped >= 60 ? 'hot' : capped >= 35 ? 'warm' : 'cold',
    tags,
  }
}
