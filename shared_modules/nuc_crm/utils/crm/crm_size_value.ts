import { CRM_SIZE_VALUE_USD } from '../../constants/crm'
import type { CrmLeadSize } from '../../types/crm'

export function crmSizeValue(size: string | null | undefined): number {
  return size && size in CRM_SIZE_VALUE_USD
    ? CRM_SIZE_VALUE_USD[size as CrmLeadSize]
    : 0
}
