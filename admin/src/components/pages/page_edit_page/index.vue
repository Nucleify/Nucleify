<template>
  <div class="admin-page-editor">
    <DocumentHeader
      :title="headerTitle"
      :meta="headerMeta"
      :status="String(model.status || 'draft')"
      :dirty="dirty"
      :saved-at="savedLabel"
      :crumbs="crumbs"
      :preview-disabled="saving || loading || !canPreview"
      :draft-disabled="saving || loading"
      :publish-disabled="saving || loading"
      :unpublish-disabled="saving || loading"
      :show-unpublish="model.status === 'published'"
      :draft-label="saving ? 'Saving…' : dirty ? 'Save draft*' : 'Save draft'"
      :publish-label="saving ? 'Publishing…' : 'Publish'"
      :more="moreActions"
      @preview="onPreview"
      @save-draft="onDraft"
      @publish="onPublish"
      @unpublish="onUnpublish"
    >
      <button
        type="button"
        class="admin-control-btn admin-control-btn--filled"
        :disabled="saving || loading || !canPreview || !creatorHref"
        @click="openCreator"
      >
        Interactive creator
      </button>
    </DocumentHeader>

    <div v-if="conflict" class="admin-conflict-banner">
      <p class="admin-form-error" style="margin: 0">
        Someone else edited this page. Reload before saving again.
      </p>
      <div class="admin-actions">
        <button type="button" class="admin-control-btn" @click="reloadDoc">
          Reload
        </button>
        <button
          type="button"
          class="admin-control-btn admin-control-btn--filled"
          @click="onOverwrite"
        >
          Overwrite
        </button>
      </div>
    </div>
    <p v-if="error" class="admin-form-error">{{ error }}</p>
    <AdminDocumentSkeleton v-if="loading" sections :section-count="6" />

    <DocumentForm
      v-else-if="fields.length"
      :model-value="model"
      :fields="fields"
      @update:model-value="onModel"
    />

    <AdminRevisionsDrawer
      :open="revisionsOpen"
      :revisions="revisions"
      :saving="saving"
      @close="revisionsOpen = false"
      @save="saveRevision"
      @restore="restoreRevision"
    />

    <AdminConfirmDialog
      :open="confirmTrash"
      title="Move to trash?"
      message="This page will be moved to trash."
      confirm-label="Trash"
      @confirm="doTrash"
      @cancel="confirmTrash = false"
    />

    <AdminConfirmDialog
      :open="leaveOpen"
      title="Leave without saving?"
      message="You have unsaved changes."
      confirm-label="Leave"
      @confirm="confirmLeave"
      @cancel="leaveOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
import { usePageEditPage } from './use_page_edit_page'

const {
  model,
  loading,
  saving,
  dirty,
  conflict,
  error,
  fields,
  canPreview,
  revisions,
  revisionsOpen,
  confirmTrash,
  leaveOpen,
  crumbs,
  headerTitle,
  headerMeta,
  savedLabel,
  creatorHref,
  openCreator,
  moreActions,
  onModel,
  onDraft,
  onPublish,
  onUnpublish,
  onPreview,
  doTrash,
  saveRevision,
  restoreRevision,
  reloadDoc,
  onOverwrite,
  confirmLeave,
} = usePageEditPage()
</script>
