<template>
  <AdminPanel title="KPIs">
    <template #actions>
      <nui-button
        v-if="canEdit"
        type="button"
        variant="outlined"
        label="Reset to defaults"
        @click="resetDefaults"
      />
    </template>
    <p class="admin-muted">
      Targets shown on the CRM overview. "At least" for growth metrics, "at
      most" for backlog metrics.
    </p>
    <div v-for="(kpi, index) in kpis" :key="kpi.id" class="crm-settings-kpi">
      <FieldText v-model="kpi.title" label="Title" />
      <FieldSelect
        :model-value="kpi.metric"
        label="Metric"
        :options="metricOptions"
        @update:model-value="setMetric(index, $event)"
      />
      <FieldSelect
        v-model="kpi.operator"
        label="Goal"
        :options="operatorOptions"
      />
      <FieldNumber
        :model-value="kpi.target"
        label="Target"
        @update:model-value="kpi.target = Number($event ?? 0)"
      />
      <nui-button
        v-if="canEdit"
        type="button"
        variant="outlined"
        label="Remove"
        @click="kpis.splice(index, 1)"
      />
    </div>
    <div v-if="canEdit" class="admin-actions">
      <nui-button
        type="button"
        variant="outlined"
        label="Add KPI"
        @click="addKpi"
      />
      <nui-button
        type="button"
        variant="filled"
        :label="saving ? 'Saving…' : 'Save KPIs'"
        :disabled.prop="saving"
        @click="save"
      />
    </div>
  </AdminPanel>
</template>

<script setup lang="ts">
import { adminApiSend, useAdminToast } from '@admin'
import {
  CRM_DEFAULT_KPIS,
  CRM_KPI_METRIC_META,
  type CrmKpiMetric,
  type NucCrmKpiInterface,
  type NucCrmSettingsInterface,
} from 'nuc_crm'

const props = defineProps<{
  settings: NucCrmSettingsInterface
  canEdit: boolean
}>()

const emit = defineEmits<{ saved: [settings: NucCrmSettingsInterface] }>()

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

const metricOptions = Object.entries(CRM_KPI_METRIC_META).map(
  ([value, meta]) => ({ label: meta.label, value })
)
const operatorOptions = [
  { label: 'At least', value: 'gte' },
  { label: 'At most', value: 'lte' },
]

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
</script>

<style lang="scss">
.crm-settings-kpi {
  display: grid;
  grid-template-columns: 2fr 2fr 1fr 1fr auto;
  gap: 0.6rem;
  align-items: end;
  padding: 0.6rem 0;
  border-bottom: 1px solid var(--admin-border);

  @media (max-width: 900px) {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
