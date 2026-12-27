<template>
  <div>
    <AdminPageHeader
      title="Activity"
      description="Recent CMS actions — publishes, saves, and trash."
      :more="more"
    />
    <div class="admin-filter-chips" role="group" aria-label="Filter activity">
      <button
        v-for="chip in activityFilters"
        :key="chip.value"
        type="button"
        class="admin-filter-chip"
        :class="{ 'is-active': activityFilter === chip.value }"
        @click="setFilter(chip.value)"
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
      searchable
      storage-key="activity"
      empty-label="No activity yet."
    />
  </div>
</template>

<script setup lang="ts">
import {
  ACTIVITY_COLUMNS as columns,
  ACTIVITY_FILTERS as activityFilters,
} from './constants'
import { useActivityPage } from './use_activity_page'

const { rows, loading, error, activityFilter, more, setFilter } =
  useActivityPage()
</script>
