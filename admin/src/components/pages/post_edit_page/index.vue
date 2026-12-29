<template>
  <div>
    <DocumentHeader
      :title="headerTitle"
      :meta="headerMeta"
      :status="String(model.status || 'draft')"
      :dirty="dirty"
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
    />

    <div v-if="conflict" class="admin-conflict-banner">
      <p class="admin-form-error" style="margin: 0">
        Someone else edited this post. Reload before saving again.
      </p>
      <div class="admin-actions">
        <nui-button type="button" variant="outlined" label="Reload" @click="reloadDoc" />
        <nui-button type="button" variant="filled" label="Overwrite" @click="onOverwrite" />
      </div>
    </div>
    <p v-if="error" class="admin-form-error">{{ error }}</p>
    <AdminDocumentSkeleton
      v-if="loading"
      :sections="false"
      :main-fields="4"
      :side-fields="4"
      :checkboxes="2"
    />

    <DocumentForm
      v-else-if="fields.length"
      :model-value="model"
      :fields="fields"
      collection="posts"
      @update:model-value="onModel"
    />

    <AdminConfirmDialog
      :open="confirmTrash"
      title="Move to trash?"
      message="This post will be moved to trash."
      confirm-label="Trash"
      @confirm="doTrash"
      @cancel="confirmTrash = false"
    />
  </div>
</template>

<script setup lang="ts">
import { usePostEditPage } from './use_post_edit_page'

const {
  model,
  loading,
  saving,
  dirty,
  conflict,
  error,
  fields,
  canPreview,
  confirmTrash,
  crumbs,
  headerTitle,
  headerMeta,
  moreActions,
  onModel,
  onDraft,
  onPublish,
  onUnpublish,
  onPreview,
  doTrash,
  reloadDoc,
  onOverwrite,
} = usePostEditPage()
</script>
