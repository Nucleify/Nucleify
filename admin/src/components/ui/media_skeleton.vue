<template>
  <div class="admin-media-skeleton" aria-busy="true" aria-label="Loading media">
    <div v-if="toolbar" class="admin-list-toolbar">
      <div class="admin-filter-chips" style="margin-bottom: 0">
        <AdminSkeleton
          v-for="(w, i) in folderWidths"
          :key="`f-${i}`"
          variant="chip"
          :width="w"
        />
      </div>
      <div class="admin-filter-chips" style="margin-bottom: 0">
        <AdminSkeleton variant="icon" />
        <AdminSkeleton variant="icon" />
      </div>
    </div>

    <div class="admin-media-grid">
      <div v-for="i in cards" :key="`m-${i}`" class="admin-media-card">
        <div class="admin-media-card-thumb">
          <AdminSkeleton height="100%" width="100%" />
        </div>
        <p class="admin-media-card-name">
          <AdminSkeleton variant="text" :width="nameWidth(i)" height="0.75rem" />
        </p>
        <p class="admin-media-card-meta">
          <AdminSkeleton variant="text" width="3.25rem" height="0.65rem" />
        </p>
        <div class="admin-media-skeleton-actions">
          <AdminSkeleton
            variant="icon"
            width="var(--admin-icon-btn)"
            height="var(--admin-icon-btn)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

withDefaults(
  defineProps<{
    /** Mirror media toolbar (folders + view toggle). */
    toolbar?: boolean
    cards?: number
  }>(),
  {
    toolbar: false,
    cards: 8,
  }
)

const FOLDER_PRESETS = ['3rem', '5.5rem', '4.25rem', '6rem']

const folderWidths = computed(() =>
  Array.from({ length: 4 }, (_, i) => FOLDER_PRESETS[i % FOLDER_PRESETS.length]!)
)

function nameWidth(i: number): string {
  const presets = ['72%', '88%', '64%', '80%', '56%']
  return presets[(i - 1) % presets.length]!
}
</script>

<style lang="scss">
.admin-media {
  &-card {
    &-name .admin-skeleton,
    &-meta .admin-skeleton {
      display: inline-block;
      vertical-align: middle;
    }
  }

  &-skeleton-actions {
    display: flex;
    justify-content: flex-end;
    min-height: var(--admin-icon-btn);
  }
}
</style>
