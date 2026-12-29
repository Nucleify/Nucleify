import { clampInt } from './clamp_int'
import { EMAIL_RE } from './constants'

import { CRM_DEFAULT_SLA } from '../../constants/crm'
import type { NucCrmSlaSettingsInterface } from '../../types/crm'

export function normalizeCrmSla(raw: unknown): NucCrmSlaSettingsInterface {
  const v = (raw ?? {}) as Partial<NucCrmSlaSettingsInterface>
  const followupFirstDays = clampInt(
    v.followupFirstDays,
    1,
    60,
    CRM_DEFAULT_SLA.followupFirstDays
  )
  const digest = typeof v.digestEmail === 'string' ? v.digestEmail.trim() : ''
  return {
    replyOverdueDays: clampInt(
      v.replyOverdueDays,
      1,
      30,
      CRM_DEFAULT_SLA.replyOverdueDays
    ),
    followupFirstDays,
    followupSecondDays: Math.max(
      followupFirstDays + 1,
      clampInt(v.followupSecondDays, 2, 90, CRM_DEFAULT_SLA.followupSecondDays)
    ),
    digestEmail: EMAIL_RE.test(digest) ? digest : '',
  }
}
