import { adminApiSend, useAdminToast } from '@admin'
import type { CrmOverviewPeriod, NucCrmSettingsInterface } from 'nuc_crm'
import { reactive, ref, watch } from 'vue'
import type { CrmSettingsGeneralEmit, CrmSettingsGeneralProps } from './types'

export function useCrmSettingsGeneral(
  props: CrmSettingsGeneralProps,
  emit: CrmSettingsGeneralEmit
) {
  const toast = useAdminToast()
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
      const settings = await adminApiSend<NucCrmSettingsInterface>(
        '/api/admin/crm/settings',
        'PATCH',
        {
          sla: { ...sla },
          preferences: {
            chartPeriod: preferences.chartPeriod as CrmOverviewPeriod,
            draftLocale: preferences.draftLocale,
          },
        }
      )
      toast.success('Settings saved.')
      if (settings) emit('saved', settings)
    } catch (e) {
      toast.error(e, "Couldn't save settings.")
    } finally {
      saving.value = false
    }
  }

  return { saving, sla, preferences, save }
}
