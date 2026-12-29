<template>
  <div>
    <AdminPageHeader
      title="Redirects"
      description="Map paths to destinations (301/302/307/308)."
      :primary="primary"
      :more="more"
    />

    <p v-if="error" class="admin-form-error">{{ error }}</p>

    <nui-dialog
      v-if="showCreate"
      visible
      header="New redirect"
      dismissable-mask
      @hide="showCreate = false"
    >
      <form
        id="admin-redirect-create"
        class="admin-form"
        novalidate
        @submit.prevent="onCreate"
        @keydown.enter.prevent="onCreate"
      >
        <FieldText
          :model-value="draft.from_path"
          label="From path"
          placeholder="/old"
          @update:model-value="draft.from_path = $event"
        />
        <FieldText
          :model-value="draft.to_path"
          label="To path"
          placeholder="/new"
          @update:model-value="draft.to_path = $event"
        />
        <FieldSelect
          :model-value="draft.status_code"
          label="Status"
          :options="statusOptions"
          @update:model-value="draft.status_code = $event"
        />
        <FieldCheckbox
          label="Enabled"
          :checked="draft.enabled"
          @update:checked="draft.enabled = $event"
        />
      </form>
      <div slot="footer" class="admin-actions">
        <nui-button
          type="button"
          variant="outlined"
          label="Cancel"
          @click="showCreate = false"
        />
        <nui-button
          type="button"
          variant="filled"
          :label="creating ? 'Creating…' : 'Create'"
          :disabled.prop="creating"
          @click="onCreate"
        />
      </div>
    </nui-dialog>

    <CollectionList
      :loading="loading"
      :columns="columns"
      :rows="listRows"
      :row-actions-for="rowActions"
      searchable
      storage-key="redirects"
      empty-label="No redirects yet."
    />
  </div>
</template>

<script setup lang="ts">
import {
  REDIRECT_COLUMNS as columns,
  REDIRECT_STATUS_OPTIONS as statusOptions,
} from './constants'
import { useRedirectsPage } from './use_redirects_page'

const {
  rows,
  loading,
  creating,
  showCreate,
  error,
  draft,
  listRows,
  primary,
  more,
  onCreate,
  rowActions,
} = useRedirectsPage()
</script>
