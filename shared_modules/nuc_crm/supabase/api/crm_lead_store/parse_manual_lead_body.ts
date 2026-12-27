import { EMAIL_RE } from './constants'
import { parseIsoOrNull } from './parse_iso_or_null'
import { str } from './str'
import { stringRecord } from './string_record'
import type { CrmLeadInput } from './types'

import {
  CRM_LANES,
  CRM_SIZES,
  CRM_STAGE_IDS,
  CRM_UNASSIGNED_OWNER,
} from '../../../constants/crm'
import type { CrmLane, CrmLeadSize, CrmStage } from '../../../types/crm'

/** Validates an admin "Add lead" body; returns an error message or the normalized input. */
export function parseManualLeadBody(
  body: Record<string, unknown>
): CrmLeadInput | string {
  const name = str(body.name, 200)
  const email = str(body.email, 320).toLowerCase()
  if (!name || !EMAIL_RE.test(email)) {
    return 'Please enter a valid name and email address.'
  }
  const lane = CRM_LANES.includes(body.lane as CrmLane)
    ? (body.lane as CrmLane)
    : 'quote'
  const stage = CRM_STAGE_IDS.includes(body.stage as CrmStage)
    ? (body.stage as CrmStage)
    : 'new'
  const size = CRM_SIZES.includes(body.size as CrmLeadSize)
    ? (body.size as CrmLeadSize)
    : null
  const nextActionAt = parseIsoOrNull(body.nextActionAt)
  if (nextActionAt === undefined && body.nextActionAt !== undefined) {
    return 'Next action date is invalid.'
  }
  const answers: Record<string, string> = {}
  for (const [key, field] of [
    ['source', 'source'],
    ['target', 'target'],
    ['surfaces', 'scope'],
    ['routes', 'routes'],
    ['budget', 'budget'],
  ] as const) {
    const value = str(body[field], 120)
    if (value) answers[key] = value
  }
  return {
    name,
    email,
    company: str(body.company, 200) || null,
    senderType: str(body.senderType, 120) || null,
    lane,
    stage: stage === 'lost' ? 'new' : stage,
    owner: str(body.owner, 120) || CRM_UNASSIGNED_OWNER,
    size,
    message: str(body.message, 4000),
    answers,
    utm: stringRecord(body.utm),
    nextActionAt: nextActionAt ?? null,
    consentVersion: 'admin-manual',
  }
}
