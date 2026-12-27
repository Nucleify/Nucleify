<template>
  <div class="crm-page">
    <AdminPageHeader
      title="Documents"
      description="HTML templates with {{ placeholders }} for replies and estimates, plus static PDFs."
      :primary="primary"
      :more="more"
    />

    <div class="crm-toolbar">
      <FieldText
        v-model="search"
        class="crm-toolbar-search"
        placeholder="Search title, file or placeholder…"
        dense
      />
      <FieldSelect v-model="kind" :options="kindOptions" />
      <FieldSelect v-model="locale" :options="localeOptions" />
    </div>

    <p v-if="error" class="admin-form-error">{{ error }}</p>
    <CollectionList
      :loading="loading"
      :columns="columns"
      :rows="rows"
      :row-actions-for="rowActions"
      storage-key="crm-documents"
      empty-label="No documents."
    />

    <CrmDocumentEditor
      :open="editorOpen"
      :kind="editorKind"
      :document="editing"
      @close="editorOpen = false"
      @saved="onSaved"
    />
    <CrmDocumentPreview
      :document="previewing"
      :leads="leads"
      @close="previewing = null"
    />
    <AdminConfirmDialog
      :open="Boolean(deleting)"
      title="Delete document"
      :message="`Delete “${deleting?.title}”? This cannot be undone.`"
      confirm-label="Delete"
      @confirm="onDelete"
      @cancel="deleting = null"
    />
  </div>
</template>

<script setup lang="ts">
import {
  CRM_DOCUMENTS_COLUMNS as columns,
  CRM_DOCUMENT_KIND_OPTIONS as kindOptions,
  CRM_DOCUMENT_LOCALE_OPTIONS as localeOptions,
} from './constants'
import { useCrmDocumentsPage } from './use_crm_documents_page'

const {
  leads,
  loading,
  error,
  search,
  kind,
  locale,
  editorOpen,
  editorKind,
  editing,
  previewing,
  deleting,
  rows,
  onSaved,
  onDelete,
  rowActions,
  primary,
  more,
} = useCrmDocumentsPage()
</script>
