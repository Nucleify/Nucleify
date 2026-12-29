<template>
  <div>
    <AdminPageHeader
      title="Comments"
      description="Moderate blog comments."
      :primary="primary"
      :more="more"
    />
    <div class="admin-filter-chips" role="group" aria-label="Filter comments">
      <button
        v-for="chip in statusFilters"
        :key="chip.value"
        type="button"
        class="admin-filter-chip"
        :class="{ 'is-active': status === chip.value }"
        @click="setStatus(chip.value)"
      >
        <nui-icon :icon="chip.icon" width="1.05em" height="1.05em" />
        <span>{{ chip.label }}</span>
      </button>
    </div>
    <p v-if="error" class="admin-form-error">{{ error }}</p>
    <CollectionList
      :loading="loading"
      :columns="columns"
      :rows="rows"
      :row-actions-for="rowActions"
      searchable
      storage-key="comments"
      empty-label="No comments yet."
    />
  </div>
</template>

<script setup lang="ts">
import {
  COMMENT_COLUMNS as columns,
  COMMENT_STATUS_FILTERS as statusFilters,
} from './constants'
import { useCommentsPage } from './use_comments_page'

const { rows, loading, error, status, primary, more, setStatus, rowActions } =
  useCommentsPage()
</script>
