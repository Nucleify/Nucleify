<template>
  <nui-dialog
    v-if="open"
    visible
    header="Add lead"
    dismissable-mask
    @hide="emit('close')"
  >
    <form
      class="admin-form crm-lead-create"
      novalidate
      @submit.prevent="onSubmit"
    >
      <div class="crm-lead-create-grid">
        <FieldText v-model="form.name" label="Name" />
        <FieldText v-model="form.email" label="Email" type="email" />
        <FieldText v-model="form.company" label="Company" />
        <FieldText v-model="form.senderType" label="Role" />
        <FieldSelect v-model="form.lane" label="Lane" :options="laneOptions" />
        <FieldSelect
          v-model="form.stage"
          label="Stage"
          :options="stageOptions"
        />
        <FieldSelect
          v-model="form.owner"
          label="Owner"
          :options="ownerOptions"
        />
        <FieldSelect v-model="form.size" label="Size" :options="sizeOptions" />
        <FieldSelect
          v-model="form.source"
          label="From framework"
          :options="frameworkOptions"
        />
        <FieldSelect
          v-model="form.target"
          label="To framework"
          :options="frameworkOptions"
        />
        <FieldText v-model="form.routes" label="Routes" placeholder="~40" />
        <FieldText v-model="form.budget" label="Budget" />
        <FieldText
          v-model="form.nextActionAt"
          label="Next action"
          type="datetime-local"
        />
      </div>
      <FieldTextarea v-model="form.message" label="Message" :rows="4" />
      <p v-if="error" class="admin-form-error">{{ error }}</p>
    </form>
    <div slot="footer" class="admin-actions">
      <nui-button
        type="button"
        variant="outlined"
        label="Cancel"
        @click="emit('close')"
      />
      <nui-button
        type="button"
        variant="filled"
        :label="saving ? 'Saving…' : 'Add lead'"
        :disabled.prop="saving"
        @click="onSubmit"
      />
    </div>
  </nui-dialog>
</template>

<script setup lang="ts">
import {
  CRM_FRAMEWORK_OPTIONS as frameworkOptions,
  CRM_LANE_OPTIONS as laneOptions,
  CRM_OPEN_STAGE_OPTIONS as stageOptions,
  CRM_SIZE_OPTIONS as sizeOptions,
} from './constants'
import type {
  CrmLeadCreateDialogEmit,
  CrmLeadCreateDialogProps,
} from './types'
import { useCrmLeadCreateDialog } from './use_crm_lead_create_dialog'

const props = defineProps<CrmLeadCreateDialogProps>()

const emit = defineEmits<CrmLeadCreateDialogEmit>()

const { saving, error, form, ownerOptions, onSubmit } = useCrmLeadCreateDialog(
  props,
  emit
)
</script>

<style lang="scss" src="./_index.scss" />
