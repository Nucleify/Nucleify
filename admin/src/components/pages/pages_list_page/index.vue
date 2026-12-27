<template>
  <div>
    <AdminPageHeader
      title="Pages"
      description="JSON page documents with ordered sections."
      :primary="primary"
      :more="more"
    />

    <p v-if="error" class="admin-form-error">{{ error }}</p>
    <CollectionList
      :loading="!hydrated"
      :columns="columns"
      :rows="rows"
      :link-for-row="linkForRow"
      :status-filters="statusFilters"
      :selectable="true"
      :bulk-actions="bulkActions"
      :row-actions-for="rowActionsFor"
      searchable
      storage-key="pages"
      empty-label="No pages yet."
      empty-description="Create your first page to start editing sections."
      @update:selected="selected = $event"
      @update:status="onStatus"
    >
      <template #empty>
        <nui-button
          size="small"
          variant="filled"
          label="Create page"
          @click="navigateTo(`/${lang}/collections/pages/new`)"
        />
      </template>
    </CollectionList>
  </div>
</template>

<script setup lang="ts">
import {
  PAGES_LIST_COLUMNS as columns,
  PAGES_STATUS_FILTERS as statusFilters,
} from './constants'
import { usePagesListPage } from './use_pages_list_page'

const {
  lang,
  rows,
  hydrated,
  error,
  selected,
  primary,
  more,
  linkForRow,
  onStatus,
  bulkActions,
  rowActionsFor,
} = usePagesListPage()
</script>
