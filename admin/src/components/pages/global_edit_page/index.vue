<template>
  <div>
    <DocumentHeader
      :title="title"
      :meta="`${slug} · ${locale}`"
      :status="status"
      :crumbs="crumbs"
      :draft-disabled="saving || loading"
      :publish-disabled="saving || loading"
      :draft-label="saving ? 'Saving…' : 'Save draft'"
      :publish-label="saving ? 'Publishing…' : 'Publish'"
      :more="moreActions"
      @save-draft="onSave('draft')"
      @publish="onSave('published')"
      @preview="onPreviewImpact"
    />

    <p v-if="error" class="admin-form-error">{{ error }}</p>

    <!-- Known globals: real form at default sizes while loading (no skeleton jump). -->
    <div
      v-if="showEditor"
      class="admin-document-grid"
      :class="{ 'admin-global-loading': loading }"
      :aria-busy="loading ? 'true' : undefined"
    >
      <div class="admin-document-main">
        <FooterGlobalEditor
          v-if="isFooter"
          :model-value="model"
          :locale="locale"
          @update:model-value="model = $event"
        />
        <SchemaFormRenderer
          v-else
          :fields="fields"
          :model-value="model"
          position="main"
          @update:model-value="model = $event"
        />
      </div>
      <DocumentMetaSidebar>
        <SchemaFormRenderer
          v-if="!isFooter"
          :fields="fields"
          :model-value="model"
          position="sidebar"
          @update:model-value="model = $event"
        />
        <FieldSelect
          :model-value="status"
          label="Status"
          :options="statusOptions"
          @update:model-value="status = $event"
        />
        <FieldText
          :model-value="locale"
          label="Locale"
          @update:model-value="locale = $event"
        />
      </DocumentMetaSidebar>
    </div>

    <p v-else-if="!loading && !config" class="admin-form-error">
      Unknown global.
    </p>
  </div>
</template>

<script setup lang="ts">
import { GLOBAL_STATUS_OPTIONS as statusOptions } from './constants'
import { redirectSettingsGlobal, useGlobalEditPage } from './utils'

await redirectSettingsGlobal()

const {
  slug,
  isFooter,
  config,
  model,
  locale,
  status,
  loading,
  saving,
  error,
  fields,
  title,
  showEditor,
  crumbs,
  moreActions,
  onSave,
  onPreviewImpact,
} = useGlobalEditPage()
</script>

<style lang="scss" src="./_index.scss" />
