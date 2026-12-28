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
import { adminApiSend, useAdminToast } from '@admin'
import {
  CRM_FRAMEWORKS,
  CRM_LANES,
  CRM_SIZES,
  CRM_STAGES,
  CRM_UNASSIGNED_OWNER,
  type NucCrmLeadInterface,
} from 'nuc_crm'

const props = defineProps<{
  open: boolean
  owners: string[]
}>()

const emit = defineEmits<{
  close: []
  created: [lead: NucCrmLeadInterface]
}>()

const toast = useAdminToast()
const saving = ref(false)
const error = ref('')

function emptyForm() {
  return {
    name: '',
    email: '',
    company: '',
    senderType: '',
    lane: 'quote',
    stage: 'new',
    owner: CRM_UNASSIGNED_OWNER,
    size: '',
    source: '',
    target: '',
    routes: '',
    budget: '',
    nextActionAt: '',
    message: '',
  }
}

const form = reactive(emptyForm())

watch(
  () => props.open,
  (open) => {
    if (!open) return
    Object.assign(form, emptyForm())
    error.value = ''
  }
)

const laneOptions = CRM_LANES.map((lane) => ({
  label: lane.charAt(0).toUpperCase() + lane.slice(1),
  value: lane,
}))
const stageOptions = CRM_STAGES.filter((stage) => stage.id !== 'lost').map(
  (stage) => ({ label: stage.label, value: stage.id })
)
const sizeOptions = [
  { label: 'Not sized', value: '' },
  ...CRM_SIZES.map((size) => ({ label: size, value: size })),
]
const frameworkOptions = [
  { label: '—', value: '' },
  ...CRM_FRAMEWORKS.map((name) => ({ label: name, value: name })),
]
const ownerOptions = computed(() =>
  props.owners.map((owner) => ({ label: owner, value: owner }))
)

async function onSubmit() {
  if (saving.value) return
  if (!form.name.trim() || !form.email.trim()) {
    error.value = 'Name and email are required.'
    return
  }
  saving.value = true
  error.value = ''
  try {
    const lead = await adminApiSend<NucCrmLeadInterface>(
      '/api/admin/crm/leads',
      'POST',
      {
        ...form,
        nextActionAt: form.nextActionAt
          ? new Date(form.nextActionAt).toISOString()
          : null,
      }
    )
    toast.success('Lead added.')
    emit('created', lead)
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Could not add lead.'
  } finally {
    saving.value = false
  }
}
</script>

<style lang="scss">
@use './index';
</style>
