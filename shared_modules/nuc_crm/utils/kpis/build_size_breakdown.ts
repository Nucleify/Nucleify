import { share } from './share'
import { crmSizeValue } from '../crm'

import { CRM_SIZE_COLORS, CRM_SIZES } from '../../constants/crm'
import type {
  NucCrmBreakdownItemInterface,
  NucCrmLeadInterface,
} from '../../types/crm'

export function buildSizeBreakdown(
  leads: NucCrmLeadInterface[]
): NucCrmBreakdownItemInterface[] {
  const sized = leads.filter((lead) => crmSizeValue(lead.size) > 0)
  return CRM_SIZES.map((size) => {
    const matching = sized.filter((lead) => lead.size === size)
    return {
      key: size,
      label: `Size ${size}`,
      count: matching.length,
      sharePct: share(matching.length, sized.length),
      color: CRM_SIZE_COLORS[size],
      valueUsd: matching.length * crmSizeValue(size),
    }
  })
}
