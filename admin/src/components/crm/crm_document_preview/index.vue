<template>
  <nui-dialog
    v-if="document"
    visible
    :header="document.title"
    dismissable-mask
    @hide="emit('close')"
  >
    <div class="crm-document-preview">
      <aside class="crm-document-preview-fields">
        <FieldSelect
          v-model="leadId"
          label="Fill from lead"
          :options="leadOptions"
        />
        <FieldText
          v-for="key in document.placeholders"
          :key="key"
          :model-value="values[key] ?? ''"
          :label="key"
          dense
          @update:model-value="values[key] = $event"
        />
      </aside>
      <div class="crm-document-preview-frame">
        <AdminSkeleton v-if="loading" height="100%" />
        <iframe
          v-else
          title="Document preview"
          sandbox=""
          :srcdoc="html"
        />
      </div>
    </div>
    <div slot="footer" class="admin-actions">
      <nui-button
        type="button"
        variant="outlined"
        label="Download HTML"
        :disabled.prop="!html"
        @click="download"
      />
      <nui-button
        type="button"
        variant="filled"
        label="Close"
        @click="emit('close')"
      />
    </div>
  </nui-dialog>
</template>

<script setup lang="ts">
import { adminApiSend, downloadText, useAdminToast } from '@admin'
import {
  defaultLeadTemplateValues,
  type NucCrmDocumentInterface,
  type NucCrmLeadInterface,
} from 'nuc_crm'

const props = defineProps<{
  document: NucCrmDocumentInterface | null
  leads: NucCrmLeadInterface[]
}>()

const emit = defineEmits<{ close: [] }>()

const toast = useAdminToast()
const leadId = ref('')
const values = reactive<Record<string, string>>({})
const html = ref('')
const loading = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null

const leadOptions = computed(() => [
  { label: 'Sample values', value: '' },
  ...props.leads
    .slice(0, 200)
    .map((lead) => ({ label: `${lead.name} · ${lead.email}`, value: lead.id })),
])

function sampleValues(): Record<string, string> {
  return {
    ...defaultLeadTemplateValues({
      name: 'Alex Example',
      email: 'alex@example.com',
      company: 'Example Inc.',
      quote_ref: 'NQ-2026-0001',
      size: 'M',
      answers: { source: 'React', target: 'Vue' },
    }),
    price: '$8-14k',
    duration: 'about 1-2 weeks',
    currency: 'USD',
    message: 'Sample message from the contact form.',
    role: 'CTO',
  }
}

function fillValues() {
  for (const key of Object.keys(values)) delete values[key]
  const lead = props.leads.find((row) => row.id === leadId.value)
  Object.assign(values, lead ? defaultLeadTemplateValues(lead) : sampleValues())
}

async function render() {
  if (!props.document) return
  loading.value = !html.value
  try {
    const result = await adminApiSend<{
      kind: 'html' | 'pdf'
      html?: string
      url?: string
    }>(`/api/admin/crm/documents/${props.document.id}/preview`, 'POST', {
      values: { ...values },
    })
    html.value = result?.html ?? ''
  } catch (e) {
    toast.error(e, "Couldn't render the preview.")
  } finally {
    loading.value = false
  }
}

watch(
  () => props.document?.id,
  (id) => {
    html.value = ''
    leadId.value = ''
    if (!id) return
    fillValues()
    void render()
  },
  { immediate: true }
)

watch(leadId, () => {
  fillValues()
  void render()
})

watch(
  values,
  () => {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => void render(), 400)
  },
  { deep: true }
)

function download() {
  if (!props.document) return
  downloadText(html.value, props.document.file_name, 'text/html')
}
</script>

<style lang="scss">
@use './index';
</style>
