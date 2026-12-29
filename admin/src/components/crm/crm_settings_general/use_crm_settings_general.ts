import type { CrmOverviewPeriod, NucCrmSettingsInterface } from 'nuc_crm'
import { reactive, ref, watch } from 'vue'
import type { CrmSettingsGeneralEmit, CrmSettingsGeneralProps } from './types'

import { apiRequest, flashToast, resolveApiHandleData } from '@shared_modules'

export function useCrmSettingsGeneral(
  props: CrmSettingsGeneralProps,
  emit: CrmSettingsGeneralEmit
) {
  const saving = ref(false)
  const sla = reactive({ ...props.settings.sla })
  const preferences = reactive<{ chartPeriod: string; draftLocale: string }>(
    {
      ...props.settings.preferences,
    }
  )

  watch(
    () => props.settings,
    (next) => {
      Object.assign(sla, next.sla)
      Object.assign(preferences, next.preferences)
    }
  )

  async function save() {
    if (!props.canEdit || saving.value) return
    saving.value = true
    try {
      const settings = resolveApiHandleData<NucCrmSettingsInterface>(await apiRequest<NucCrmSettingsInterface>(
        '/api/admin/crm/settings',
        'PATCH',
        {
          sla: { ...sla },
          preferences: {
            chartPeriod: preferences.chartPeriod as CrmOverviewPeriod,
            draftLocale: preferences.draftLocale,
          },
        }
      ))
      flashToast('Settings saved.', 'success')
      if (settings) emit('saved', settings)
    } catch (e) {
      flashToast(typeof e === 'string' ? e : (e instanceof Error && e.message ? e.message : "Couldn't save settings."), 'error')
    } finally {
      saving.value = false
    }
  }

  return { saving, sla, preferences, save }
}
