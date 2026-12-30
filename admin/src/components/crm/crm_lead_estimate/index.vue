<template>
  <div class="crm-lead-estimate">
    <div class="crm-lead-estimate-grid">
      <FieldSelect
        v-model="form.source"
        label="From"
        :options="frameworkOptions"
      />
      <FieldSelect
        v-model="form.target"
        label="To"
        :options="frameworkOptions"
      />
      <FieldSelect v-model="form.size" label="Size" :options="sizeOptions" />
      <FieldText
        v-model="form.price"
        label="Price"
        :placeholder="CRM_QUOTE_RANGES[form.size as CrmLeadSize]?.price"
      />
      <FieldText v-model="form.scope" label="What moves" />
      <FieldText v-model="form.routes" label="Routes" />
      <FieldText v-model="form.extras" label="Anything special" />
      <FieldText v-model="form.budget" label="Budget" />
    </div>
    <FieldSelect
      v-model="form.documentId"
      label="Template"
      :options="templateOptions"
    />
    <div class="admin-actions">
      <nui-button
        v-if="canWrite"
        type="button"
        variant="outlined"
        :label="busy === 'generate' ? 'Generating…' : 'Generate'"
        :disabled.prop="Boolean(busy)"
        @click="submit('generate')"
      />
      <nui-button
        v-if="canSend"
        type="button"
        variant="filled"
        :label="busy === 'send' ? 'Sending…' : 'Generate & send'"
        :disabled.prop="Boolean(busy)"
        @click="submit('send')"
      />
      <nui-button
        v-if="lead.estimate_path"
        type="button"
        variant="outlined"
        label="Open stored estimate"
        @click="openStored"
      />
    </div>
    <p v-if="lead.estimate_email_sent_at" class="admin-muted">
      Sent {{ formatCrmDate(lead.estimate_email_sent_at) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { formatCrmDate } from '@admin'
import { CRM_QUOTE_RANGES, type CrmLeadSize } from '@shared_modules'
import {
  CRM_ESTIMATE_FRAMEWORK_OPTIONS as frameworkOptions,
  CRM_ESTIMATE_SIZE_OPTIONS as sizeOptions,
} from './constants'
import type { CrmLeadEstimateEmit, CrmLeadEstimateProps } from './types'
import { useCrmLeadEstimate } from './use_crm_lead_estimate'

const props = defineProps<CrmLeadEstimateProps>()

const emit = defineEmits<CrmLeadEstimateEmit>()

const { busy, form, templateOptions, submit, openStored } = useCrmLeadEstimate(
  props,
  emit
)
</script>

<style lang="scss" src="./_index.scss" />
