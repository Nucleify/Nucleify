<template>
  <div class="admin-list-skeleton" aria-busy="true" aria-label="Loading list">
    <div v-if="showToolbar" class="admin-list-toolbar">
      <div v-if="searchable" class="admin-list-toolbar-search">
        <div class="admin-form-field">
          <AdminSkeleton variant="label" width="3.25rem" />
          <AdminSkeleton variant="input" />
        </div>
      </div>
      <div
        v-if="chipCount > 0"
        class="admin-filter-chips"
        style="margin-bottom: 0"
      >
        <AdminSkeleton
          v-for="(w, i) in chipWidths"
          :key="`chip-${i}`"
          variant="chip"
          :width="w"
        />
      </div>
      <AdminSkeleton
        v-if="options"
        class="admin-list-toolbar-options"
        variant="button"
        width="7.25rem"
      />
    </div>

    <div class="admin-panel admin-panel--flush">
      <table class="admin-table">
        <thead>
          <tr>
            <th v-if="selectable" class="admin-table-check">
              <AdminSkeleton variant="icon" width="1rem" height="1rem" />
            </th>
            <th v-for="(w, i) in headerWidths" :key="`h-${i}`">
              <AdminSkeleton variant="text" :width="w" />
            </th>
            <th v-if="rowActions" class="admin-table-actions">
              <span class="admin-list-skeleton-sr" />
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="r in rows" :key="`r-${r}`">
            <td v-if="selectable" class="admin-table-check">
              <AdminSkeleton variant="icon" width="1rem" height="1rem" />
            </td>
            <td v-for="(w, i) in cellWidths(r)" :key="`c-${r}-${i}`">
              <AdminSkeleton variant="text" :width="w" />
            </td>
            <td v-if="rowActions" class="admin-table-actions">
              <AdminSkeleton variant="icon" width="1.75rem" height="1.75rem" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="pagination" class="admin-list-footer">
      <AdminSkeleton variant="text" width="9.5rem" />
      <div class="admin-actions">
        <AdminSkeleton variant="button" width="3.25rem" />
        <AdminSkeleton variant="button" width="3.25rem" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { cellWidths as cellWidthsUtil } from './utils'
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    searchable?: boolean
    /** Number of status/filter chips in the toolbar. */
    chipCount?: number
    /** Show Screen options control. */
    options?: boolean
    /** Table column count (excluding checkbox / actions). */
    columns?: number
    rows?: number
    selectable?: boolean
    rowActions?: boolean
    pagination?: boolean
  }>(),
  {
    searchable: true,
    chipCount: 0,
    options: false,
    columns: 5,
    rows: 8,
    selectable: false,
    rowActions: true,
    pagination: false,
  }
)

const CHIP_PRESETS = ['4.25rem', '3.75rem', '5rem', '5.5rem', '4rem', '4.5rem']

const chipWidths = computed(() =>
  Array.from({ length: props.chipCount }, (_, i) => CHIP_PRESETS[i % CHIP_PRESETS.length]!)
)

const HEADER_PRESETS = ['4rem', '3.25rem', '3.5rem', '3.75rem', '4.5rem', '2.75rem']

const headerWidths = computed(() =>
  Array.from(
    { length: props.columns },
    (_, i) => HEADER_PRESETS[i % HEADER_PRESETS.length]!
  )
)

const CELL_PRESETS = [
  ['38%', '22%', '16%', '18%', '28%', '20%'],
  ['52%', '30%', '14%', '22%', '24%', '18%'],
  ['44%', '26%', '18%', '20%', '32%', '22%'],
  ['60%', '18%', '12%', '16%', '26%', '14%'],
]

const showToolbar = computed(
  () => props.searchable || props.chipCount > 0 || props.options
)

const ctx: Record<string, any> = {
  props,
  CHIP_PRESETS,
  chipWidths,
  HEADER_PRESETS,
  headerWidths,
  CELL_PRESETS,
  showToolbar,
  cellWidths,
}

function cellWidths(rowIndex: number) {
  return cellWidthsUtil(ctx, rowIndex)
}
</script>

<style lang="scss">
@use './index';
</style>
