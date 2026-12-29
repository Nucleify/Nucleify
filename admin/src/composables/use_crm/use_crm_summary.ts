import {
  CRM_UNASSIGNED_OWNER,
  type NucCrmSettingsInterface,
  type NucCrmSummaryInterface,
} from 'nuc_crm'
import { computed, ref } from 'vue'
import { DEFAULT_SETTINGS, NO_PERMISSIONS } from './constants'

import { apiRequest, resolveApiHandleData } from '@shared_modules'

/** Permissions, owner options and settings shared by every CRM page. */
export function useCrmSummary() {
  const summary = useState<NucCrmSummaryInterface | null>(
    'crm-summary',
    () => null
  )
  const error = ref('')

  async function refresh() {
    try {
      summary.value = resolveApiHandleData<NucCrmSummaryInterface>(await apiRequest<NucCrmSummaryInterface>(
        '/api/admin/crm/summary'
      ))
      error.value = ''
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to load CRM'
    }
    return summary.value
  }

  async function ensure() {
    return summary.value ?? refresh()
  }

  function applySettings(settings: NucCrmSettingsInterface) {
    if (summary.value) summary.value = { ...summary.value, settings }
  }

  return {
    summary,
    error,
    refresh,
    ensure,
    applySettings,
    permissions: computed(
      () => summary.value?.permissions ?? NO_PERMISSIONS
    ),
    settings: computed(() => summary.value?.settings ?? DEFAULT_SETTINGS),
    owners: computed(
      () => summary.value?.owners ?? [CRM_UNASSIGNED_OWNER]
    ),
  }
}
