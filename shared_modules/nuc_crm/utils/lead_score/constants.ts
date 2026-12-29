import type { CrmStage } from '../../types/crm'

export const STAGE_POINTS: Record<CrmStage, number> = {
  new: 10,
  replied: 25,
  discovery_call: 35,
  repo_outline: 45,
  confirmed_quote: 55,
  pilot: 75,
  won: 100,
  lost: 0,
}

export const LANE_POINTS: Record<string, number> = {
  referral: 25,
  quote: 20,
  partner: 20,
  contact: 15,
}

export const INTENT_KEYWORDS = [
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
