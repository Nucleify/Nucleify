import { adminApiSend, useAdminToast } from '@admin'
import {
  CRM_DEFAULT_KPIS,
  CRM_KPI_METRIC_META,
  type CrmKpiMetric,
  type NucCrmKpiInterface,
  type NucCrmSettingsInterface,
} from 'nuc_crm'
import { ref, watch } from 'vue'
import type { CrmSettingsKpisEmit, CrmSettingsKpisProps } from './types'

export function useCrmSettingsKpis(
  props: CrmSettingsKpisProps,
  emit: CrmSettingsKpisEmit
) {
  const toast = useAdminToast()
  const saving = ref(false)
  const kpis = ref<NucCrmKpiInterface[]>([])

  watch(
    () => props.settings.kpis,
    (next) => {
      kpis.value = next.map((kpi) => ({ ...kpi }))
    },
    { immediate: true }
  )

  function setMetric(index: number, metric: string) {
    const kpi = kpis.value[index]
    if (!kpi) return
    kpi.metric = metric as CrmKpiMetric
    kpi.operator = CRM_KPI_METRIC_META[kpi.metric].defaultOperator
  }

  function addKpi() {
    kpis.value.push({
      id: `kpi-${Date.now().toString(36)}`,
      title: 'New KPI',
      metric: 'leads_7d',
      operator: 'gte',
      target: 5,
    })
  }

  function resetDefaults() {
    kpis.value = CRM_DEFAULT_KPIS.map((kpi) => ({ ...kpi }))
  }

  async function save() {
    if (saving.value) return
    saving.value = true
    try {
      const settings = await adminApiSend<NucCrmSettingsInterface>(
        '/api/admin/crm/settings',
        'PATCH',
        { kpis: kpis.value }
      )
      toast.success('KPIs saved.')
      if (settings) emit('saved', settings)
    } catch (e) {
      toast.error(e, "Couldn't save KPIs.")
    } finally {
      saving.value = false
    }
  }

  return { saving, kpis, setMetric, addKpi, resetDefaults, save }
}
