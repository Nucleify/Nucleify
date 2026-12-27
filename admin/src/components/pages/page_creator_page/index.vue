<template>
  <div class="admin-page-editor is-creator">
    <InteractiveCreator
      :preview-url="previewUrl"
      :frame-key="frameKey"
      :refreshing="creatorRefreshing"
      :loading="sidebarLoading"
      :title="headerMeta"
      :live-payload="creatorLivePayload"
      :target-origin="webOrigin()"
      :draft-disabled="saving || sidebarLoading"
      :publish-disabled="saving || sidebarLoading"
      :unpublish-disabled="saving || sidebarLoading"
      :show-unpublish="model.status === 'published'"
      :status="String(model.status || '')"
      :dirty="dirty"
      :has-draft="hasDraft"
      :draft-label="saving ? 'Saving…' : dirty ? 'Save draft*' : 'Save draft'"
      :publish-label="saving ? 'Publishing…' : 'Publish'"
      @refresh="refreshCreatorPreview"
      @exit="exitCreator"
      @save-draft="onCreatorDraft"
      @publish="onCreatorPublish"
      @unpublish="onUnpublish"
    >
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
      <DocumentForm
        v-if="fields.length"
        :model-value="model"
        :fields="fields"
        @update:model-value="onModel"
      />
    </InteractiveCreator>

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
import { usePageCreatorPage } from './use_page_creator_page'

const {
  model,
  saving,
  dirty,
  hasDraft,
  conflict,
  error,
  fields,
  previewUrl,
  frameKey,
  creatorRefreshing,
  leaveOpen,
  sidebarLoading,
  headerMeta,
  webOrigin,
  creatorLivePayload,
  refreshCreatorPreview,
  onCreatorDraft,
  onCreatorPublish,
  onUnpublish,
  onModel,
  reloadDoc,
  onOverwrite,
  exitCreator,
  confirmLeave,
} = usePageCreatorPage()
</script>
