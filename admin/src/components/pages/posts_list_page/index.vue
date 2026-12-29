<template>
  <div>
    <AdminPageHeader
      title="Posts"
      description="Blog posts with rich body blocks."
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
      storage-key="posts"
      empty-label="No posts yet."
      empty-description="Create your first post."
      @search="onSearch"
      @update:selected="selected = $event"
      @update:status="onStatus"
    />
  </div>
</template>

<script setup lang="ts">
import {
  POSTS_LIST_COLUMNS as columns,
  POSTS_STATUS_FILTERS as statusFilters,
} from './constants'
import { usePostsListPage } from './use_posts_list_page'

const {
  rows,
  hydrated,
  error,
  selected,
  primary,
  more,
  linkForRow,
  onStatus,
  onSearch,
  bulkActions,
  rowActionsFor,
} = usePostsListPage()
</script>
