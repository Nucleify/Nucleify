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
import type { CrmDocumentEditorEmit, CrmDocumentEditorProps } from './types'
import { useCrmDocumentEditor } from './use_crm_document_editor'

const props = defineProps<CrmDocumentEditorProps>()

const emit = defineEmits<CrmDocumentEditorEmit>()

const { saving, error, file, form, placeholders, onFile, save } =
  useCrmDocumentEditor(props, emit)
</script>

<style lang="scss" src="./_index.scss" />
