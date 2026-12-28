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
import { adminApiGet, adminApiSend, formatCrmDate, useAdminToast } from '@admin'
import {
  CRM_FRAMEWORKS,
  CRM_QUOTE_RANGES,
  CRM_SIZES,
  type CrmLeadSize,
  getCrmDocumentLocale,
  leadLocale,
  type NucCrmDocumentInterface,
  type NucCrmLeadInterface,
} from 'nuc_crm'

const props = defineProps<{
  lead: NucCrmLeadInterface
  canWrite: boolean
  canSend: boolean
}>()

const emit = defineEmits<{ changed: [] }>()

const toast = useAdminToast()
const busy = ref<'' | 'generate' | 'send'>('')
const documents = ref<NucCrmDocumentInterface[]>([])

const form = reactive({
  source: '',
  target: '',
  size: 'M',
  price: '',
  scope: '',
  routes: '',
  extras: '',
  budget: '',
  documentId: '',
})

watch(
  () => props.lead.id,
  () => {
    const answers = props.lead.answers ?? {}
    form.source = answers.source ?? ''
    form.target = answers.target ?? ''
    form.size = props.lead.size ?? 'M'
    form.price = ''
    form.scope = answers.surfaces ?? ''
    form.routes = answers.routes ?? ''
    form.extras = ''
    form.budget = answers.budget ?? ''
    pickDefaultTemplate()
  },
  { immediate: true }
)

const frameworkOptions = [
  { label: '—', value: '' },
  ...CRM_FRAMEWORKS.map((name) => ({ label: name, value: name })),
]
const sizeOptions = CRM_SIZES.map((size) => ({
  label: `${size} · ${CRM_QUOTE_RANGES[size].price}`,
  value: size,
}))
const templateOptions = computed(() => [
  { label: 'Built-in summary', value: '' },
  ...documents.value
    .filter((doc) => doc.kind === 'html')
    .map((doc) => ({ label: doc.title, value: doc.id })),
])

function pickDefaultTemplate() {
  const locale = leadLocale(props.lead)
  const match = documents.value.find(
    (doc) =>
      doc.kind === 'html' &&
      doc.placeholders.includes('price') &&
      getCrmDocumentLocale(doc) === locale
  )
  form.documentId = match?.id ?? ''
}

onMounted(async () => {
  try {
    documents.value =
      (await adminApiGet<NucCrmDocumentInterface[]>(
        '/api/admin/crm/documents'
      )) ?? []
    pickDefaultTemplate()
  } catch {
    documents.value = []
  }
})

async function submit(mode: 'generate' | 'send') {
  if (!form.source || !form.target) {
    toast.error('Choose source and target frameworks.')
    return
  }
  busy.value = mode
  try {
    const result = await adminApiSend<{
      quoteRef: string
      sent: boolean
      error?: string | null
    }>(`/api/admin/crm/leads/${props.lead.id}/estimate`, 'POST', {
      ...form,
      mode,
    })
    if (mode === 'send' && !result?.sent) {
      toast.error(result?.error || 'Estimate generated but not sent.')
    } else {
      toast.success(
        mode === 'send'
          ? `Estimate ${result?.quoteRef} sent.`
          : `Estimate ${result?.quoteRef} generated.`
      )
    }
    emit('changed')
  } catch (e) {
    toast.error(e, "Couldn't generate the estimate. Try again.")
  } finally {
    busy.value = ''
  }
}

async function openStored() {
  try {
    const result = await adminApiGet<{ url: string }>(
      `/api/admin/crm/leads/${props.lead.id}/estimate`
    )
    if (result?.url) window.open(result.url, '_blank', 'noopener')
  } catch (e) {
    toast.error(e, "Couldn't open the estimate.")
  }
}
</script>

<style lang="scss">
@use './index';
</style>
