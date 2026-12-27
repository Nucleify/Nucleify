<template>
  <nui-dialog
    v-if="open"
    visible
    :header="document ? 'Edit document' : kind === 'pdf' ? 'Upload PDF' : 'New HTML template'"
    dismissable-mask
    @hide="emit('close')"
  >
    <form class="admin-form crm-document-editor" novalidate @submit.prevent="save">
      <FieldText v-model="form.title" label="Title" />
      <FieldText v-model="form.description" label="Description" />
      <template v-if="kind === 'html'">
        <FieldTextarea
          v-model="form.html"
          label="HTML"
          description="Use {{ placeholder }} for values filled per lead, e.g. {{ name }}, {{ quote_ref }}, {{ price }}."
          :rows="16"
        />
        <p class="admin-muted">
          Placeholders: {{ placeholders.join(', ') || 'none' }}
        </p>
      </template>
      <label v-else-if="!document" class="crm-document-editor-file">
        <span class="admin-muted">PDF file (max 10 MB)</span>
        <input type="file" accept="application/pdf,.pdf" @change="onFile" />
        <span v-if="file">{{ file.name }}</span>
      </label>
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
        :label="saving ? 'Saving…' : 'Save'"
        :disabled.prop="saving"
        @click="save"
      />
    </div>
  </nui-dialog>
</template>

<script setup lang="ts">
import { adminApiSend, useAdminToast } from '@admin'
import {
  type CrmDocumentKind,
  extractPlaceholders,
  type NucCrmDocumentInterface,
} from 'nuc_crm'

const props = defineProps<{
  open: boolean
  kind: CrmDocumentKind
  document: NucCrmDocumentInterface | null
}>()

const emit = defineEmits<{
  close: []
  saved: [document: NucCrmDocumentInterface]
}>()

const toast = useAdminToast()
const saving = ref(false)
const error = ref('')
const file = ref<File | null>(null)
const form = reactive({ title: '', description: '', html: '' })

const placeholders = computed(() => extractPlaceholders(form.html))

watch(
  () => props.open,
  (open) => {
    if (!open) return
    form.title = props.document?.title ?? ''
    form.description = props.document?.description ?? ''
    form.html = props.document?.html_template ?? ''
    file.value = null
    error.value = ''
  }
)

function onFile(event: Event) {
  file.value = (event.target as HTMLInputElement).files?.[0] ?? null
}

function readBase64(source: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(source)
  })
}

async function save() {
  if (saving.value) return
  if (!form.title.trim()) {
    error.value = 'Title is required.'
    return
  }
  saving.value = true
  error.value = ''
  try {
    let saved: NucCrmDocumentInterface
    if (props.document) {
      saved = await adminApiSend<NucCrmDocumentInterface>(
        `/api/admin/crm/documents/${props.document.id}`,
        'PATCH',
        {
          title: form.title,
          description: form.description,
          ...(props.document.kind === 'html' ? { htmlTemplate: form.html } : {}),
        }
      )
    } else if (props.kind === 'html') {
      saved = await adminApiSend<NucCrmDocumentInterface>(
        '/api/admin/crm/documents',
        'POST',
        {
          kind: 'html',
          title: form.title,
          description: form.description,
          htmlTemplate: form.html,
        }
      )
    } else {
      if (!file.value) {
        error.value = 'Choose a PDF file.'
        return
      }
      saved = await adminApiSend<NucCrmDocumentInterface>(
        '/api/admin/crm/documents',
        'POST',
        {
          kind: 'pdf',
          title: form.title,
          description: form.description,
          fileName: file.value.name,
          fileBase64: await readBase64(file.value),
        }
      )
    }
    toast.success('Document saved.')
    emit('saved', saved)
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Could not save document.'
  } finally {
    saving.value = false
  }
}
</script>

<style lang="scss">
@use './index';
</style>
