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
import {
  CRM_KPI_METRIC_OPTIONS as metricOptions,
  CRM_KPI_OPERATOR_OPTIONS as operatorOptions,
} from './constants'
import type { CrmSettingsKpisEmit, CrmSettingsKpisProps } from './types'
import { useCrmSettingsKpis } from './use_crm_settings_kpis'

const props = defineProps<CrmSettingsKpisProps>()

const emit = defineEmits<CrmSettingsKpisEmit>()

const { saving, kpis, setMetric, addKpi, resetDefaults, save } =
  useCrmSettingsKpis(props, emit)
</script>

<style lang="scss" src="./_index.scss" />
