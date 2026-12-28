import { crmSizeValue } from './crm'

import { CRM_SIZE_VALUE_USD } from '../constants/crm'
import type {
  CrmStage,
  NucCrmLeadInterface,
  NucCrmLeadScoreInterface,
} from '../types/crm'

const STAGE_POINTS: Record<CrmStage, number> = {
  new: 10,
  replied: 25,
  discovery_call: 35,
  repo_outline: 45,
  confirmed_quote: 55,
  pilot: 75,
  won: 100,
  lost: 0,
}

const LANE_POINTS: Record<string, number> = {
  referral: 25,
  quote: 20,
  partner: 20,
  contact: 15,
}

const INTENT_KEYWORDS = [
  'quote',
  'price',
  'cost',
  'budget',
  'deadline',
  'when',
  'wycen',
  'cena',
  'koszt',
  'budżet',
  'termin',
]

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
