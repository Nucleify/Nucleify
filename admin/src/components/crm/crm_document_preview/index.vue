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
import type { CrmDocumentPreviewEmit, CrmDocumentPreviewProps } from './types'
import { useCrmDocumentPreview } from './use_crm_document_preview'

const props = defineProps<CrmDocumentPreviewProps>()

const emit = defineEmits<CrmDocumentPreviewEmit>()

const { leadId, values, html, loading, leadOptions, download } =
  useCrmDocumentPreview(props)
</script>

<style lang="scss" src="./_index.scss" />
